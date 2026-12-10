// Admin "Resort desk": live room calendar, requests waiting for confirmation, enquiries and reports.
// Everything here reads and writes the real booking database through the admin-only APIs.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { UNITS } from "../../lib/booking/units";

const GOLD = "#b89b72";
const CREAM = "#f5f0e1";
const MUTED = "rgba(245,240,225,0.55)";
const LINE = "rgba(245,240,225,0.08)";

// ---------- small helpers ----------
const pad = (n: number) => String(n).padStart(2, "0");
const todayIST = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
const addDays = (s: string, n: number) => new Date(Date.parse(s + "T00:00:00Z") + n * 86400000).toISOString().slice(0, 10);
const nights = (a: string, b: string) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 86400000);
const fmtDate = (s: string, withYear = false) =>
  s ? new Date(s + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}), timeZone: "UTC" }) : "";
const fmtTime = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const inr = (n: number | null | undefined) => "₹" + Math.round(Number(n) || 0).toLocaleString("en-IN");
const waTo = (phone: string | null, text: string) => {
  const digits = (phone || "").replace(/\D/g, "");
  const intl = digits.length === 10 ? "91" + digits : digits;
  return `https://wa.me/${intl}?text=${encodeURIComponent(text)}`;
};
const timeLeft = (iso: string | null) => {
  if (!iso) return "";
  const ms = Date.parse(iso) - Date.now();
  if (ms <= 0) return "expired";
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h ? `${h} h ${m} min left` : `${m} min left`;
};

async function api(url: string, opts?: RequestInit) {
  const r = await fetch(url, { cache: "no-store", ...opts, headers: { "Content-Type": "application/json", ...(opts?.headers || {}) } });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || `Request failed (${r.status})`);
  return data;
}

const STATUS_STYLE: Record<string, { bg: string; fg: string; label: string }> = {
  CONFIRMED: { bg: "linear-gradient(135deg,#c9ab7e,#a8875a)", fg: "#151515", label: "Confirmed" },
  HOLD: { bg: "repeating-linear-gradient(135deg,rgba(225,160,90,0.55) 0 6px,rgba(225,160,90,0.35) 6px 12px)", fg: "#fff", label: "Waiting for you" },
  BLOCKED: { bg: "repeating-linear-gradient(135deg,rgba(160,160,160,0.35) 0 6px,rgba(160,160,160,0.18) 6px 12px)", fg: CREAM, label: "Blocked" },
  CANCELLED: { bg: "rgba(255,120,120,0.15)", fg: "#ffbaba", label: "Cancelled" },
  EXPIRED: { bg: "rgba(255,255,255,0.06)", fg: MUTED, label: "Hold expired" },
};

export interface Stay {
  ref: string;
  unitId: string;
  unitName: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  status: string;
  source: string;
  guestName: string | null;
  guestPhone: string | null;
  guestEmail: string | null;
  guestCity: string | null;
  adults: number | null;
  children: number | null;
  guests: number | null;
  total: number | null;
  notes: string | null;
  holdUntil: string | null;
  createdAt: string;
}

// ---------- shared UI ----------
const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: "rgba(255,255,255,0.025)", border: `1px solid rgba(184,155,114,0.14)`, borderRadius: 14, padding: "1.3rem", ...style }}>{children}</div>
);
const Btn: React.FC<{ onClick?: () => void; children: React.ReactNode; kind?: "gold" | "line" | "danger"; disabled?: boolean; href?: string; small?: boolean }> = ({ onClick, children, kind = "line", disabled, href, small }) => {
  const style: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: small ? "0.45rem 0.85rem" : "0.65rem 1.15rem",
    borderRadius: 50,
    fontSize: small ? "0.72rem" : "0.78rem",
    fontWeight: 600,
    letterSpacing: "0.5px",
    cursor: disabled ? "default" : "pointer",
    opacity: disabled ? 0.45 : 1,
    textDecoration: "none",
    border: kind === "gold" ? "none" : `1px solid ${kind === "danger" ? "rgba(255,150,150,0.45)" : "rgba(245,240,225,0.22)"}`,
    background: kind === "gold" ? GOLD : "transparent",
    color: kind === "gold" ? "#151515" : kind === "danger" ? "#ffbaba" : CREAM,
    whiteSpace: "nowrap",
  };
  if (href)
    return (
      <a href={href} target="_blank" rel="noopener" style={style}>
        {children}
      </a>
    );
  return (
    <button type="button" onClick={onClick} disabled={disabled} style={style}>
      {children}
    </button>
  );
};
const field: React.CSSProperties = {
  background: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: 8,
  color: CREAM,
  padding: "0.6rem 0.7rem",
  fontSize: "0.85rem",
  outline: "none",
  width: "100%",
};
const Label: React.FC<{ t: string; children: React.ReactNode }> = ({ t, children }) => (
  <label style={{ display: "flex", flexDirection: "column", gap: 5, fontSize: "0.65rem", color: GOLD, letterSpacing: "1px", textTransform: "uppercase" }}>
    {t}
    {children}
  </label>
);
const Title: React.FC<{ title: string; sub?: string; right?: React.ReactNode }> = ({ title, sub, right }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "1rem", flexWrap: "wrap", marginBottom: "1.4rem" }}>
    <div>
      <h2 style={{ fontSize: "1.8rem", fontWeight: 300, margin: 0, color: CREAM }}>{title}</h2>
      {sub && <p style={{ margin: "0.35rem 0 0", color: MUTED, fontSize: "0.85rem" }}>{sub}</p>}
    </div>
    {right}
  </div>
);
const Notice: React.FC<{ mode: string }> = ({ mode }) =>
  mode === "postgres" ? null : (
    <div style={{ padding: "0.85rem 1rem", borderRadius: 10, marginBottom: "1.2rem", fontSize: "0.82rem", lineHeight: 1.55, background: "rgba(225,160,90,0.12)", border: "1px solid rgba(225,160,90,0.4)", color: "#f3cfa5" }}>
      {mode === "file"
        ? "Test mode: bookings are saved in a local file on this computer."
        : "The booking database is not connected yet, so nothing can be saved. Add DATABASE_URL in Vercel (see the setup guide)."}
    </div>
  );

