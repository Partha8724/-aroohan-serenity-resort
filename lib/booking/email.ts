// Sends the monthly report by email with the Excel files attached, using Resend (resend.com).
// Needs RESEND_API_KEY in Vercel. Reports go to REPORT_EMAIL (default aroohanserenity@gmail.com).
// Without your own domain set up in Resend, sign up to Resend with the same address you send to.
export async function sendReportEmail(opts: { subject: string; html: string; attachments: { filename: string; content: Buffer }[] }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { sent: false, reason: "RESEND_API_KEY is not set in Vercel." };
  const to = (process.env.REPORT_EMAIL || "aroohanserenity@gmail.com").split(",").map((s) => s.trim()).filter(Boolean);
  const from = process.env.REPORT_FROM || "Aroohan Reports <onboarding@resend.dev>";
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to,
      subject: opts.subject,
      html: opts.html,
      attachments: opts.attachments.map((a) => ({ filename: a.filename, content: a.content.toString("base64") })),
    }),
  });
  if (!r.ok) return { sent: false, reason: `Resend replied ${r.status}: ${(await r.text()).slice(0, 300)}` };
  return { sent: true, reason: "" };
}
