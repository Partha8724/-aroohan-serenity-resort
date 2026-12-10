// Builds the Excel report (.xlsx) from a Report: Summary, Bookings, By Room, By Month, By Source, Enquiries.
import ExcelJS from "exceljs";
import type { Report } from "./report";
import { describeRange, toIST } from "./report";
import { nightsBetween } from "./units";

const GOLD = "FFB89B72";
const DARK = "FF1A1A1A";
const INR = '"₹"#,##0';

const statusLabel: Record<string, string> = {
  HOLD: "Waiting for confirmation",
  CONFIRMED: "Confirmed",
  BLOCKED: "Blocked",
  CANCELLED: "Cancelled",
  EXPIRED: "Hold expired",
  NEW: "New",
  REPLIED: "Replied",
  BOOKED: "Booked",
  LOST: "Not interested",
};

function header(ws: ExcelJS.Worksheet, cols: { header: string; key: string; width: number; fmt?: string }[]) {
  ws.columns = cols.map((c) => ({ header: c.header, key: c.key, width: c.width, style: c.fmt ? { numFmt: c.fmt } : {} }));
  const row = ws.getRow(1);
  row.font = { bold: true, color: { argb: DARK } };
  row.fill = { type: "pattern", pattern: "solid", fgColor: { argb: GOLD } };
  row.alignment = { vertical: "middle" };
  row.height = 22;
  ws.views = [{ state: "frozen", ySplit: 1 }];
}