// ---------- live updates ----------
/** Polls for changes every 15 s; returns a version number that increases when something new arrives. */
export function useLive(enabled = true) {
  const [state, setState] = useState({ version: 0, pendingHolds: 0, newEnquiries: 0, mode: "postgres" });
  const last = useRef<string>("");
  useEffect(() => {
    if (!enabled) return;
    let stop = false;
    const tick = async () => {
      try {
        const d = await api(`/api/admin/live?since=${encodeURIComponent(last.current || new Date(0).toISOString())}`);
        if (stop || !d.success) return;
        const latest = d.changes?.latest || "";
        setState((s) => ({
          version: latest && latest !== last.current ? s.version + 1 : s.version,
          pendingHolds: d.pendingHolds,
          newEnquiries: d.newEnquiries,
          mode: d.mode,
        }));
        last.current = latest || last.current;
        const n = d.pendingHolds + d.newEnquiries;
        document.title = (n ? `(${n}) ` : "") + "Aroohan Admin";
      } catch {}
    };
    tick();
    const t = setInterval(tick, 15000);
    const onFocus = () => tick();
    window.addEventListener("focus", onFocus);
    return () => {
      stop = true;
      clearInterval(t);
      window.removeEventListener("focus", onFocus);
    };
  }, [enabled]);
  return state;
}

// =====================================================================
// Stay details + actions (used by calendar and requests)
// =====================================================================
const StayCard: React.FC<{ s: Stay; onDone: () => void; compact?: boolean }> = ({ s, onDone, compact }) => {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const act = async (action: string) => {
    if (action === "cancel" && !confirm(`Cancel ${s.ref} (${s.unitName}, ${fmtDate(s.checkIn)} to ${fmtDate(s.checkOut)})? The room becomes free again.`)) return;
    setBusy(true);
    setErr("");
    try {
      await api("/api/admin/stays", { method: "PATCH", body: JSON.stringify({ ref: s.ref, action }) });
      onDone();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };
  const st = STATUS_STYLE[s.status] || STATUS_STYLE.EXPIRED;
  const n = nights(s.checkIn, s.checkOut);
  const greet =
    s.status === "HOLD"
      ? `Hello ${s.guestName || ""}, thank you for choosing Aroohan Serenity Resort. Your request ${s.ref} for ${s.unitName}, ${fmtDate(s.checkIn, true)} to ${fmtDate(s.checkOut, true)} (${n} night${n > 1 ? "s" : ""}), total ${inr(s.total)}, is available. `
      : `Hello ${s.guestName || ""}, this is Aroohan Serenity Resort about your booking ${s.ref}. `;
  return (
    <Card style={{ padding: compact ? "1rem" : "1.3rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap", alignItems: "flex-start" }}>
        <div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <span style={{ fontFamily: "var(--font-display, serif)", fontSize: "1.25rem", color: CREAM }}>{s.status === "BLOCKED" ? "Blocked" : s.guestName || "Guest"}</span>
            <span style={{ fontSize: "0.62rem", letterSpacing: "1px", textTransform: "uppercase", padding: "3px 8px", borderRadius: 20, background: st.bg, color: st.fg }}>{st.label}</span>
            <span style={{ fontSize: "0.72rem", color: MUTED }}>{s.ref}</span>
          </div>
          <div style={{ marginTop: 6, color: CREAM, fontSize: "0.9rem" }}>
            {s.unitName} · {fmtDate(s.checkIn, true)} → {fmtDate(s.checkOut, true)} · {n} night{n > 1 ? "s" : ""}
          </div>
          <div style={{ marginTop: 4, color: MUTED, fontSize: "0.8rem", lineHeight: 1.6 }}>
            {s.status !== "BLOCKED" && (
              <>
                {s.guests ? `${s.adults ?? s.guests} adult(s)${s.children ? `, ${s.children} child(ren)` : ""} · ` : ""}
                {s.total ? `${inr(s.total)} · ` : ""}
                {s.source}
                {s.guestPhone ? ` · ${s.guestPhone}` : ""}
                {s.guestEmail ? ` · ${s.guestEmail}` : ""}
                {s.guestCity ? ` · ${s.guestCity}` : ""}
                <br />
              </>
            )}
            {s.notes && <span style={{ color: "rgba(245,240,225,0.75)" }}>“{s.notes}”<br /></span>}
            {s.status === "HOLD" && <span style={{ color: "#f3b37a", fontWeight: 600 }}>{timeLeft(s.holdUntil)} · </span>}
            received {fmtTime(s.createdAt)}
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "flex-end" }}>
          {(s.status === "HOLD" || s.status === "EXPIRED") && <Btn kind="gold" small onClick={() => act("confirm")} disabled={busy}>Confirm</Btn>}
          {s.status === "HOLD" && <Btn small onClick={() => act("extend")} disabled={busy}>+3 hours</Btn>}
          {s.guestPhone && <Btn small href={waTo(s.guestPhone, greet)}>WhatsApp</Btn>}
          {s.guestPhone && <Btn small href={`tel:${s.guestPhone}`}>Call</Btn>}
          {(s.status === "HOLD" || s.status === "CONFIRMED" || s.status === "BLOCKED") && (
            <Btn small kind="danger" onClick={() => act("cancel")} disabled={busy}>
              {s.status === "BLOCKED" ? "Unblock" : s.status === "HOLD" ? "Release" : "Cancel"}
            </Btn>
          )}
        </div>
      </div>
      {err && <div style={{ marginTop: 8, color: "#ffbaba", fontSize: "0.8rem" }}>{err}</div>}
    </Card>
  );
};

