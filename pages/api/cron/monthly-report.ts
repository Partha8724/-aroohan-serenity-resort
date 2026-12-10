import type { NextApiRequest, NextApiResponse } from "next";
import { getStore } from "../../../lib/booking/store";
import { buildReport, describeRange } from "../../../lib/booking/report";
import { reportToXlsx } from "../../../lib/booking/excel";
import { sendReportEmail } from "../../../lib/booking/email";
import { monthRange, todayIST } from "../../../lib/booking/units";
import { getAdminSession } from "../../../lib/adminAuth";

const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

// Runs on the 1st of every month (see vercel.json): emails last month's report and the year so far as Excel files.
// Vercel calls it with "Authorization: Bearer CRON_SECRET". The signed-in admin can also trigger it from the panel.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const secret = process.env.CRON_SECRET;
  const fromCron = !!secret && req.headers.authorization === `Bearer ${secret}`;
  if (!fromCron && !(await getAdminSession(req, res))) return res.status(401).json({ error: "Unauthorized" });

  try {
    const today = todayIST();
    const [y, m] = today.split("-").map(Number);
    const prevY = m === 1 ? y - 1 : y;
    const prevM = m === 1 ? 12 : m - 1;
    const month = monthRange(prevY, prevM);
    const ytd = { from: `${prevY}-01-01`, to: month.to };

    const store = getStore();
    const load = async (r: { from: string; to: string }) => {
      const [stays, enquiries] = await Promise.all([store.listStays(r), store.listEnquiries(r)]);
      return buildReport(stays, enquiries, r.from, r.to);
    };
    const [monthly, yearly] = await Promise.all([load(month), load(ytd)]);
    const monthName = new Date(month.from + "T00:00:00Z").toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
    const files = [
      { filename: `Aroohan-${monthName.replace(" ", "-")}.xlsx`, content: await reportToXlsx(monthly) },
      { filename: `Aroohan-${prevY}-year-to-date.xlsx`, content: await reportToXlsx(yearly) },
    ];
    const t = monthly.totals;
    const html = `
      <div style="font-family:Arial,sans-serif;color:#222;max-width:560px">
        <h2 style="font-weight:normal;margin:0 0 4px">Aroohan Serenity Resort</h2>
        <p style="color:#777;margin:0 0 18px">Monthly report for ${monthName}</p>
        <table cellpadding="6" style="border-collapse:collapse;font-size:14px">
          <tr><td>Revenue (confirmed, incl. GST)</td><td align="right"><b>${inr(t.revenue)}</b></td></tr>
          <tr><td>Room-nights sold</td><td align="right"><b>${t.roomNights}</b></td></tr>
          <tr><td>Occupancy</td><td align="right"><b>${t.occupancyPct}%</b></td></tr>
          <tr><td>Arrivals</td><td align="right"><b>${t.arrivals}</b></td></tr>
          <tr><td>Cancellations</td><td align="right"><b>${t.cancellations}</b></td></tr>
          <tr><td>Enquiries</td><td align="right"><b>${monthly.enquiries.total}</b> (${monthly.enquiries.booked} booked)</td></tr>
        </table>
        <p style="margin-top:18px">Attached: the full ${monthName} report and the year so far (${describeRange(ytd.from, ytd.to)}), as Excel files.</p>
        <p style="color:#999;font-size:12px">Sent automatically by your website on the 1st of each month.</p>
      </div>`;
    const result = await sendReportEmail({ subject: `Aroohan report: ${monthName}`, html, attachments: files });
    return res.status(200).json({ success: result.sent, ...result, month: monthName });
  } catch (e) {
    console.error("monthly report", e);
    return res.status(500).json({ error: "Could not build or send the report." });
  }
}
