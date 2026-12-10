import type { NextApiRequest, NextApiResponse } from "next";
import { getChannels, syncChannels } from "../../../lib/enterprise";
import { requireAdmin } from "../../../lib/adminAuth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    
    // Auth validation checks
    if (!(await requireAdmin(req, res))) return;

    if (req.method === "GET") {
      const channels = getChannels();
      return res.status(200).json({ success: true, channels });
    }

    if (req.method === "POST") {
      syncChannels();
      return res.status(200).json({ success: true, message: "Inventory & Rates synchronized successfully across OTA platforms." });
    }

    return res.status(405).json({ error: "Method not allowed." });
  } catch (error) {
    console.error("Channel Manager API error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
