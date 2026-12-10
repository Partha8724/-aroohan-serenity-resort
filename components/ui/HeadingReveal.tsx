import { useEffect } from "react";

// Section headings rise gently into place, once, as they scroll into view.
export const HeadingReveal = ({ selector = ".site-main section h2" }: { selector?: string }) => {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>(selector)).filter((el) => !el.closest("#home"));
    els.forEach((el) => el.classList.add("hr-ready"));
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            (e.target as HTMLElement).classList.add("hr-in");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -12% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [selector]);
  return null;
};
