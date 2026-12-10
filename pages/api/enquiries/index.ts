import type { NextApiRequest, NextApiResponse } from "next";
import { getStore, EnquiryKind, StoreUnavailableError } from "../../../lib/booking/store";
import { tooMany, clean, cleanText, cleanPhone, cleanEmail } from "../../../lib/booking/guard";
import { isIsoDate } from "../../../lib/booking/units";

const KINDS: EnquiryKind[] = ["room", "event", "restaurant", "general", "call"];

// Records an enquiry made on the website (event form, WhatsApp and call buttons) so it appears in the admin panel.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (tooMany(req, "enquiry", 30, 60 * 60 * 1000)) return res.status(429).json({ error: "Too many requests." });
  let b: any = req.body || {};
  if (typeof b === "string") {
    try {
      b = JSON.parse(b); // sent with navigator.sendBeacon
    } catch {
      b = {};
    }
  }
  if (b.website) return res.status(400).json({ error: "Request rejected." });
  const kind: EnquiryKind = KINDS.includes(b.kind) ? b.kind : "general";
  try {
    const e = await getStore().createEnquiry({
      kind,
      name: clean(b.name, 80),
      phone: cleanPhone(b.phone),
      email: cleanEmail(b.email),
      subject: clean(b.subject, 160),
      details: cleanText(b.details, 2000),
      eventDate: isIsoDate(b.eventDate) ? b.eventDate : null,
      guests: Number(b.guests) > 0 ? Math.min(5000, Math.round(Number(b.guests))) : null,
      stayRef: null,
      page: clean(b.page, 60),
    });
    return res.status(200).json({ success: true, ref: e.ref });
  } catch (e) {
    if (e instanceof StoreUnavailableError) return res.status(200).json({ success: false, offline: true });
    console.error("enquiry", e);
    return res.status(500).json({ error: "Could not save the enquiry." });
  }
}
