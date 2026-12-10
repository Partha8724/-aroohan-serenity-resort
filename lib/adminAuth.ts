import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "./authOptions";
import { isAdminEmail } from "./adminEmails";

// Returns the signed-in admin's session, or null for everyone else.
export async function getAdminSession(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getServerSession(req, res, authOptions);
    return session && isAdminEmail(session.user?.email) ? session : null;
  } catch {
    return null;
  }
}

// Use at the top of any admin-only API: `if (!(await requireAdmin(req, res))) return;`
export async function requireAdmin(req: NextApiRequest, res: NextApiResponse): Promise<boolean> {
  const session = await getAdminSession(req, res);
  if (!session) {
    res.status(401).json({ error: "Admin sign-in required." });
    return false;
  }
  return true;
}
