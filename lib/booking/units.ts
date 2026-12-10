// Every bookable room / villa, taken from the room catalogue (lib/roomCatalog.ts).
// Each unit has its own calendar: a night can be sold only once per unit.
import { ROOM_CATALOG } from "../roomCatalog";

export interface Unit {
  id: string; // e.g. "hornbill-1"
  name: string; // e.g. "Hornbill 1"
  roomId: string; // e.g. "hornbill"
  roomType: string; // e.g. "Hornbill Essential Room"
  rates: { guests: number; price: number }[];
}

export const UNITS: Unit[] = ROOM_CATALOG.flatMap((room: any) =>
  (room.unitList || []).map((u: any) => ({
    id: u.id,
    name: u.name,
    roomId: room.id,
    roomType: room.name,
    rates: [...u.rates].sort((a: any, b: any) => a.guests - b.guests),
  }))
);

export const unitById = (id: string) => UNITS.find((u) => u.id === id);
export const unitByName = (name: string) => UNITS.find((u) => u.name.toLowerCase() === String(name || "").toLowerCase());

/** Nightly rate (incl. GST) for a unit and guest count, or null if the unit cannot take that many guests. */
export const unitRate = (unit: Unit, guests: number): number | null => {
  const fit = unit.rates.find((r) => r.guests >= guests);
  return fit ? fit.price : null;
};
export const unitMaxGuests = (unit: Unit) => Math.max(...unit.rates.map((r) => r.guests));

// ---- Dates (all stay dates are plain calendar dates, YYYY-MM-DD, in India time) ----

export const isIsoDate = (s: any): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + "T00:00:00Z"));

/** Today's date in India (Asia/Kolkata), as YYYY-MM-DD. */
export const todayIST = (): string => {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  return parts; // en-CA formats as YYYY-MM-DD
};

const toUTC = (iso: string) => Date.parse(iso + "T00:00:00Z");
export const addDaysISO = (iso: string, n: number) => new Date(toUTC(iso) + n * 86400000).toISOString().slice(0, 10);
export const nightsBetween = (from: string, to: string) => Math.round((toUTC(to) - toUTC(from)) / 86400000);

/** Every night from check-in up to (not including) check-out. */
export const eachNight = (from: string, to: string): string[] => {
  const n = nightsBetween(from, to);
  const out: string[] = [];
  for (let i = 0; i < n; i++) out.push(addDaysISO(from, i));
  return out;
};

/** Nights of [aFrom, aTo) that fall inside [bFrom, bTo). */
export const overlapNights = (aFrom: string, aTo: string, bFrom: string, bTo: string) => {
  const s = aFrom > bFrom ? aFrom : bFrom;
  const e = aTo < bTo ? aTo : bTo;
  return e > s ? nightsBetween(s, e) : 0;
};

export const monthRange = (year: number, month1to12: number) => {
  const from = `${year}-${String(month1to12).padStart(2, "0")}-01`;
  const next = month1to12 === 12 ? `${year + 1}-01-01` : `${year}-${String(month1to12 + 1).padStart(2, "0")}-01`;
  return { from, to: next }; // `to` is exclusive
};
