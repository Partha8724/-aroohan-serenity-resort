// Who may open the admin panel. Only these Google accounts can sign in.
// To change it later, set ADMIN_EMAILS in Vercel (comma-separated). No passwords live in the code.
export const ADMIN_EMAILS: string[] = (process.env.ADMIN_EMAILS || "aroohanserenity@gmail.com")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export const isAdminEmail = (email?: string | null): boolean =>
  !!email && ADMIN_EMAILS.includes(email.trim().toLowerCase());
