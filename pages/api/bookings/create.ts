import type { NextApiRequest, NextApiResponse } from "next";
import { getStore, ConflictError, StoreUnavailableError } from "../../../lib/booking/store";
import { UNITS, unitById, unitByName, unitRate, unitMaxGuests, isIsoDate, todayIST, addDaysISO, nightsBetween, overlapNights } from "../../../lib/booking/units";
import { tooMany, clean, cleanText, cleanPhone, cleanEmail, holdHours } from "../../../lib/booking/guard";

const readable = (iso: string, year = false) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}), timeZone: "UTC" });

// A guest's booking request from the website.
// The room is HELD for a few hours (HOLD_HOURS, default 3) so nobody else can take it.
// The resort confirms it in the admin panel; if not confirmed in time, the hold ends and the room is free again.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (tooMany(req, "create", Number(process.env.BOOKING_RATE_LIMIT || 20), 60 * 60 * 1000)) return res.status(429).json({ error: "Too many requests. Please message us on WhatsApp instead." });

  const b = req.body || {};
  if (b.website) return res.status(400).json({ error: "Request rejected." }); // hidden field that only bots fill in

  const guestName = clean(b.guestName, 80);
  const guestPhone = cleanPhone(b.guestPhone);
  const guestEmail = cleanEmail(b.guestEmail);
  const guestCity = clean(b.guestCity, 80);
  const notes = cleanText(b.notes ?? b.specialRequest, 1000);
  const checkIn = b.checkIn;
  const checkOut = b.checkOut;
  const adults = Math.max(1, Math.min(12, Number(b.adults ?? b.guests ?? 2) || 2));
  const children = Math.max(0, Math.min(6, Number(b.children ?? 0) || 0));
  const guests = adults + children;

  if (!guestName || guestName.length < 2) return res.status(400).json({ error: "Please enter your name." });
  if (!guestPhone) return res.status(400).json({ error: "Please enter a valid mobile number." });
  if (b.guestEmail && !guestEmail) return res.status(400).json({ error: "Please check your email address." });
  if (!isIsoDate(checkIn) || !isIsoDate(checkOut)) return res.status(400).json({ error: "Please choose your dates." });
  const today = todayIST();
  const nights = nightsBetween(checkIn, checkOut);
  if (checkIn < today) return res.status(400).json({ error: "Check-in date is in the past." });
  if (nights < 1) return res.status(400).json({ error: "Check-out must be after check-in." });
  if (nights > 30) return res.status(400).json({ error: "For stays longer than 30 nights, please message us on WhatsApp." });
  if (checkIn > addDaysISO(today, 400)) return res.status(400).json({ error: "We take bookings up to about a year ahead." });

  const store = getStore();
  try {
    // Which room: the one the guest chose, or the first free one of the chosen type
    let unit = unitById(String(b.unitId || "")) || unitByName(String(b.unit || b.option || ""));
    const sameType = (t: string) => UNITS.filter((u) => u.roomType === t);
    const occ = await store.occupancy(checkIn, checkOut);
    const isFree = (id: string) => !occ.some((o) => o.unitId === id && overlapNights(o.checkIn, o.checkOut, checkIn, checkOut) > 0);
    if (!unit && b.roomType) unit = sameType(String(b.roomType)).find((u) => isFree(u.id) && unitRate(u, guests) !== null);
    if (!unit) return res.status(400).json({ error: "Please choose a room." });

    const rate = unitRate(unit, guests);
    if (rate === null) return res.status(400).json({ error: `${unit.name} fits up to ${unitMaxGuests(unit)} guests.` });

    if ((await store.activeHoldsForPhone(guestPhone)) >= 3) {
      return res.status(429).json({ error: "You already have requests waiting for confirmation. We will contact you shortly." });
    }

    const total = rate * nights;
    const holdUntil = new Date(Date.now() + holdHours() * 3600 * 1000).toISOString();
    const stay = await store.createStay({
      unitId: unit.id,
      unitName: unit.name,
      roomType: unit.roomType,
      checkIn,
      checkOut,
      status: "HOLD",
      source: "website",
      guestName,
      guestPhone,
      guestEmail,
      guestCity,
      adults,
      children,
      guests,
      nightlyRate: rate,
      total,
      notes,
      holdUntil,
    });

    await store
      .createEnquiry({
        kind: "room",
        name: guestName,
        phone: guestPhone,
        email: guestEmail,
        subject: `${unit.name}, ${readable(checkIn)} to ${readable(checkOut, true)} (${nights} night${nights > 1 ? "s" : ""})`,
        details: [`${adults} adult(s), ${children} child(ren)`, guestCity ? `City: ${guestCity}` : "", notes ? `Notes: ${notes}` : ""].filter(Boolean).join("\n"),
        eventDate: checkIn,
        guests,
        stayRef: stay.ref,
        page: "booking",
      })
      .catch(() => null);
    await store.log("guest", "HOLD_CREATED", `${stay.ref} ${unit.name} ${checkIn}..${checkOut}`);

    return res.status(200).json({
      success: true,
      booking: { id: stay.ref, ref: stay.ref, unit: unit.name, roomType: unit.roomType, checkIn, checkOut, nights, total, holdUntil },
    });
  } catch (e: any) {
    if (e instanceof ConflictError) {
      // Suggest other free rooms of the same type
      const unit = unitById(String(b.unitId || "")) || unitByName(String(b.unit || b.option || ""));
      let alternatives: string[] = [];
      try {
        const occ = await store.occupancy(checkIn, checkOut);
        alternatives = UNITS.filter((u) => (!unit || u.roomType === unit.roomType) && u.id !== unit?.id && unitRate(u, guests) !== null)
          .filter((u) => !occ.some((o) => o.unitId === u.id && overlapNights(o.checkIn, o.checkOut, checkIn, checkOut) > 0))
          .map((u) => u.name);
      } catch {}
      return res.status(409).json({ error: `${unit?.name || "This room"} is not available on these dates.`, fullyBooked: true, alternatives });
    }
    if (e instanceof StoreUnavailableError) {
      return res.status(503).json({ error: "Online booking is not connected yet. Your request will be sent on WhatsApp.", offline: true });
    }
    console.error("create booking", e);
    return res.status(500).json({ error: "Something went wrong. Please message us on WhatsApp." });
  }
}