// =====================================================================
// Add booking / block form
// =====================================================================
const AddStayForm: React.FC<{ init: { unitId: string; checkIn: string }; onClose: () => void; onDone: () => void }> = ({ init, onClose, onDone }) => {
  const [kind, setKind] = useState<"booking" | "block">("booking");
  const [unitId, setUnitId] = useState(init.unitId);
  const [checkIn, setCheckIn] = useState(init.checkIn);
  const [checkOut, setCheckOut] = useState(addDays(init.checkIn, 1));
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guests, setGuests] = useState(2);
  const [source, setSource] = useState("phone");
  const [total, setTotal] = useState("");
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    setErr("");
    try {
      await api("/api/admin/stays", {
        method: "POST",
        body: JSON.stringify({ kind, unitId, checkIn, checkOut, guestName, guestPhone, guests, source, total: total ? Number(total) : undefined, notes }),
      });
      onDone();
      onClose();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div role="dialog" aria-modal="true" style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 520, background: "#141414", border: "1px solid rgba(184,155,114,0.25)", borderRadius: 16, padding: "1.6rem", maxHeight: "92vh", overflowY: "auto" }}>
        <div style={{ display: "flex", gap: 8, marginBottom: "1.2rem" }}>
          <Btn kind={kind === "booking" ? "gold" : "line"} small onClick={() => setKind("booking")}>Add a booking</Btn>
          <Btn kind={kind === "block" ? "gold" : "line"} small onClick={() => setKind("block")}>Block dates</Btn>
        </div>
        <p style={{ color: MUTED, fontSize: "0.8rem", margin: "0 0 1rem", lineHeight: 1.5 }}>
          {kind === "booking"
            ? "For bookings taken by phone, walk-in, or on Booking.com / MakeMyTrip, so the website stops selling those nights."
            : "For repairs, private use, or anything that makes the room unavailable."}
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.8rem" }}>
          <div style={{ gridColumn: "1 / -1" }}>
            <Label t="Room">
              <select value={unitId} onChange={(e) => setUnitId(e.target.value)} style={field}>
                {UNITS.map((u) => (
                  <option key={u.id} value={u.id} style={{ background: "#111" }}>
                    {u.name} ({u.roomType})
                  </option>
                ))}
              </select>
            </Label>
          </div>
          <Label t="From (check-in)">
            <input type="date" value={checkIn} onChange={(e) => { setCheckIn(e.target.value); if (e.target.value >= checkOut) setCheckOut(addDays(e.target.value, 1)); }} style={field} />
          </Label>
          <Label t="To (check-out)">
            <input type="date" value={checkOut} min={addDays(checkIn, 1)} onChange={(e) => setCheckOut(e.target.value)} style={field} />
          </Label>
          {kind === "booking" && (
            <>
              <Label t="Guest name">
                <input value={guestName} onChange={(e) => setGuestName(e.target.value)} style={field} />
              </Label>
              <Label t="Mobile">
                <input value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} style={field} placeholder="+91" />
              </Label>
              <Label t="Guests">
                <input type="number" min={1} max={12} value={guests} onChange={(e) => setGuests(Number(e.target.value))} style={field} />
              </Label>
              <Label t="Booked via">
                <select value={source} onChange={(e) => setSource(e.target.value)} style={field}>
                  {["phone", "walk-in", "whatsapp", "website", "resavenue", "booking.com", "makemytrip", "goibibo", "airbnb", "agent", "other"].map((x) => (
                    <option key={x} value={x} style={{ background: "#111" }}>
                      {x}
                    </option>
                  ))}
                </select>
              </Label>
              <div style={{ gridColumn: "1 / -1" }}>
                <Label t="Total amount ₹ (leave empty to use the room rate)">
                  <input type="number" min={0} value={total} onChange={(e) => setTotal(e.target.value)} style={field} />
                </Label>
              </div>
            </>
          )}
          <div style={{ gridColumn: "1 / -1" }}>
            <Label t="Notes">
              <input value={notes} onChange={(e) => setNotes(e.target.value)} style={field} placeholder={kind === "block" ? "e.g. Bathroom repair" : "e.g. Advance paid by UPI"} />
            </Label>
          </div>
        </div>
        {err && <div style={{ marginTop: 10, color: "#ffbaba", fontSize: "0.82rem" }}>{err}</div>}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: "1.3rem" }}>
          <Btn onClick={onClose}>Close</Btn>
          <Btn kind="gold" onClick={save} disabled={busy || (kind === "booking" && !guestName.trim())}>
            {busy ? "Saving…" : kind === "booking" ? "Save booking" : "Block these dates"}
          </Btn>
        </div>
      </div>
    </div>
  );
};

