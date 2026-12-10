import type { NextApiRequest, NextApiResponse } from "next";
import { requireAdmin } from "../../../lib/adminAuth";
import { getStore } from "../../../lib/booking/store";
import { buildReport, describeRange } from "../../../lib/booking/report";
import { reportToXlsx } from "../../../lib/booking/excel";
import { isIsoDate, nightsBetween } from "../../../lib/booking/units";

// Admin: report for any dates. ?from=YYYY-MM-DD&to=YYYY-MM-DD (to is the day AFTER the last day).
// Add &format=xlsx to download it as Excel.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!(await requireAdmin(req, res))) return;
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  const { from, to, format } = req.query;
  if (!isIsoDate(from) || !isIsoDate(to) || to <= from) return res.status(400).json({ error: "Choose a valid date range." });
  if (nightsBetween(from, to) > 3 * 366) return res.status(400).json({ error: "Please choose up to 3 years at a time." });
  res.setHeader("Cache-Control", "no-store");
  try {
    const store = getStore();
    const [stays, enquiries] = await Promise.all([store.listStays({ from, to }), store.listEnquiries({ from, to })]);
    const report = buildReport(stays, enquiries, from, to);
    if (format === "xlsx") {
      const buf = await reportToXlsx(report);
      const name = `Aroohan-Report-${describeRange(from, to).replace(/[^A-Za-z0-9]+/g, "-")}.xlsx`;
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename="${name}"`);
      return res.status(200).send(buf);
    }
    return res.status(200).json({ success: true, mode: store.mode, report });
  } catch (e) {
    console.error("report", e);
    return res.status(500).json({ error: "Could not build the report." });
  }
}
