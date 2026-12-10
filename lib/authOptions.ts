import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { isAdminEmail } from "./adminEmails";

// Admin sign-in: Google accounts only, and only the address(es) in ADMIN_EMAILS.
// Secrets come from Vercel's private settings (Environment Variables), never from the code:
//   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, NEXTAUTH_SECRET, NEXTAUTH_URL
export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      authorization: { params: { prompt: "select_account" } },
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  // Signed-in admins are logged out automatically after 12 hours
  session: { strategy: "jwt", maxAge: 12 * 60 * 60 },
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider !== "google") return false;
      const p = profile as { email?: string; email_verified?: boolean } | undefined;
      // Google must have verified the address, and it must be on the admin list
      return p?.email_verified === true && isAdminEmail(p?.email);
    },
  },
  pages: { signIn: "/admin", error: "/admin" },
};