// =====================================================================
// Calendar
// =====================================================================
export const CalendarPanel: React.FC<{ version: number; mode: string }> = ({ version, mode }) => {
  const [start, setStart] = useState(() => addDays(todayIST(), -1));
  const [span, setSpan] = useState(21);
  const [stays, setStays] = useState<Stay[]>([]);
  const [err, setErr] = useState("");
  const [selected, setSelected] = useState<Stay | null>(null);
  const [adding, setAdding] = useState<{ unitId: string; checkIn: string } | null>(null);
  const end = addDays(start, span);
  const today = todayIST();

  const load = useCallback(async () => {
    try {
      const d = await api(`/api/admin/stays?from=${start}&to=${end}&status=HOLD,CONFIRMED,BLOCKED`);
      setStays(d.stays);
      setErr("");
    } catch (e: any) {
      setErr(e.message);
    }
  }, [start, end]);
  useEffect(() => {
    load();
  }, [load, version]);

  const days = useMemo(() => Array.from({ length: span }, (_, i) => addDays(start, i)), [start, span]);
  const groups = useMemo(() => Array.from(new Set(UNITS.map((u) => u.roomType))), []);
  const occupancy = days.map((d) => stays.filter((s) => s.status === "CONFIRMED" && s.checkIn <= d && s.checkOut > d).length);
  const arrivals = stays.filter((s) => s.checkIn === today && s.status === "CONFIRMED");
  const departures = stays.filter((s) => s.checkOut === today && s.status === "CONFIRMED");
  const inHouse = stays.filter((s) => s.status === "CONFIRMED" && s.checkIn <= today && s.checkOut > today);
  const col = 44;

  return (
    <div>
      <Title
        title="Room Calendar"
        sub="Every room, night by night. Tap an empty night to add a booking or block it; tap a stay to see details."
        right={
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <Btn small onClick={() => setStart(addDays(start, -7))}>‹ Week</Btn>
            <Btn small onClick={() => setStart(addDays(todayIST(), -1))}>Today</Btn>
            <Btn small onClick={() => setStart(addDays(start, 7))}>Week ›</Btn>
            <Btn small kind={span === 21 ? "gold" : "line"} onClick={() => setSpan(21)}>3 weeks</Btn>
            <Btn small kind={span === 42 ? "gold" : "line"} onClick={() => setSpan(42)}>6 weeks</Btn>
            <Btn small kind="gold" onClick={() => setAdding({ unitId: UNITS[0].id, checkIn: today })}>+ Add</Btn>
          </div>
        }
      />
      <Notice mode={mode} />
      {err && <div style={{ color: "#ffbaba", marginBottom: 10 }}>{err}</div>}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: "0.8rem", marginBottom: "1.2rem" }}>
        {[
          ["Arriving today", arrivals.length],
          ["Leaving today", departures.length],
          ["Staying tonight", inHouse.length],
          ["Free tonight", UNITS.length - stays.filter((s) => s.checkIn <= today && s.checkOut > today).length],
        ].map(([k, v]) => (
          <Card key={k as string} style={{ padding: "0.9rem 1rem" }}>
            <div style={{ fontSize: "0.62rem", letterSpacing: "1px", textTransform: "uppercase", color: MUTED }}>{k}</div>
            <div style={{ fontFamily: "var(--font-display, serif)", fontSize: "1.8rem", color: GOLD, fontVariantNumeric: "lining-nums" }}>{v}</div>
          </Card>
        ))}
      </div>

      <div style={{ overflowX: "auto", border: `1px solid ${LINE}`, borderRadius: 12 }}>
        <div style={{ display: "grid", gridTemplateColumns: `140px repeat(${span}, ${col}px)`, minWidth: 140 + span * col }}>
          {/* header */}
          <div style={{ position: "sticky", left: 0, background: "#121212", zIndex: 3, borderBottom: `1px solid ${LINE}` }} />
          {days.map((d) => {
            const dt = new Date(d + "T00:00:00Z");
            const wk = dt.getUTCDay();
            return (
              <div key={d} style={{ textAlign: "center", padding: "6px 0", fontSize: "0.65rem", borderBottom: `1px solid ${LINE}`, color: d === today ? "#151515" : wk === 0 || wk === 6 ? GOLD : MUTED, background: d === today ? GOLD : "transparent" }}>
                {dt.toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" }).slice(0, 2)}
                <br />
                <b style={{ fontSize: "0.8rem" }}>{dt.getUTCDate()}</b>
                {dt.getUTCDate() === 1 || d === start ? <div style={{ fontSize: "0.55rem" }}>{dt.toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" })}</div> : null}
              </div>
            );
          })}
          {/* rows */}
          {groups.map((g) => (
            <div key={g} style={{ display: "contents" }}>
              <div style={{ gridColumn: `1 / span ${span + 1}`, padding: "6px 10px", fontSize: "0.62rem", letterSpacing: "1.5px", textTransform: "uppercase", color: GOLD, background: "rgba(184,155,114,0.06)", position: "sticky", left: 0 }}>{g}</div>
              {UNITS.filter((u) => u.roomType === g).map((u) => {
                const rowStays = stays.filter((s) => s.unitId === u.id);
                return (
                  <div key={u.id} style={{ display: "contents" }}>
                    <div style={{ position: "sticky", left: 0, zIndex: 2, background: "#121212", padding: "0 10px", height: 38, display: "flex", alignItems: "center", fontSize: "0.8rem", color: CREAM, borderBottom: `1px solid ${LINE}` }}>{u.name}</div>
                    <div style={{ gridColumn: `2 / span ${span}`, position: "relative", height: 38, borderBottom: `1px solid ${LINE}`, display: "grid", gridTemplateColumns: `repeat(${span}, ${col}px)` }}>
                      {days.map((d) => (
                        <button
                          key={d}
                          type="button"
                          aria-label={`Add booking for ${u.name} on ${d}`}
                          onClick={() => setAdding({ unitId: u.id, checkIn: d })}
                          style={{ border: "none", borderLeft: `1px solid ${LINE}`, background: d === today ? "rgba(184,155,114,0.07)" : "transparent", cursor: "pointer" }}
                        />
                      ))}
                      {rowStays.map((s) => {
                        const a = Math.max(0, nights(start, s.checkIn));
                        const b = Math.min(span, nights(start, s.checkOut));
                        if (b <= 0 || a >= span) return null;
                        const st = STATUS_STYLE[s.status] || STATUS_STYLE.EXPIRED;
                        return (
                          <button
                            key={s.ref}
                            type="button"
                            onClick={() => setSelected(s)}
                            title={`${s.guestName || st.label} · ${fmtDate(s.checkIn)} → ${fmtDate(s.checkOut)}`}
                            style={{
                              position: "absolute",
                              top: 5,
                              bottom: 5,
                              left: a * col + (s.checkIn >= start ? col / 2 : 0) + 1,
                              width: (b - a) * col - (s.checkIn >= start ? col / 2 : 0) + (s.checkOut <= end ? col / 2 : 0) - 3,
                              background: st.bg,
                              color: st.fg,
                              border: s.status === "HOLD" ? "1px dashed #e1a05a" : "none",
                              borderRadius: 7,
                              fontSize: "0.7rem",
                              fontWeight: 600,
                              textAlign: "left",
                              padding: "0 8px",
                              overflow: "hidden",
                              whiteSpace: "nowrap",
                              textOverflow: "ellipsis",
                              cursor: "pointer",
                              boxShadow: "0 2px 8px rgba(0,0,0,0.35)",
                            }}
                          >
                            {s.status === "BLOCKED" ? s.notes || "Blocked" : s.guestName || st.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
          {/* occupancy row */}
          <div style={{ position: "sticky", left: 0, background: "#121212", padding: "8px 10px", fontSize: "0.65rem", color: MUTED, letterSpacing: "1px", textTransform: "uppercase" }}>Sold</div>
          {occupancy.map((n, i) => (
            <div key={i} style={{ textAlign: "center", padding: "8px 0", fontSize: "0.7rem", color: n ? GOLD : MUTED }}>
              {n}/{UNITS.length}
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", gap: "1.2rem", flexWrap: "wrap", marginTop: "0.8rem", fontSize: "0.72rem", color: MUTED }}>
        {(["CONFIRMED", "HOLD", "BLOCKED"] as const).map((k) => (
          <span key={k} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <i style={{ width: 22, height: 10, borderRadius: 4, background: STATUS_STYLE[k].bg, display: "inline-block" }} />
            {STATUS_STYLE[k].label}
          </span>
        ))}
      </div>

      {selected && (
        <div role="dialog" aria-modal="true" onClick={() => setSelected(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 640, background: "#141414", borderRadius: 16 }}>
            <StayCard
              s={selected}
              onDone={() => {
                setSelected(null);
                load();
              }}
            />
          </div>
        </div>
      )}
      {adding && <AddStayForm init={adding} onClose={() => setAdding(null)} onDone={load} />}
    </div>
  );
};

// =====================================================================
// Requests waiting for confirmation
// =====================================================================
export const RequestsPanel: React.FC<{ version: number; mode: string }> = ({ version, mode }) => {
  const [holds, setHolds] = useState<Stay[]>([]);
  const [expired, setExpired] = useState<Stay[]>([]);
  const [upcoming, setUpcoming] = useState<Stay[]>([]);
  const [, setTick] = useState(0);
  const load = useCallback(async () => {
    const t = todayIST();
    const [h, e, c] = await Promise.all([
      api(`/api/admin/stays?from=${addDays(t, -400)}&to=${addDays(t, 800)}&status=HOLD`),
      api(`/api/admin/stays?from=${addDays(t, -1)}&to=${addDays(t, 800)}&status=EXPIRED`),
      api(`/api/admin/stays?from=${t}&to=${addDays(t, 8)}&status=CONFIRMED`),
    ]).catch(() => [{ stays: [] }, { stays: [] }, { stays: [] }]);
    setHolds([...h.stays].sort((a: Stay, b: Stay) => String(a.holdUntil).localeCompare(String(b.holdUntil))));
    setExpired([...e.stays].sort((a: Stay, b: Stay) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10));
    setUpcoming(c.stays.filter((s: Stay) => s.checkIn >= t).sort((a: Stay, b: Stay) => a.checkIn.localeCompare(b.checkIn)));
  }, []);
  useEffect(() => {
    load();
  }, [load, version]);
  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 30000); // refresh the "time left" labels
    return () => clearInterval(t);
  }, []);

  return (
    <div>
      <Title title="Booking Requests" sub="Rooms held by guests from the website. Confirm them before the hold runs out, or they are released automatically." />
      <Notice mode={mode} />
      {holds.length === 0 && <Card><span style={{ color: MUTED }}>No requests waiting. New ones appear here within seconds.</span></Card>}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
        {holds.map((s) => (
          <StayCard key={s.ref} s={s} onDone={load} />
        ))}
      </div>
      {upcoming.length > 0 && (
        <>
          <h3 style={{ fontWeight: 300, color: CREAM, margin: "2.2rem 0 0.8rem", fontSize: "1.2rem" }}>Arriving in the next 7 days</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            {upcoming.map((s) => (
              <StayCard key={s.ref} s={s} onDone={load} compact />
            ))}
          </div>
        </>
      )}
      {expired.length > 0 && (
        <>
          <h3 style={{ fontWeight: 300, color: CREAM, margin: "2.2rem 0 0.4rem", fontSize: "1.2rem" }}>Holds that ran out</h3>
          <p style={{ color: MUTED, fontSize: "0.8rem", margin: "0 0 0.8rem" }}>You can still confirm these if the room is free, or message the guest.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            {expired.map((s) => (
              <StayCard key={s.ref} s={s} onDone={load} compact />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// =====================================================================
// Enquiries
// =====================================================================
interface Enquiry {
  ref: string;
  kind: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  subject: string | null;
  details: string | null;
  eventDate: string | null;
  guests: number | null;
  stayRef: string | null;
  status: string;
  note: string | null;
  createdAt: string;
}
const KIND_LABEL: Record<string, string> = { room: "Rooms", event: "Events", restaurant: "Restaurant", general: "General", call: "Calls" };
const ENQ_STATUS: Record<string, string> = { NEW: "New", REPLIED: "Replied", BOOKED: "Booked", LOST: "Not interested" };

export const EnquiriesPanel: React.FC<{ version: number; mode: string }> = ({ version, mode }) => {
  const [month, setMonth] = useState(todayIST().slice(0, 7));
  const [kind, setKind] = useState("all");
  const [status, setStatus] = useState("all");
  const [list, setList] = useState<Enquiry[]>([]);
  const from = `${month}-01`;
  const [y, m] = month.split("-").map(Number);
  const to = m === 12 ? `${y + 1}-01-01` : `${y}-${pad(m + 1)}-01`;
  const load = useCallback(async () => {
    const d = await api(`/api/admin/enquiries?from=${from}&to=${to}`).catch(() => ({ enquiries: [] }));
    setList(d.enquiries);
  }, [from, to]);
  useEffect(() => {
    load();
  }, [load, version]);
  const update = async (ref: string, patch: any) => {
    setList((l) => l.map((e) => (e.ref === ref ? { ...e, ...patch } : e)));
    await api("/api/admin/enquiries", { method: "PATCH", body: JSON.stringify({ ref, ...patch }) }).catch(() => load());
  };
  const shown = list.filter((e) => (kind === "all" || e.kind === kind) && (status === "all" || e.status === status));
  const counts = list.reduce((acc: Record<string, number>, e) => ((acc[e.kind] = (acc[e.kind] || 0) + 1), acc), {});

  return (
    <div>
      <Title
        title="Enquiries"
        sub="Every enquiry from the website: booking requests, event forms, and WhatsApp or call button presses."
        right={
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} style={{ ...field, width: "auto" }} />
            <Btn small href={`/api/admin/report?from=${from}&to=${to}&format=xlsx`}>Download Excel</Btn>
          </div>
        }
      />
      <Notice mode={mode} />
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: "1rem" }}>
        {["all", "room", "event", "restaurant", "general", "call"].map((k) => (
          <Btn key={k} small kind={kind === k ? "gold" : "line"} onClick={() => setKind(k)}>
            {k === "all" ? `All (${list.length})` : `${KIND_LABEL[k]} (${counts[k] || 0})`}
          </Btn>
        ))}
        <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ ...field, width: "auto", padding: "0.4rem 0.6rem" }}>
          <option value="all" style={{ background: "#111" }}>Any status</option>
          {Object.entries(ENQ_STATUS).map(([k, v]) => (
            <option key={k} value={k} style={{ background: "#111" }}>
              {v}
            </option>
          ))}
        </select>
      </div>
      {shown.length === 0 && <Card><span style={{ color: MUTED }}>No enquiries for this selection.</span></Card>}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
        {shown.map((e) => (
          <Card key={e.ref} style={{ padding: "1rem 1.1rem", borderColor: e.status === "NEW" ? "rgba(184,155,114,0.45)" : undefined }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
              <div style={{ minWidth: 0, flex: "1 1 320px" }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <span style={{ fontSize: "0.6rem", letterSpacing: "1px", textTransform: "uppercase", padding: "3px 8px", borderRadius: 20, border: `1px solid ${GOLD}`, color: GOLD }}>{KIND_LABEL[e.kind] || e.kind}</span>
                  <span style={{ color: CREAM, fontSize: "0.95rem" }}>{e.name || (e.kind === "call" ? "Call button pressed" : "Visitor")}</span>
                  <span style={{ color: MUTED, fontSize: "0.72rem" }}>{fmtTime(e.createdAt)} · {e.ref}</span>
                </div>
                <div style={{ color: "rgba(245,240,225,0.85)", fontSize: "0.85rem", marginTop: 5 }}>{e.subject}</div>
                <div style={{ color: MUTED, fontSize: "0.78rem", marginTop: 3, whiteSpace: "pre-line" }}>
                  {[e.eventDate ? `Date: ${fmtDate(e.eventDate, true)}` : "", e.guests ? `Guests: ${e.guests}` : "", e.phone || "", e.email || "", e.stayRef ? `Booking ${e.stayRef}` : ""].filter(Boolean).join(" · ")}
                  {e.details ? `\n${e.details}` : ""}
                </div>
                <input
                  defaultValue={e.note || ""}
                  placeholder="Add a note (saved when you click away)"
                  onBlur={(ev) => ev.target.value !== (e.note || "") && update(e.ref, { note: ev.target.value })}
                  style={{ ...field, marginTop: 8, fontSize: "0.78rem", padding: "0.45rem 0.6rem" }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end" }}>
                <select value={e.status} onChange={(ev) => update(e.ref, { status: ev.target.value })} style={{ ...field, width: "auto", padding: "0.4rem 0.6rem" }}>
                  {Object.entries(ENQ_STATUS).map(([k, v]) => (
                    <option key={k} value={k} style={{ background: "#111" }}>
                      {v}
                    </option>
                  ))}
                </select>
                <div style={{ display: "flex", gap: 6 }}>
                  {e.phone && <Btn small href={waTo(e.phone, `Hello ${e.name || ""}, thank you for your enquiry with Aroohan Serenity Resort. `)}>WhatsApp</Btn>}
                  {e.phone && <Btn small href={`tel:${e.phone}`}>Call</Btn>}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

// =====================================================================
// Reports
// =====================================================================
type Period = "month" | "year" | "custom";
export const ReportsPanel: React.FC<{ version: number; mode: string }> = ({ version, mode }) => {
  const t = todayIST();
  const [period, setPeriod] = useState<Period>("month");
  const [month, setMonth] = useState(t.slice(0, 7));
  const [year, setYear] = useState(Number(t.slice(0, 4)));
  const [cFrom, setCFrom] = useState(`${t.slice(0, 7)}-01`);
  const [cTo, setCTo] = useState(t);
  const [report, setReport] = useState<any>(null);
  const [err, setErr] = useState("");
  const [mailMsg, setMailMsg] = useState("");

  const range = useMemo(() => {
    if (period === "year") return { from: `${year}-01-01`, to: `${year + 1}-01-01` };
    if (period === "custom") return { from: cFrom, to: addDays(cTo, 1) };
    const [y, m] = month.split("-").map(Number);
    return { from: `${month}-01`, to: m === 12 ? `${y + 1}-01-01` : `${y}-${pad(m + 1)}-01` };
  }, [period, month, year, cFrom, cTo]);

  useEffect(() => {
    if (!range.from || !range.to || range.to <= range.from) return;
    api(`/api/admin/report?from=${range.from}&to=${range.to}`)
      .then((d) => {
        setReport(d.report);
        setErr("");
      })
      .catch((e) => setErr(e.message));
  }, [range, version]);

  const label =
    period === "year"
      ? String(year)
      : period === "month"
      ? new Date(month + "-01T00:00:00Z").toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" })
      : `${fmtDate(range.from, true)} to ${fmtDate(addDays(range.to, -1), true)}`;

  const downloadPdf = async () => {
    if (!report) return;
    const { jsPDF } = await import("jspdf");
    const autoTable = (await import("jspdf-autotable")).default;
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const rs = (n: number) => "Rs " + Math.round(n).toLocaleString("en-IN"); // the PDF font has no ₹ sign
    doc.setFont("times", "normal");
    doc.setFontSize(20);
    doc.text("Aroohan Serenity Resort", 40, 50);
    doc.setFontSize(11);
    doc.setTextColor(110);
    doc.text(`Report: ${label}`, 40, 70);
    doc.setTextColor(0);
    const T = report.totals;
    autoTable(doc, {
      startY: 90,
      head: [["Summary", ""]],
      body: [
        ["Revenue (confirmed, incl. GST)", rs(T.revenue)],
        ["Room-nights sold", String(T.roomNights)],
        ["Occupancy", `${T.occupancyPct}%`],
        ["Average rate per night", rs(T.adr)],
        ["Arrivals", String(T.arrivals)],
        ["Guests", String(T.guests)],
        ["Waiting for confirmation", `${T.pendingHolds} (${rs(T.pendingValue)})`],
        ["Cancellations", String(T.cancellations)],
        ["Enquiries", `${report.enquiries.total} (${report.enquiries.booked} booked)`],
      ],
      theme: "grid",
      headStyles: { fillColor: [184, 155, 114], textColor: 20 },
      columnStyles: { 1: { halign: "right" } },
    });
    const rows = (list: any[]) => list.map((r: any) => [r.label, r.arrivals, r.roomNights, `${r.occupancyPct}%`, rs(r.revenue)]);
    autoTable(doc, { head: [["Room type", "Arrivals", "Nights", "Occupancy", "Revenue"]], body: rows(report.byRoomType), theme: "striped", headStyles: { fillColor: [184, 155, 114], textColor: 20 } });
    autoTable(doc, { head: [["Room", "Arrivals", "Nights", "Occupancy", "Revenue"]], body: rows(report.byUnit), theme: "striped", headStyles: { fillColor: [184, 155, 114], textColor: 20 } });
    if (report.byMonth.length > 1)
      autoTable(doc, { head: [["Month", "Arrivals", "Nights", "Occupancy", "Revenue"]], body: rows(report.byMonth), theme: "striped", headStyles: { fillColor: [184, 155, 114], textColor: 20 } });
    autoTable(doc, {
      head: [["Ref", "Room", "Check-in", "Check-out", "Guest", "Status", "Total"]],
      body: report.stays.filter((s: any) => s.status !== "BLOCKED").map((s: any) => [s.ref, s.unitName, s.checkIn, s.checkOut, s.guestName || "", s.status, rs(s.total || 0)]),
      theme: "striped",
      styles: { fontSize: 8 },
      headStyles: { fillColor: [184, 155, 114], textColor: 20 },
    });
    doc.save(`Aroohan-Report-${label.replace(/[^A-Za-z0-9]+/g, "-")}.pdf`);
  };

  const emailNow = async () => {
    setMailMsg("Sending…");
    try {
      const d = await api("/api/cron/monthly-report");
      setMailMsg(d.sent ? `Sent last month's report (${d.month}) to your email.` : `Not sent: ${d.reason}`);
    } catch (e: any) {
      setMailMsg(e.message);
    }
  };

  const T = report?.totals;
  const maxMonthRev = Math.max(1, ...(report?.byMonth || []).map((m: any) => m.revenue));
  const years = Array.from({ length: 6 }, (_, i) => Number(t.slice(0, 4)) + 1 - i);

  return (
    <div>
      <Title
        title="Reports"
        sub="Bookings, revenue and enquiries for any month, year or dates. Revenue counts each night stayed, including GST."
        right={
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <Btn small href={`/api/admin/report?from=${range.from}&to=${range.to}&format=xlsx`}>Download Excel</Btn>
            <Btn small onClick={downloadPdf} disabled={!report}>Download PDF</Btn>
            <Btn small onClick={emailNow}>Email last month's report</Btn>
          </div>
        }
      />
      <Notice mode={mode} />
      {mailMsg && <div style={{ color: GOLD, fontSize: "0.82rem", marginBottom: 10 }}>{mailMsg}</div>}

      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: "1.2rem" }}>
        {(["month", "year", "custom"] as Period[]).map((p) => (
          <Btn key={p} small kind={period === p ? "gold" : "line"} onClick={() => setPeriod(p)}>
            {p === "month" ? "Month" : p === "year" ? "Full year" : "Choose dates"}
          </Btn>
        ))}
        {period === "month" && <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} style={{ ...field, width: "auto" }} />}
        {period === "year" && (
          <select value={year} onChange={(e) => setYear(Number(e.target.value))} style={{ ...field, width: "auto" }}>
            {years.map((y) => (
              <option key={y} value={y} style={{ background: "#111" }}>
                {y}
              </option>
            ))}
          </select>
        )}
        {period === "custom" && (
          <>
            <input type="date" value={cFrom} onChange={(e) => setCFrom(e.target.value)} style={{ ...field, width: "auto" }} />
            <span style={{ color: MUTED }}>to</span>
            <input type="date" value={cTo} min={cFrom} onChange={(e) => setCTo(e.target.value)} style={{ ...field, width: "auto" }} />
          </>
        )}
      </div>
      {err && <div style={{ color: "#ffbaba", marginBottom: 10 }}>{err}</div>}

      {T && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: "0.8rem", marginBottom: "1.6rem" }}>
            {[
              ["Revenue", inr(T.revenue), "confirmed, incl. GST"],
              ["Occupancy", `${T.occupancyPct}%`, `${T.roomNights} of ${T.availableNights} room-nights`],
              ["Average rate", inr(T.adr), "per night sold"],
              ["Arrivals", T.arrivals, `${T.guests} guests · avg ${T.avgStayNights} nights`],
              ["Waiting", T.pendingHolds, `${inr(T.pendingValue)} on hold`],
              ["Enquiries", report.enquiries.total, `${report.enquiries.booked} booked · ${report.enquiries.conversionPct}%`],
            ].map(([k, v, s]) => (
              <Card key={k as string} style={{ padding: "1rem" }}>
                <div style={{ fontSize: "0.62rem", letterSpacing: "1px", textTransform: "uppercase", color: MUTED }}>{k}</div>
                <div style={{ fontFamily: "var(--font-display, serif)", fontSize: "1.9rem", color: GOLD, fontVariantNumeric: "lining-nums", lineHeight: 1.2 }}>{v}</div>
                <div style={{ fontSize: "0.7rem", color: MUTED }}>{s}</div>
              </Card>
            ))}
          </div>

          {report.byMonth.length > 1 && (
            <Card style={{ marginBottom: "1.6rem" }}>
              <div style={{ fontSize: "0.7rem", letterSpacing: "1px", textTransform: "uppercase", color: MUTED, marginBottom: 12 }}>Revenue by month</div>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 170 }}>
                {report.byMonth.map((mo: any) => (
                  <div key={mo.key} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, minWidth: 0 }}>
                    <span style={{ fontSize: "0.6rem", color: MUTED }}>{mo.revenue ? inr(mo.revenue).replace(/,\d{3}$/, "k") : ""}</span>
                    <div
                      title={`${mo.label}: ${inr(mo.revenue)}, ${mo.occupancyPct}% occupancy`}
                      style={{ width: "100%", maxWidth: 38, height: `${Math.max(2, (mo.revenue / maxMonthRev) * 120)}px`, background: "linear-gradient(180deg,#d6ba8d,#8d6f45)", borderRadius: "5px 5px 0 0" }}
                    />
                    <span style={{ fontSize: "0.62rem", color: CREAM }}>{mo.label.split(" ")[0]}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: "1rem" }}>
            {[
              ["By room type", report.byRoomType],
              ["By room", report.byUnit],
              ["By where it was booked", report.bySource],
            ].map(([title, rows]: any) => (
              <Card key={title}>
                <div style={{ fontSize: "0.7rem", letterSpacing: "1px", textTransform: "uppercase", color: MUTED, marginBottom: 8 }}>{title}</div>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8rem" }}>
                  <thead>
                    <tr style={{ color: MUTED, textAlign: "left" }}>
                      <th style={{ padding: "4px 0", fontWeight: 500 }}></th>
                      <th style={{ padding: "4px 6px", fontWeight: 500, textAlign: "right" }}>Nights</th>
                      <th style={{ padding: "4px 6px", fontWeight: 500, textAlign: "right" }}>{title === "By where it was booked" ? "Share" : "Occ."}</th>
                      <th style={{ padding: "4px 0", fontWeight: 500, textAlign: "right" }}>Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.length === 0 && (
                      <tr>
                        <td colSpan={4} style={{ color: MUTED, padding: "6px 0" }}>No confirmed stays yet.</td>
                      </tr>
                    )}
                    {rows.map((r: any) => (
                      <tr key={r.key} style={{ borderTop: `1px solid ${LINE}`, color: CREAM }}>
                        <td style={{ padding: "6px 0" }}>{r.label}</td>
                        <td style={{ padding: "6px", textAlign: "right" }}>{r.roomNights}</td>
                        <td style={{ padding: "6px", textAlign: "right" }}>{r.occupancyPct}%</td>
                        <td style={{ padding: "6px 0", textAlign: "right", color: GOLD }}>{inr(r.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            ))}
            <Card>
              <div style={{ fontSize: "0.7rem", letterSpacing: "1px", textTransform: "uppercase", color: MUTED, marginBottom: 8 }}>Enquiries</div>
              {Object.keys(report.enquiries.byKind).length === 0 && <div style={{ color: MUTED, fontSize: "0.8rem" }}>No enquiries in this period.</div>}
              {Object.entries(report.enquiries.byKind).map(([k, v]: any) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderTop: `1px solid ${LINE}`, fontSize: "0.85rem", color: CREAM }}>
                  <span>{KIND_LABEL[k] || k}</span>
                  <span style={{ color: GOLD }}>{v}</span>
                </div>
              ))}
              {Object.entries(report.enquiries.byStatus).map(([k, v]: any) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", fontSize: "0.75rem", color: MUTED }}>
                  <span>{ENQ_STATUS[k] || k}</span>
                  <span>{v}</span>
                </div>
              ))}
            </Card>
          </div>
        </>
      )}
    </div>
  );
};
