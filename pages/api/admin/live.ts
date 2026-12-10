import type { NextApiRequest, NextApiResponse } from "next";
import { requireAdmin } from "../../../lib/adminAuth";
import { getStore } from "../../../lib/booking/store";

// Admin: quick check for anything new since a time, used to refresh the panel live.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!(await requireAdmin(req, res))) return;
  res.setHeader("Cache-Control", "no-store");
  const since = typeof req.query.since === "string" && !isNaN(Date.parse(req.query.since)) ? req.query.since : new Date(0).toISOString();
  try {
    const store = getStore();
    const [changes, holds, enquiries] = await Promise.all([
      store.changesSince(since),
      store.listStays({ statuses: ["HOLD"] }),
      store.listEnquiries({}),
    ]);
    return res.status(200).json({
      success: true,
      mode: store.mode,
      changes,
      pendingHolds: holds.length,
      newEnquiries: enquiries.filter((e) => e.status === "NEW").length,
      serverTime: new Date().toISOString(),
    });
  } catch (e) {
    console.error("live", e);
    return res.status(200).json({ success: false, mode: "error" });
  }
}
