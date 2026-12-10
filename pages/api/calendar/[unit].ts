import type { NextApiRequest, NextApiResponse } from "next";
import { getStore } from "../../../lib/booking/store";
import { unitById, todayIST, addDaysISO } from "../../../lib/booking/units";

// Calendar feed (iCal) of the nights a room is taken, for Booking.com / Airbnb / Google Calendar.
// Address: /api/calendar/<room id>.ics?key=ICAL_KEY   (ICAL_KEY is set in Vercel). Shows dates only.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const key = process.env.ICAL_KEY;
  if (!key || req.query.key !== key) return res.status(404).end();
  const unit = unitById(String(req.query.unit || "").replace(/\.ics$/, ""));
  if (!unit) return res.status(404).end();
  const from = addDaysISO(todayIST(), -30);
  const occ = (await getStore().occupancy(from, addDaysISO(from, 430))).filter((o) => o.unitId === unit.id);
  const d = (s: string) => s.replace(/-/g, "");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Aroohan Serenity Resort//Bookings//EN",
    `X-WR-CALNAME:${unit.name} (Aroohan)`,
    ...occ.flatMap((o, i) => [
      "BEGIN:VEVENT",
      `UID:${unit.id}-${o.checkIn}-${i}@aroohan`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${d(o.checkIn)}`,
      `DTEND;VALUE=DATE:${d(o.checkOut)}`,
      "SUMMARY:Not available",
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
  ];
  res.setHeader("Content-Type", "text/calendar; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  return res.status(200).send(lines.join("\r\n"));
}
