// Turns saved stays and enquiries into a report for any date range (a month, a year, or custom dates).
// Revenue is counted per night stayed: a stay from 30 Jan to 2 Feb counts 2 nights in January
// and 1 night in February. Only CONFIRMED stays count as sold; live HOLDs are shown as "pending".
import { UNITS, nightsBetween, overlapNights, addDaysISO, eachNight } from "./units";
import type { Stay, Enquiry } from "./store";

export interface ReportRow {
  key: string;
  label: string;
  roomType?: string;
  arrivals: number;
  roomNights: number;
  revenue: number;
  availableNights: number;
  occupancyPct: number;
}

export interface Report {
  from: string;
  to: string; // exclusive
  days: number;
  generatedAt: string;
  totals: {
    arrivals: number;
    guests: number;
    roomNights: number;
    revenue: number;
    adr: number; // average rate per sold night
    avgStayNights: number;
    occupancyPct: number;
    availableNights: number;
    blockedNights: number;
    pendingHolds: number;
    pendingValue: number;
    cancellations: number;
    expiredHolds: number;
  };
  byRoomType: ReportRow[];
  byUnit: ReportRow[];
  bySource: ReportRow[];
  byMonth: (ReportRow & { enquiries: number })[];
  enquiries: {
    total: number;
    byKind: Record<string, number>;
    byStatus: Record<string, number>;
    booked: number;
    conversionPct: number;
  };
  stays: Stay[];
  enquiryList: Enquiry[];
}

const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 1000) / 10 : 0);
const perNight = (s: Stay) => {
  const n = nightsBetween(s.checkIn, s.checkOut);
  if (s.total && n > 0) return s.total / n;
  return s.nightlyRate || 0;
};
const monthKey = (iso: string) => iso.slice(0, 7);
const monthLabel = (key: string) => new Date(key + "-01T00:00:00Z").toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "UTC" });

