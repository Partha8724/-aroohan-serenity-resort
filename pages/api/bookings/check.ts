import type { NextApiRequest, NextApiResponse } from "next";
import { getStore } from "../../../lib/booking/store";
import { UNITS, unitByName, isIsoDate, overlapNights } from "../../../lib/booking/units";

// Is a room type (and optionally one room) free for these dates?
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const { roomType, checkIn, checkOut, unit } = req.body || {};
  if (!roomType || !isIsoDate(checkIn) || !isIsoDate(checkOut) || checkOut <= checkIn) {
    return res.status(400).json({ error: "Missing or invalid dates or room type." });
  }
  try {
    const units = UNITS.filter((u) => u.roomType === roomType);
    const occ = await getStore().occupancy(checkIn, checkOut);
    const free = units.filter((u) => !occ.some((o) => o.unitId === u.id && overlapNights(o.checkIn, o.checkOut, checkIn, checkOut) > 0));
    const chosen = unit ? unitByName(unit) : null;
    const chosenFree = chosen ? free.some((u) => u.id === chosen.id) : free.length > 0;
    const status = free.length === 0 ? "Sold Out" : free.length === 1 ? "Limited Rooms" : "Available";
    return res.status(200).json({
      success: true,
      status,
      availableCount: free.length,
      totalInventory: units.length,
      freeUnits: free.map((u) => u.name),
      chosenFree,
    });
  } catch (error) {
    console.error("Availability check error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
