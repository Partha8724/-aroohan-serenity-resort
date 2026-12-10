import type { NextApiRequest, NextApiResponse } from "next";
import { requireAdmin, getAdminSession } from "../../../lib/adminAuth";
import { getStore, ConflictError, StoreUnavailableError, SOURCES, StayStatus } from "../../../lib/booking/store";
import { unitById, unitRate, isIsoDate, nightsBetween, todayIST, addDaysISO } from "../../../lib/booking/units";
import { clean, cleanText, cleanPhone, cleanEmail, holdHours } from "../../../lib/booking/guard";

// Admin: list stays, add a booking (phone / walk-in / other sites) or block dates, and confirm / cancel requests.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!(await requireAdmin(req, res))) return;
  const session = await getAdminSession(req, res);
  const actor = session?.user?.email || "admin";
  const store = getStore();
  res.setHeader("Cache-Control", "no-store");

  try {
    if (req.method === "GET") {
      const from = isIsoDate(req.query.from) ? (req.query.from as string) : addDaysISO(todayIST(), -7);
      const to = isIsoDate(req.query.to) ? (req.query.to as string) : addDaysISO(todayIST(), 60);
      const status = typeof req.query.status === "string" ? (req.query.status.split(",") as StayStatus[]) : undefined;
      const stays = await store.listStays({ from, to, statuses: status });
      return res.status(200).json({ success: true, mode: store.mode, from, to, stays });
    }

    if (req.method === "POST") {
      const b = req.body || {};
      const unit = unitById(String(b.unitId || ""));
      if (!unit) return res.status(400).json({ error: "Choose a room." });
      if (!isIsoDate(b.checkIn) || !isIsoDate(b.checkOut) || nightsBetween(b.checkIn, b.checkOut) < 1) {
        return res.status(400).json({ error: "Choose valid dates (check-out after check-in)." });
      }
      const block = b.kind === "block";
      const guests = Math.max(1, Number(b.guests) || 2);
      const nights = nightsBetween(b.checkIn, b.checkOut);
      const rate = unitRate(unit, guests);
      const total = block ? null : Number(b.total) > 0 ? Math.round(Number(b.total)) : rate ? rate * nights : null;
      if (!block && !clean(b.guestName)) return res.status(400).json({ error: "Enter the guest's name." });
      const source = block ? "manual" : (SOURCES as readonly string[]).includes(b.source) ? b.source : "phone";
      const stay = await store.createStay({
        unitId: unit.id,
        unitName: unit.name,
        roomType: unit.roomType,
        checkIn: b.checkIn,
        checkOut: b.checkOut,
        status: block ? "BLOCKED" : "CONFIRMED",
        source,
        guestName: block ? null : clean(b.guestName, 80),
        guestPhone: block ? null : cleanPhone(b.guestPhone),
        guestEmail: block ? null : cleanEmail(b.guestEmail),
        guestCity: null,
        adults: block ? null : guests,
        children: block ? null : 0,
        guests: block ? null : guests,
        nightlyRate: block ? null : total ? Math.round(total / nights) : rate,
        total,
        notes: cleanText(b.notes, 1000) || (block ? "Blocked" : null),
        holdUntil: null,
      });
      await store.log(actor, block ? "BLOCKED" : "BOOKING_ADDED", `${stay.ref} ${unit.name} ${stay.checkIn}..${stay.checkOut}`);
      return res.status(200).json({ success: true, stay });
    }

    if (req.method === "PATCH") {
      const { ref, action } = req.body || {};
      if (!ref) return res.status(400).json({ error: "Missing booking reference." });
      let patch: any = {};
      if (action === "confirm") patch = { status: "CONFIRMED" };
      else if (action === "cancel") patch = { status: "CANCELLED" };
      else if (action === "release") patch = { status: "CANCELLED" };
      else if (action === "extend") patch = { status: "HOLD", holdUntil: new Date(Date.now() + holdHours() * 3600 * 1000).toISOString() };
      else if (action === "edit") {
        patch = {
          notes: req.body.notes !== undefined ? cleanText(req.body.notes, 1000) : undefined,
          guestName: req.body.guestName !== undefined ? clean(req.body.guestName, 80) : undefined,
          guestPhone: req.body.guestPhone !== undefined ? cleanPhone(req.body.guestPhone) : undefined,
          guestEmail: req.body.guestEmail !== undefined ? cleanEmail(req.body.guestEmail) : undefined,
          total: req.body.total !== undefined && Number(req.body.total) >= 0 ? Math.round(Number(req.body.total)) : undefined,
          source: (SOURCES as readonly string[]).includes(req.body.source) ? req.body.source : undefined,
        };
      } else return res.status(400).json({ error: "Unknown action." });
      const stay = await store.updateStay(String(ref), patch);
      if (!stay) return res.status(404).json({ error: "Booking not found." });
      await store.log(actor, `STAY_${String(action).toUpperCase()}`, `${stay.ref} ${stay.unitName} ${stay.checkIn}..${stay.checkOut}`);
      // Keep the linked enquiry in step
      if (action === "confirm" || action === "cancel") {
        const enqs = await store.listEnquiries({});
        const linked = enqs.find((e) => e.stayRef === stay.ref);
        if (linked) await store.updateEnquiry(linked.ref, { status: action === "confirm" ? "BOOKED" : "LOST" });
      }
      return res.status(200).json({ success: true, stay });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (e: any) {
    if (e instanceof ConflictError) return res.status(409).json({ error: e.message });
    if (e instanceof StoreUnavailableError) return res.status(503).json({ error: "The booking database is not connected yet. See the setup guide." });
    console.error("admin stays", e);
    return res.status(500).json({ error: "Something went wrong." });
  }
}
