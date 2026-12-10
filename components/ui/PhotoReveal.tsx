import { useEffect } from "react";

// Large photos open like a curtain, top to bottom, the first time they scroll into view.
//
// How it stays safe: the photo's FRAME (its parent) is watched, never the photo itself, and a photo is
// only hidden when its frame is still below the screen but close. By then the browser has already
// started loading it, so lazy-loaded photos always load. Photos already on screen are never hidden.
// Only clip-path is animated, so existing zoom / parallax effects keep working.
export const PhotoReveal = ({ selector = ".site-main section img, .site-main .exp-tile img" }: { selector?: string }) => {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

    const frames = new Map<Element, HTMLImageElement>();
    document.querySelectorAll<HTMLImageElement>(selector).forEach((img) => {
      if (img.closest("#home") || img.closest("[role=dialog]") || /logo/.test(img.src)) return;
      const frame = img.parentElement;
      if (!frame) return;
      const r = frame.getBoundingClientRect();
      if (r.width < 220 || r.height < 160) return; // big photos only
      if (r.top < window.innerHeight) return; // already on (or above) the screen: leave it alone
      frames.set(frame, img);
    });

    // Step 2: once the frame is properly on screen, open the curtain
    const show = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          frames.get(e.target)?.classList.add("pr-in");
          show.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -10% 0px" }
    );

    // Step 1: when the frame is within ~300px below the screen, close the curtain (unseen)
    const prep = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const img = frames.get(e.target);
          prep.unobserve(e.target);
          if (!img) return;
          if (e.boundingClientRect.top > window.innerHeight * 0.95) {
            img.classList.add("pr-ready");
            requestAnimationFrame(() => show.observe(e.target));
          }
        }),
      { rootMargin: "0px 0px 300px 0px" }
    );
    frames.forEach((_, frame) => prep.observe(frame));

    return () => {
      prep.disconnect();
      show.disconnect();
    };
  }, [selector]);
  return null;
};
