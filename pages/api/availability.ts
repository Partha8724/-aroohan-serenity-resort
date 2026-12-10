import type { NextApiRequest, NextApiResponse } from "next";
import { getStore } from "../../lib/booking/store";
import { UNITS, isIsoDate, todayIST, addDaysISO, nightsBetween } from "../../lib/booking/units";

// Which nights each room is taken. Public, but shows dates only (never guest details).
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  const from = isIsoDate(req.query.from) ? (req.query.from as string) : todayIST();
  let to = isIsoDate(req.query.to) ? (req.query.to as string) : addDaysISO(from, 180);
  if (nightsBetween(from, to) > 400) to = addDaysISO(from, 400);
  if (to <= from) return res.status(400).json({ error: "The end date must be after the start date." });
  res.setHeader("Cache-Control", "no-store");
  try {
    const store = getStore();
    const occupied = await store.occupancy(from, to);
    return res.status(200).json({
      success: true,
      live: store.mode !== "unavailable",
      from,
      to,
      units: UNITS.map((u) => ({ id: u.id, name: u.name, roomType: u.roomType })),
      occupied: occupied.map((o) => ({ unitId: o.unitId, checkIn: o.checkIn, checkOut: o.checkOut })),
    });
  } catch (e) {
    console.error("availability", e);
    return res.status(200).json({ success: true, live: false, from, to, units: UNITS.map((u) => ({ id: u.id, name: u.name, roomType: u.roomType })), occupied: [] });
  }
}