export function buildReport(stays: Stay[], enquiries: Enquiry[], from: string, to: string): Report {
  const days = Math.max(0, nightsBetween(from, to));
  const confirmed = stays.filter((s) => s.status === "CONFIRMED");
  const blocked = stays.filter((s) => s.status === "BLOCKED");
  const nowMs = Date.now();
  const liveHolds = stays.filter((s) => s.status === "HOLD" && s.holdUntil && Date.parse(s.holdUntil) > nowMs);
  const inRange = (s: Stay) => s.checkIn >= from && s.checkIn < to;

  const blockedNightsFor = (unitId: string | null, a = from, b = to) =>
    blocked.filter((s) => !unitId || s.unitId === unitId).reduce((n, s) => n + overlapNights(s.checkIn, s.checkOut, a, b), 0);

  const rowFor = (key: string, label: string, list: Stay[], unitCount: number, unitFilter: (s: Stay) => boolean, a = from, b = to, roomType?: string): ReportRow => {
    const span = Math.max(0, nightsBetween(a, b));
    const mine = list.filter(unitFilter);
    const roomNights = mine.reduce((n, s) => n + overlapNights(s.checkIn, s.checkOut, a, b), 0);
    const revenue = Math.round(mine.reduce((sum, s) => sum + perNight(s) * overlapNights(s.checkIn, s.checkOut, a, b), 0));
    const blockedN = blocked.filter(unitFilter).reduce((n, s) => n + overlapNights(s.checkIn, s.checkOut, a, b), 0);
    const availableNights = Math.max(0, unitCount * span - blockedN);
    const arrivals = mine.filter((s) => s.checkIn >= a && s.checkIn < b).length;
    return { key, label, roomType, arrivals, roomNights, revenue, availableNights, occupancyPct: pct(roomNights, availableNights) };
  };

  // Totals
  const all = rowFor("all", "All rooms", confirmed, UNITS.length, () => true);
  const arrivals = confirmed.filter(inRange);
  const totals = {
    arrivals: all.arrivals,
    guests: arrivals.reduce((n, s) => n + (s.guests || 0), 0),
    roomNights: all.roomNights,
    revenue: all.revenue,
    adr: all.roomNights ? Math.round(all.revenue / all.roomNights) : 0,
    avgStayNights: arrivals.length ? Math.round((arrivals.reduce((n, s) => n + nightsBetween(s.checkIn, s.checkOut), 0) / arrivals.length) * 10) / 10 : 0,
    occupancyPct: all.occupancyPct,
    availableNights: all.availableNights,
    blockedNights: blockedNightsFor(null),
    pendingHolds: liveHolds.filter((s) => overlapNights(s.checkIn, s.checkOut, from, to) > 0).length,
    pendingValue: Math.round(liveHolds.reduce((sum, s) => sum + perNight(s) * overlapNights(s.checkIn, s.checkOut, from, to), 0)),
    cancellations: stays.filter((s) => s.status === "CANCELLED" && inRange(s)).length,
    expiredHolds: stays.filter((s) => s.status === "EXPIRED" && inRange(s)).length,
  };

  // By room type and by unit
  const types = Array.from(new Set(UNITS.map((u) => u.roomType)));
  const byRoomType = types.map((t) => {
    const ids = UNITS.filter((u) => u.roomType === t).map((u) => u.id);
    return rowFor(t, t, confirmed, ids.length, (s) => ids.includes(s.unitId), from, to, t);
  });
  const byUnit = UNITS.map((u) => rowFor(u.id, u.name, confirmed, 1, (s) => s.unitId === u.id, from, to, u.roomType));

  // By source (no fixed capacity, so occupancy is the share of all sold nights)
  const sources = Array.from(new Set(confirmed.map((s) => s.source || "website")));
  const bySource = sources
    .map((src) => {
      const r = rowFor(src, src, confirmed, UNITS.length, (s) => (s.source || "website") === src);
      return { ...r, availableNights: 0, occupancyPct: pct(r.roomNights, all.roomNights) };
    })
    .sort((a, b) => b.revenue - a.revenue);

  // By month
  const months: string[] = [];
  if (days > 0) {
    let cursor = from.slice(0, 7) + "-01";
    while (cursor < to) {
      months.push(monthKey(cursor));
      const [y, m] = cursor.split("-").map(Number);
      cursor = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, "0")}-01`;
    }
  }
  const byMonth = months.map((key) => {
    const [y, m] = key.split("-").map(Number);
    const mStart = `${key}-01`;
    const mEnd = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, "0")}-01`;
    const a = mStart > from ? mStart : from;
    const b = mEnd < to ? mEnd : to;
    const r = rowFor(key, monthLabel(key), confirmed, UNITS.length, () => true, a, b);
    const enq = enquiries.filter((e) => monthKey(toIST(e.createdAt)) === key).length;
    return { ...r, enquiries: enq };
  });

  // Enquiries
  const byKind: Record<string, number> = {};
  const byStatus: Record<string, number> = {};
  enquiries.forEach((e) => {
    byKind[e.kind] = (byKind[e.kind] || 0) + 1;
    byStatus[e.status] = (byStatus[e.status] || 0) + 1;
  });
  const booked = byStatus.BOOKED || 0;

  return {
    from,
    to,
    days,
    generatedAt: new Date().toISOString(),
    totals,
    byRoomType,
    byUnit,
    bySource,
    byMonth,
    enquiries: { total: enquiries.length, byKind, byStatus, booked, conversionPct: pct(booked, enquiries.length) },
    stays: stays.filter((s) => overlapNights(s.checkIn, s.checkOut, from, to) > 0 || inRange(s)),
    enquiryList: enquiries,
  };
}

/** An ISO time as a YYYY-MM-DD date in India time. */
export const toIST = (isoTime: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(isoTime));

export const describeRange = (from: string, to: string) => {
  const last = addDaysISO(to, -1);
  const f = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  return from === last ? f(from) : `${f(from)} to ${f(last)}`;
};

// Re-export for callers that build calendars
export { eachNight };