export async function reportToXlsx(r: Report, title = "Aroohan Serenity Resort"): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Aroohan Serenity Resort";
  wb.created = new Date();
  const range = describeRange(r.from, r.to);

  // Summary
  const s = wb.addWorksheet("Summary");
  s.columns = [{ width: 34 }, { width: 22 }];
  s.addRow([title]).font = { bold: true, size: 16 };
  s.addRow([`Report for ${range}`]).font = { size: 12, color: { argb: "FF555555" } };
  s.addRow([`Created ${new Date(r.generatedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} (India time)`]).font = { size: 9, color: { argb: "FF888888" } };
  s.addRow([]);
  const t = r.totals;
  const lines: [string, number | string, string?][] = [
    ["Revenue (confirmed, incl. GST)", t.revenue, INR],
    ["Room-nights sold", t.roomNights],
    ["Occupancy", t.occupancyPct / 100, "0.0%"],
    ["Average rate per night", t.adr, INR],
    ["Arrivals (confirmed bookings)", t.arrivals],
    ["Guests arriving", t.guests],
    ["Average stay (nights)", t.avgStayNights],
    ["Waiting for confirmation (holds)", t.pendingHolds],
    ["Value waiting for confirmation", t.pendingValue, INR],
    ["Cancellations", t.cancellations],
    ["Holds that expired", t.expiredHolds],
    ["Nights blocked (repairs, private use)", t.blockedNights],
    ["Enquiries", r.enquiries.total],
    ["Enquiries that became bookings", r.enquiries.booked],
    ["Enquiry conversion", r.enquiries.conversionPct / 100, "0.0%"],
  ];
  lines.forEach(([k, v, fmt]) => {
    const row = s.addRow([k, v]);
    row.getCell(1).font = { color: { argb: "FF333333" } };
    row.getCell(2).font = { bold: true };
    if (fmt) row.getCell(2).numFmt = fmt;
    row.getCell(2).alignment = { horizontal: "right" };
  });

  // Bookings
  const b = wb.addWorksheet("Bookings");
  header(b, [
    { header: "Reference", key: "ref", width: 14 },
    { header: "Status", key: "status", width: 22 },
    { header: "Room", key: "unit", width: 18 },
    { header: "Room type", key: "type", width: 24 },
    { header: "Check-in", key: "ci", width: 12 },
    { header: "Check-out", key: "co", width: 12 },
    { header: "Nights", key: "n", width: 8 },
    { header: "Guest", key: "guest", width: 22 },
    { header: "Mobile", key: "phone", width: 16 },
    { header: "Email", key: "email", width: 26 },
    { header: "Guests", key: "guests", width: 8 },
    { header: "Total (₹)", key: "total", width: 13, fmt: INR },
    { header: "Source", key: "source", width: 13 },
    { header: "Booked on", key: "created", width: 12 },
    { header: "Notes", key: "notes", width: 40 },
  ]);
  r.stays.forEach((x) =>
    b.addRow({
      ref: x.ref,
      status: statusLabel[x.status] || x.status,
      unit: x.unitName,
      type: x.roomType,
      ci: x.checkIn,
      co: x.checkOut,
      n: nightsBetween(x.checkIn, x.checkOut),
      guest: x.guestName || (x.status === "BLOCKED" ? "(blocked)" : ""),
      phone: x.guestPhone || "",
      email: x.guestEmail || "",
      guests: x.guests || "",
      total: x.total || 0,
      source: x.source,
      created: toIST(x.createdAt),
      notes: x.notes || "",
    })
  );
  b.autoFilter = { from: "A1", to: "O1" };

  // By room
  const u = wb.addWorksheet("By Room");
  header(u, [
    { header: "Room", key: "label", width: 20 },
    { header: "Room type", key: "type", width: 24 },
    { header: "Arrivals", key: "arr", width: 10 },
    { header: "Nights sold", key: "rn", width: 12 },
    { header: "Nights available", key: "av", width: 16 },
    { header: "Occupancy", key: "occ", width: 11, fmt: "0.0%" },
    { header: "Revenue (₹)", key: "rev", width: 14, fmt: INR },
  ]);
  r.byUnit.forEach((x) => u.addRow({ label: x.label, type: x.roomType, arr: x.arrivals, rn: x.roomNights, av: x.availableNights, occ: x.occupancyPct / 100, rev: x.revenue }));
  u.addRow({});
  r.byRoomType.forEach((x) => {
    const row = u.addRow({ label: x.label, type: "All units", arr: x.arrivals, rn: x.roomNights, av: x.availableNights, occ: x.occupancyPct / 100, rev: x.revenue });
    row.font = { bold: true };
  });

  // By month
  if (r.byMonth.length > 1) {
    const m = wb.addWorksheet("By Month");
    header(m, [
      { header: "Month", key: "label", width: 14 },
      { header: "Arrivals", key: "arr", width: 10 },
      { header: "Nights sold", key: "rn", width: 12 },
      { header: "Occupancy", key: "occ", width: 11, fmt: "0.0%" },
      { header: "Revenue (₹)", key: "rev", width: 14, fmt: INR },
      { header: "Enquiries", key: "enq", width: 11 },
    ]);
    r.byMonth.forEach((x) => m.addRow({ label: x.label, arr: x.arrivals, rn: x.roomNights, occ: x.occupancyPct / 100, rev: x.revenue, enq: x.enquiries }));
  }

  // By source
  const src = wb.addWorksheet("By Source");
  header(src, [
    { header: "Source", key: "label", width: 16 },
    { header: "Arrivals", key: "arr", width: 10 },
    { header: "Nights sold", key: "rn", width: 12 },
    { header: "Share of nights", key: "share", width: 15, fmt: "0.0%" },
    { header: "Revenue (₹)", key: "rev", width: 14, fmt: INR },
  ]);
  r.bySource.forEach((x) => src.addRow({ label: x.label, arr: x.arrivals, rn: x.roomNights, share: x.occupancyPct / 100, rev: x.revenue }));

  // Enquiries
  const e = wb.addWorksheet("Enquiries");
  header(e, [
    { header: "Reference", key: "ref", width: 14 },
    { header: "Received", key: "at", width: 18 },
    { header: "Type", key: "kind", width: 11 },
    { header: "Status", key: "status", width: 15 },
    { header: "Name", key: "name", width: 20 },
    { header: "Mobile", key: "phone", width: 16 },
    { header: "Email", key: "email", width: 24 },
    { header: "About", key: "subject", width: 30 },
    { header: "Event date", key: "ed", width: 12 },
    { header: "Guests", key: "guests", width: 8 },
    { header: "Details", key: "details", width: 50 },
    { header: "Your note", key: "note", width: 30 },
    { header: "Booking ref", key: "stay", width: 14 },
  ]);
  r.enquiryList.forEach((x) =>
    e.addRow({
      ref: x.ref,
      at: new Date(x.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }),
      kind: x.kind,
      status: statusLabel[x.status] || x.status,
      name: x.name || "",
      phone: x.phone || "",
      email: x.email || "",
      subject: x.subject || "",
      ed: x.eventDate || "",
      guests: x.guests || "",
      details: x.details || "",
      note: x.note || "",
      stay: x.stayRef || "",
    })
  );
  e.autoFilter = { from: "A1", to: "M1" };

  const buf = await wb.xlsx.writeBuffer();
  return Buffer.from(buf as ArrayBuffer);
}
