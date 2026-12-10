import { useState, useEffect, useRef } from "react";
import gsap from "gsap";
import { MagneticButton } from "./MagneticButton";
import { ROOM_CATALOG, POLICY, inr, roomOptions, nightlyRate, maxGuestsFor } from "../../lib/roomCatalog";
import { resort, waLink } from "../../lib/resort";
import { AvailabilityCalendar } from "./AvailabilityCalendar";

interface BookingWizardProps {
  isOpen: boolean;
  onClose: () => void;
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialGuests?: string;
  initialRoomType?: string;
  initialUnit?: string;
}

const GOLD = "#b89b72";
const CREAM = "#f5f0e1";

const isoDate = (d: Date) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().split("T")[0];
};
const addDays = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return isoDate(d);
};
const nice = (iso: string) =>
  iso ? new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "-";

const labelStyle = { fontSize: "0.65rem", color: GOLD, letterSpacing: "1px", textTransform: "uppercase" as const };
const fieldStyle = {
  background: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: "8px",
  color: CREAM,
  padding: "0.8rem",
  outline: "none",
  fontSize: "16px",
  width: "100%",
};
const Row = ({ k, v, strong }: { k: string; v: React.ReactNode; strong?: boolean }) => (
  <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", fontWeight: strong ? 600 : 400, color: strong ? GOLD : undefined }}>
    <span>{k}</span>
    <span style={{ textAlign: "right" }}>{v}</span>
  </div>
);

