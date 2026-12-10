import { useEffect } from "react";

// Records every WhatsApp / call button press on the website as an enquiry, so the admin panel
// can count them (by type) in the monthly report. The guest's chat itself stays in WhatsApp.
export const logEnquiry = (data: Record<string, any>) => {
  try {
    const body = JSON.stringify({ ...data, page: data.page || (typeof location !== "undefined" ? location.pathname : "") });
    if (navigator.sendBeacon && navigator.sendBeacon("/api/enquiries", new Blob([body], { type: "application/json" }))) return;
    fetch("/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
  } catch {}
};

const kindOf = (text: string) => {
  const t = text.toLowerCase();
  if (/wedding|party|event|birthday|anniversar|corporate|function/.test(t)) return "event";
  if (/table|arowana|restaurant|lunch|dinner|menu|per-plate/.test(t)) return "restaurant";
  if (/room|villa|stay|price|night/.test(t)) return "room";
  return "general";
};

export const EnquiryTracker = () => {
  useEffect(() => {
    const recent = new Map<string, number>();
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a") as HTMLAnchorElement | null;
      if (!a || !a.href) return;
      const href = a.href;
      let kind = "";
      let subject = "";
      if (href.startsWith("tel:")) {
        kind = "call";
        subject = "Phone call button";
      } else if (/wa\.me|api\.whatsapp\.com|whatsapp:\/\//.test(href)) {
        let text = "";
        try {
          text = new URL(href).searchParams.get("text") || "";
        } catch {}
        if (/I would like to book\./.test(text)) return; // booking form: already saved with full details
        kind = kindOf(text);
        subject = (text.split("\n")[0] || "WhatsApp chat").slice(0, 150);
      } else return;
      const key = kind + subject;
      if (Date.now() - (recent.get(key) || 0) < 30000) return; // one record per button per 30 s
      recent.set(key, Date.now());
      logEnquiry({ kind, subject, details: `Opened from: ${(a.textContent || "").trim().slice(0, 80) || "button"}` });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
};
