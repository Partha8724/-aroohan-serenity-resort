import crypto from "crypto";

// Secret for signing guest-account tokens. It lives in Vercel's private settings
// (JWT_SECRET, or NEXTAUTH_SECRET if that is the only one set), never in the code.
const JWT_SECRET =
  process.env.JWT_SECRET ||
  process.env.NEXTAUTH_SECRET ||
  (process.env.NODE_ENV === "production" ? "" : "local-development-only-secret");

function secret(): string {
  if (!JWT_SECRET) throw new Error("JWT_SECRET is not set in the server environment.");
  return JWT_SECRET;
}

// Native SHA-256 HMAC Hashing
export function hashPassword(password: string): string {
  return crypto.createHmac("sha256", secret()).update(password).digest("hex");
}

// Generate base64 URL-safe JWT Token
export function generateToken(payload: any): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const exp = Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60; // 7 days expiration
  const data = Buffer.from(JSON.stringify({ ...payload, exp })).toString("base64url");
  const signature = crypto.createHmac("sha256", secret()).update(`${header}.${data}`).digest("base64url");
  return `${header}.${data}.${signature}`;
}

// Verify base64 URL-safe JWT Token
export function verifyToken(token: string): any | null {
  try {
    if (!token) return null;
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [header, data, signature] = parts;
    const computedSignature = crypto.createHmac("sha256", secret()).update(`${header}.${data}`).digest("base64url");
    if (computedSignature !== signature) return null;
    const payload = JSON.parse(Buffer.from(data, "base64url").toString("utf-8"));
    
    // Check expiration
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch (e) {
    return null;
  }
}
