import type { NextApiRequest } from "next";

// Best-effort spam guard for public forms: at most `limit` requests per address per window.
const hits = new Map<string, number[]>();
export function tooMany(req: NextApiRequest, bucket: string, limit: number, windowMs: number): boolean {
  const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "?").split(",")[0].trim();
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return list.length > limit;
}

export const clean = (v: any, max = 200): string | null => {
  if (v === undefined || v === null) return null;
  const s = String(v).replace(/[\u0000-\u001f\u007f]/g, " ").trim();
  return s ? s.slice(0, max) : null;
};
export const cleanText = (v: any, max = 2000): string | null => {
  if (v === undefined || v === null) return null;
  const s = String(v).replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").trim();
  return s ? s.slice(0, max) : null;
};
export const cleanPhone = (v: any): string | null => {
  const s = clean(v, 30);
  if (!s) return null;
  const digits = s.replace(/[^\d+]/g, "");
  const n = digits.replace(/\D/g, "").length;
  return n >= 10 && n <= 15 ? digits : null;
};
export const cleanEmail = (v: any): string | null => {
  const s = clean(v, 120);
  return s && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? s.toLowerCase() : null;
};
export const holdHours = () => {
  const h = Number(process.env.HOLD_HOURS || 3);
  return Number.isFinite(h) && h > 0 && h <= 72 ? h : 3;
};
