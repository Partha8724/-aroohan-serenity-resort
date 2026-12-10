import type { NextApiRequest, NextApiResponse } from "next";
import { requireAdmin } from "../../../lib/adminAuth";
import { getStore, EnquiryStatus } from "../../../lib/booking/store";
import { isIsoDate } from "../../../lib/booking/units";
import { cleanText, clean } from "../../../lib/booking/guard";

const STATUSES: EnquiryStatus[] = ["NEW", "REPLIED", "BOOKED", "LOST"];

// Admin: list enquiries and update their status / note.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!(await requireAdmin(req, res))) return;
  const store = getStore();
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "GET") {
      const from = isIsoDate(req.query.from) ? (req.query.from as string) : undefined;
      const to = isIsoDate(req.query.to) ? (req.query.to as string) : undefined;
      const enquiries = await store.listEnquiries({ from, to });
      return res.status(200).json({ success: true, mode: store.mode, enquiries });
    }
    if (req.method === "PATCH") {
      const { ref, status, note, stayRef } = req.body || {};
      if (!ref) return res.status(400).json({ error: "Missing enquiry reference." });
      if (status && !STATUSES.includes(status)) return res.status(400).json({ error: "Unknown status." });
      const e = await store.updateEnquiry(String(ref), {
        status: status || undefined,
        note: note !== undefined ? cleanText(note, 1000) : undefined,
        stayRef: stayRef !== undefined ? clean(stayRef, 30) : undefined,
      });
      if (!e) return res.status(404).json({ error: "Enquiry not found." });
      return res.status(200).json({ success: true, enquiry: e });
    }
    return res.status(405).json({ error: "Method not allowed" });
  } catch (e) {
    console.error("admin enquiries", e);
    return res.status(500).json({ error: "Something went wrong." });
  }
}