export const BookingWizard: React.FC<BookingWizardProps> = ({
  isOpen,
  onClose,
  initialCheckIn,
  initialCheckOut,
  initialGuests,
  initialRoomType,
  initialUnit,
}) => {
  const [step, setStep] = useState(1);
  const [checkIn, setCheckIn] = useState(initialCheckIn || addDays(1));
  const [checkOut, setCheckOut] = useState(initialCheckOut || addDays(2));
  const [adults, setAdults] = useState(initialGuests || "2");
  const [children, setChildren] = useState("0");
  const [roomsList, setRoomsList] = useState<any[]>(ROOM_CATALOG);
  const [roomType, setRoomType] = useState<string>(initialRoomType || ROOM_CATALOG[0].name);
  const [option, setOption] = useState<string>("");

  // Live room calendar: which nights each room is already taken (dates only, no guest details)
  const [occupied, setOccupied] = useState<{ unitId: string; checkIn: string; checkOut: string }[] | null>(null);
  const [liveBooking, setLiveBooking] = useState(true);
  const [showCalendar, setShowCalendar] = useState(false);
  const [holdUntil, setHoldUntil] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestCity, setGuestCity] = useState("");
  const [specialRequest, setSpecialRequest] = useState("");

  const [requestId, setRequestId] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const modalRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Rooms (admin-editable via /api/rooms; falls back to the built-in catalogue)
  useEffect(() => {
    fetch("/api/rooms")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && Array.isArray(data.rooms) && data.rooms.length && data.rooms.every((r: any) => Array.isArray(r.unitList))) {
          setRoomsList(data.rooms);
        }
      })
      .catch(() => {});
  }, []);

  const room = roomsList.find((r) => r.name === roomType) || roomsList[0];
  const options = room ? roomOptions(room) : [];
  const activeOption = options.includes(option) ? option : options[0] || "";
  const guests = Number(adults) + Number(children);
  const nights = Math.max(
    0,
    Math.round((new Date(checkOut + "T00:00:00").getTime() - new Date(checkIn + "T00:00:00").getTime()) / 86400000)
  );
  const rate = room ? nightlyRate(room, activeOption, guests) : null;
  const maxForOption = room ? maxGuestsFor(room, activeOption) : 0;
  const total = rate && nights > 0 ? rate * nights : 0;
  const advance = Math.round(total / 2);
  const today = addDays(0);

  const dateError =
    !checkIn || !checkOut
      ? "Choose your check-in and check-out dates."
      : checkIn < today
      ? "Check-in date is in the past."
      : nights < 1
      ? "Check-out must be after check-in."
      : "";
  const guestError = rate === null ? `${activeOption} fits up to ${maxForOption} guests. Choose a bigger villa, or mention a second room in your request.` : "";

  // While the form is open, the page behind it stays still
  useEffect(() => {
    if (!isOpen) return;
    const lenis = (window as any).lenis;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenis?.stop?.();
    return () => {
      document.body.style.overflow = prev;
      lenis?.start?.();
    };
  }, [isOpen]);

  const loadAvailability = () =>
    fetch(`/api/availability?from=${addDays(0)}&to=${addDays(400)}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (!d?.success) return;
        setLiveBooking(!!d.live);
        setOccupied(d.occupied || []);
      })
      .catch(() => setOccupied([]));

  useEffect(() => {
    if (!isOpen) return;
    loadAvailability();
    const t = setInterval(loadAvailability, 30000); // keep it fresh while the form is open
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const unitIdOf = (name: string) => (room?.unitList || []).find((u: any) => u.name === name)?.id;
  const takenNights = (name: string) => {
    const id = unitIdOf(name);
    const set = new Set<string>();
    (occupied || []).forEach((o) => {
      if (o.unitId !== id) return;
      for (let d = o.checkIn; d < o.checkOut; d = new Date(Date.parse(d + "T00:00:00Z") + 86400000).toISOString().slice(0, 10)) set.add(d);
    });
    return set;
  };
  const unitFree = (name: string) => {
    if (!occupied || dateError) return true;
    const id = unitIdOf(name);
    return !occupied.some((o) => o.unitId === id && o.checkIn < checkOut && o.checkOut > checkIn);
  };
  const freeOptions = options.filter(unitFree);
  const chosenFree = unitFree(activeOption);
  const availability: "Available" | "Limited Rooms" | "Sold Out" | "Checking" | "Chosen Taken" =
    occupied === null ? "Checking" : freeOptions.length === 0 ? "Sold Out" : !chosenFree ? "Chosen Taken" : freeOptions.length === 1 ? "Limited Rooms" : "Available";

  // Reset when opened
  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setErrorMsg("");
    setRequestId("");
    setHoldUntil("");
    setShowCalendar(false);
    setIsProcessing(false);
    setCheckIn(initialCheckIn || addDays(1));
    setCheckOut(initialCheckOut || addDays(2));
    if (initialGuests) setAdults(initialGuests);
    if (initialRoomType) setRoomType(initialRoomType);
    setOption(initialUnit || "");
    gsap.fromTo(modalRef.current, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" });
    gsap.fromTo(contentRef.current, { scale: 0.94, y: 24 }, { scale: 1, y: 0, duration: 0.5, ease: "back.out(1.1)", delay: 0.1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialRoomType, initialUnit, initialCheckIn, initialCheckOut]);

  const handleClose = () => {
    gsap.to(modalRef.current, { opacity: 0, duration: 0.3, onComplete: onClose });
  };

  const handleNext = () => {
    if (step === 1) {
      if (dateError || guestError) return setErrorMsg(dateError || guestError);
      if (availability === "Sold Out") return setErrorMsg(`${roomType} is fully booked on these dates. Try other dates or another room.`);
      if (availability === "Chosen Taken") return setErrorMsg(`${activeOption} is not available on these dates. ${freeOptions[0]} is free. Choose it above, or pick other dates.`);
    }
    if (step === 2) {
      if (!guestName.trim() || !guestPhone.trim() || !guestEmail.trim()) return setErrorMsg("Please enter your name, mobile number and email.");
      if (!/^[+\d][\d\s-]{7,}$/.test(guestPhone.trim())) return setErrorMsg("Please enter a valid mobile number.");
      if (!/^\S+@\S+\.\S+$/.test(guestEmail.trim())) return setErrorMsg("Please enter a valid email address.");
    }
    setErrorMsg("");
    setStep((s) => s + 1);
  };

  const handleBack = () => {
    setErrorMsg("");
    setStep((s) => Math.max(1, s - 1));
  };

  const whatsappText = (ref?: string) =>
    [
      `Hello ${resort.name}, I would like to book.`,
      ref ? `Request ID: ${ref}` : "",
      `Room: ${roomType} (${activeOption})`,
      `Check-in: ${nice(checkIn)}`,
      `Check-out: ${nice(checkOut)} (${nights} night${nights > 1 ? "s" : ""})`,
      `Guests: ${adults} adult(s), ${children} child(ren)`,
      `Rate: ${inr(rate || 0)} per night incl. GST`,
      `Estimated total: ${inr(total)} (50% advance ${inr(advance)})`,
      `Name: ${guestName}`,
      `Mobile: ${guestPhone}`,
      `Email: ${guestEmail}`,
      guestCity ? `City: ${guestCity}` : "",
      specialRequest ? `Requests: ${specialRequest}` : "",
    ]
      .filter(Boolean)
      .join("\n");

  // Hold the room on the website, then send the request to the resort on WhatsApp.
  const handleSendRequest = async () => {
    setIsProcessing(true);
    setErrorMsg("");
    const win = typeof window !== "undefined" ? window.open("", "_blank") : null; // opened during the click so it is not blocked
    let ref = "";
    try {
      const res = await fetch("/api/bookings/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestName: guestName.trim(),
          guestEmail: guestEmail.trim(),
          guestPhone: guestPhone.trim(),
          guestCity: guestCity.trim(),
          notes: specialRequest.trim(),
          roomType,
          unit: activeOption,
          checkIn,
          checkOut,
          adults: Number(adults),
          children: Number(children),
          website: honeypot,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (data?.booking?.ref) {
        ref = data.booking.ref;
        setHoldUntil(data.booking.holdUntil || "");
      } else if (res.status === 409) {
        win?.close();
        setIsProcessing(false);
        loadAvailability();
        setStep(1);
        setErrorMsg(
          `${activeOption} has just been taken for these dates.` +
            (data.alternatives?.length ? ` ${data.alternatives.join(", ")} ${data.alternatives.length > 1 ? "are" : "is"} still free.` : " Please choose other dates.")
        );
        return;
      } else if (res.status === 400 || res.status === 429) {
        win?.close();
        setIsProcessing(false);
        setErrorMsg(data.error || "Please check your details.");
        return;
      }
      // 503 (booking database not connected) or a network problem: the WhatsApp message still reaches the resort
    } catch {}
    const url = waLink(whatsappText(ref));
    if (win) win.location.href = url;
    else window.location.href = url;
    setRequestId(ref);
    setIsProcessing(false);
    setStep(4);
  };

  if (!isOpen) return null;

  return (
    <div
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-label="Book your stay"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 10002,
        backgroundColor: "rgba(10, 10, 10, 0.88)",
        backdropFilter: "blur(15px)",
        WebkitBackdropFilter: "blur(15px)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "1.5rem",
        color: CREAM,
      }}
    >
      <div
        ref={contentRef}
        className="glass wizard-modal-content"
        data-lenis-prevent
        style={{
          width: "100%",
          maxWidth: "720px",
          backgroundColor: "rgba(17, 17, 17, 0.96)",
          border: "1px solid rgba(184, 155, 114, 0.2)",
          borderRadius: "24px",
          padding: "2.6rem 2.3rem",
          boxShadow: "0 40px 100px rgba(0,0,0,0.6)",
          position: "relative",
          maxHeight: "92vh",
          overflowY: "auto",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.6rem" }}>
          <span style={{ fontSize: "0.7rem", color: GOLD, fontWeight: 600, letterSpacing: "3px", textTransform: "uppercase" }}>
            {step < 4 ? `Step ${step} of 3` : "Almost done"}
          </span>
          <button onClick={handleClose} aria-label="Close" style={{ background: "none", border: "none", color: "rgba(245, 240, 225, 0.6)", fontSize: "1.2rem", cursor: "pointer" }}>
            ✕
          </button>
        </div>

        {errorMsg && (
          <div role="alert" style={{ padding: "0.9rem 1rem", backgroundColor: "rgba(255, 80, 80, 0.12)", borderRadius: 8, border: "1px solid rgba(255,120,120,0.6)", color: "#ffcaca", fontSize: "0.85rem", marginBottom: "1.4rem" }}>
            {errorMsg}
          </div>
        )}

        {/* STEP 1: dates, room, guests */}
        {step === 1 && (
          <div>
            <h2 style={{ fontSize: "1.8rem", fontWeight: 300, margin: "0 0 1.4rem" }}>Your Stay</h2>

            <div className="wizard-grid-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.2rem", marginBottom: "1.2rem" }}>
              <label style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <span style={labelStyle}>Check In (from {POLICY.checkIn})</span>
                <input type="date" min={today} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} style={fieldStyle} />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <span style={labelStyle}>Check Out (by {POLICY.checkOut})</span>
                <input type="date" min={checkIn || today} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} style={fieldStyle} />
              </label>
            </div>

            <button
              type="button"
              onClick={() => setShowCalendar((v) => !v)}
              style={{ background: "none", border: "none", color: GOLD, fontSize: "0.78rem", letterSpacing: "1px", cursor: "pointer", padding: 0, margin: "0 0 1rem", textDecoration: "underline", textUnderlineOffset: 4 }}
            >
              {showCalendar ? "Hide calendar" : `See available dates for ${activeOption}`}
            </button>
            {showCalendar && (
              <AvailabilityCalendar
                taken={takenNights(activeOption)}
                checkIn={checkIn}
                checkOut={checkOut}
                today={today}
                onChange={(a, b) => {
                  setCheckIn(a);
                  setCheckOut(b);
                }}
              />
            )}

            <div className="wizard-grid-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.2rem", marginBottom: "1.2rem" }}>
              <label style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <span style={labelStyle}>Room Type</span>
                <select value={roomType} onChange={(e) => { setRoomType(e.target.value); setOption(""); }} style={{ ...fieldStyle, cursor: "pointer" }}>
                  {roomsList.map((r) => (
                    <option key={r.id || r.name} value={r.name} style={{ background: "#111" }}>
                      {r.name} (from {inr(r.price)})
                    </option>
                  ))}
                </select>
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <span style={labelStyle}>Villa / Room</span>
                <select value={activeOption} onChange={(e) => setOption(e.target.value)} style={{ ...fieldStyle, cursor: "pointer" }} disabled={options.length < 2}>
                  {options.map((o) => (
                    <option key={o} value={o} style={{ background: "#111" }}>
                      {o}
                      {!dateError && !unitFree(o) ? " (not available on these dates)" : ""}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="wizard-grid-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.2rem", marginBottom: "0.5rem" }}>
              <label style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <span style={labelStyle}>Adults</span>
                <select value={adults} onChange={(e) => setAdults(e.target.value)} style={{ ...fieldStyle, cursor: "pointer" }}>
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n} style={{ background: "#111" }}>
                      {n} Adult{n > 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <span style={labelStyle}>Children (up to {POLICY.childMaxAge} yrs)</span>
                <select value={children} onChange={(e) => setChildren(e.target.value)} style={{ ...fieldStyle, cursor: "pointer" }}>
                  {[0, 1, 2, 3].map((n) => (
                    <option key={n} value={n} style={{ background: "#111" }}>
                      {n} {n === 1 ? "Child" : "Children"}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <p style={{ fontSize: "0.75rem", color: "rgba(245,240,225,0.5)", margin: "0 0 1.2rem" }}>
              This option fits up to {maxForOption} guests. Extra bed {inr(POLICY.extraBed)}.
            </p>

            {!dateError && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.8rem", marginBottom: "1.4rem", padding: "0.55rem 1rem", background: "rgba(255,255,255,0.02)", borderRadius: 8, border: "1px solid rgba(255,255,255,0.05)", fontSize: "0.85rem" }}>
                <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: availability === "Available" ? "#2f8f5b" : availability === "Limited Rooms" ? "#e1caa0" : availability === "Chosen Taken" ? "#e1a05a" : availability === "Checking" ? "rgba(255,255,255,0.3)" : "#ff8a8a" }} />
                <span>
                  {availability === "Checking"
                    ? "Checking availability…"
                    : availability === "Sold Out"
                    ? `All ${roomType} options are taken on these dates. Try other dates.`
                    : availability === "Chosen Taken"
                    ? (
                      <>
                        {activeOption} is taken on these dates.{" "}
                        <button type="button" onClick={() => setOption(freeOptions[0])} style={{ background: "none", border: "none", color: GOLD, textDecoration: "underline", cursor: "pointer", padding: 0, font: "inherit" }}>
                          Switch to {freeOptions[0]}
                        </button>
                      </>
                    )
                    : `${activeOption} is available${availability === "Limited Rooms" ? " (last one of this type)" : ""}.`}
                </span>
              </div>
            )}

            <div style={{ padding: "1.3rem", background: "rgba(184, 155, 114, 0.06)", border: "1px solid rgba(184, 155, 114, 0.18)", borderRadius: 12, marginBottom: "1.6rem", display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.85rem" }}>
              {guestError || dateError ? (
                <span style={{ color: "#ffcaca" }}>{dateError || guestError}</span>
              ) : (
                <>
                  <Row k={`${inr(rate || 0)} × ${nights} night${nights > 1 ? "s" : ""} (${guests} guests)`} v={inr(total)} />
                  <Row k="GST and breakfast" v="Included" />
                  <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "0.5rem", fontSize: "1.05rem" }}>
                    <Row k="Total" v={inr(total)} strong />
                  </div>
                  <Row k="50% advance to confirm" v={inr(advance)} />
                </>
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <MagneticButton onClick={handleNext}>
                <button className="button" style={{ padding: "0.9rem 2.5rem", borderRadius: 50, opacity: dateError || guestError || availability === "Sold Out" || availability === "Chosen Taken" ? 0.5 : 1 }}>
                  Next Step
                </button>
              </MagneticButton>
            </div>
          </div>
        )}

        {/* STEP 2: guest details */}
        {step === 2 && (
          <div>
            <h2 style={{ fontSize: "1.8rem", fontWeight: 300, margin: "0 0 1.4rem" }}>Guest Details</h2>
            {/* Hidden from people; only spam bots fill it in */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
            <div style={{ display: "flex", flexDirection: "column", gap: "1.1rem", marginBottom: "1.8rem" }}>
              <label style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                <span style={labelStyle}>Full Name *</span>
                <input type="text" autoComplete="name" value={guestName} onChange={(e) => setGuestName(e.target.value)} style={fieldStyle} />
              </label>
              <div className="wizard-grid-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.2rem" }}>
                <label style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  <span style={labelStyle}>Mobile Number *</span>
                  <input type="tel" autoComplete="tel" placeholder="+91" value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} style={fieldStyle} />
                </label>
                <label style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  <span style={labelStyle}>Email *</span>
                  <input type="email" autoComplete="email" value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} style={fieldStyle} />
                </label>
              </div>
              <label style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                <span style={labelStyle}>City</span>
                <input type="text" autoComplete="address-level2" value={guestCity} onChange={(e) => setGuestCity(e.target.value)} style={fieldStyle} />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                <span style={labelStyle}>Special Requests</span>
                <textarea
                  placeholder="Arrival time, birthday or anniversary, extra bed, food preferences…"
                  value={specialRequest}
                  onChange={(e) => setSpecialRequest(e.target.value)}
                  style={{ ...fieldStyle, minHeight: 80, resize: "vertical" }}
                />
              </label>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <button onClick={handleBack} style={{ background: "transparent", border: "1px solid rgba(245, 240, 225, 0.25)", borderRadius: 50, color: "rgba(245, 240, 225, 0.85)", padding: "0.9rem 2rem", fontSize: "0.8rem", cursor: "pointer" }}>
                Back
              </button>
              <MagneticButton onClick={handleNext}>
                <button className="button" style={{ padding: "0.9rem 2.5rem", borderRadius: 50 }}>Review</button>
              </MagneticButton>
            </div>
          </div>
        )}

        {/* STEP 3: review and send */}
        {step === 3 && (
          <div>
            <h2 style={{ fontSize: "1.8rem", fontWeight: 300, margin: "0 0 1.4rem" }}>Review & Send</h2>
            <div style={{ padding: "1.2rem", background: "rgba(255,255,255,0.03)", borderRadius: 10, border: "1px solid rgba(255,255,255,0.06)", display: "flex", flexDirection: "column", gap: "0.5rem", marginBottom: "1.4rem", fontSize: "0.85rem" }}>
              <Row k="Room" v={`${roomType} · ${activeOption}`} />
              <Row k="Check-in" v={`${nice(checkIn)}, ${POLICY.checkIn}`} />
              <Row k="Check-out" v={`${nice(checkOut)}, ${POLICY.checkOut}`} />
              <Row k="Guests" v={`${adults} adult(s), ${children} child(ren)`} />
              <Row k="Guest" v={`${guestName} · ${guestPhone}`} />
              <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: "0.5rem", marginTop: "0.3rem", fontSize: "1rem" }}>
                <Row k={`Total for ${nights} night${nights > 1 ? "s" : ""} (incl. GST)`} v={inr(total)} strong />
              </div>
              <Row k="50% advance to confirm" v={inr(advance)} />
            </div>
            <p style={{ fontSize: "0.8rem", color: "rgba(245,240,225,0.65)", lineHeight: 1.6, margin: "0 0 1.6rem" }}>
              {liveBooking
                ? "When you send, this room is held for you for a few hours while the resort confirms. Your request also opens in WhatsApp; the resort will confirm and send payment details for the advance. "
                : "Your request goes to the resort on WhatsApp. They will confirm availability and send payment details for the advance. "}
              {POLICY.cancellation}
            </p>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
              <button disabled={isProcessing} onClick={handleBack} style={{ background: "transparent", border: "1px solid rgba(245, 240, 225, 0.25)", borderRadius: 50, color: "rgba(245, 240, 225, 0.85)", padding: "0.9rem 2rem", fontSize: "0.8rem", cursor: "pointer" }}>
                Back
              </button>
              <button
                disabled={isProcessing}
                onClick={handleSendRequest}
                className="button"
                style={{ padding: "0.9rem 2.2rem", borderRadius: 50, backgroundColor: GOLD, color: "#111111", fontWeight: 600 }}
              >
                {isProcessing ? "Sending…" : "Send Booking Request on WhatsApp"}
              </button>
            </div>
            <p style={{ fontSize: "0.78rem", color: "rgba(245,240,225,0.55)", margin: "1.4rem 0 0", textAlign: "center" }}>
              Prefer to pay online now?{" "}
              <a href={resort.bookingUrl} target="_blank" rel="noopener" style={{ color: GOLD }}>
                Book on our secure booking page
              </a>
            </p>
          </div>
        )}

        {/* STEP 4: sent */}
        {step === 4 && (
          <div style={{ textAlign: "center", padding: "0.5rem 0" }}>
            <div style={{ width: 76, height: 76, borderRadius: "50%", border: `2px solid ${GOLD}`, display: "flex", justifyContent: "center", alignItems: "center", margin: "0 auto 1.4rem" }}>
              <span style={{ fontSize: "2.3rem", color: GOLD }}>✓</span>
            </div>
            <h2 style={{ fontSize: "1.9rem", fontWeight: 300, color: CREAM, margin: "0 0 0.6rem" }}>Booking Request Ready</h2>
            <p style={{ color: "rgba(245, 240, 225, 0.7)", fontSize: "0.9rem", maxWidth: 460, margin: "0 auto 1.6rem", lineHeight: 1.65 }}>
              {requestId && holdUntil ? (
                <>
                  {activeOption} is <strong>held for you until {new Date(holdUntil).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" })}</strong> (India time). WhatsApp has opened with your details: press <strong>Send</strong> there, and the resort will confirm and share how to pay the {inr(advance)} advance.
                </>
              ) : (
                <>
                  WhatsApp has opened with your booking details. Press <strong>Send</strong> there. The resort will confirm your room and share how to pay the {inr(advance)} advance.
                </>
              )}
            </p>
            {requestId && (
              <p style={{ fontSize: "0.85rem", margin: "0 0 1.4rem" }}>
                Booking reference: <strong style={{ color: GOLD }}>{requestId}</strong>
              </p>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem", maxWidth: 320, margin: "0 auto" }}>
              <a href={waLink(whatsappText(requestId))} target="_blank" rel="noopener" className="button" style={{ borderRadius: 50, backgroundColor: GOLD, color: "#111", padding: "0.9rem", fontSize: "0.75rem", letterSpacing: "1px", textTransform: "uppercase", fontWeight: 600, textDecoration: "none" }}>
                Open WhatsApp again
              </a>
              <a href={`tel:${resort.phoneIntl}`} style={{ color: CREAM, fontSize: "0.85rem" }}>
                Or call {resort.phoneDisplay}
              </a>
              <button onClick={handleClose} style={{ marginTop: "0.6rem", borderRadius: 50, backgroundColor: "transparent", border: "1px solid rgba(245, 240, 225, 0.25)", color: "rgba(245, 240, 225, 0.85)", padding: "0.9rem", fontSize: "0.75rem", letterSpacing: "2px", textTransform: "uppercase", cursor: "pointer" }}>
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
