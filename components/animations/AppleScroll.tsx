import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Apple-style scroll choreography, added on top of the existing page without changing its structure.
 *  - Hero: video slowly zooms and dims, hero text lifts away as you scroll
 *  - .apple-words: headings reveal word by word (rise + un-blur)
 *  - .apple-highlight: a statement whose words light up as you scroll through it
 *  - .apple-card: blocks rise and scale into place, tied to the scroll
 *  - .apple-section: sections settle from a slightly scaled, rounded "card" into full width
 * Everything is skipped when the visitor prefers reduced motion.
 */
export const AppleScroll = () => {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Split headings / statements into word spans once
    const split = (el: Element, cls: string) => {
      if ((el as HTMLElement).dataset.split) return;
      const nodes = Array.from(el.childNodes);
      el.innerHTML = "";
      nodes.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          (node.textContent || "").split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              el.appendChild(document.createTextNode(part));
            } else {
              const outer = document.createElement("span");
              outer.className = `${cls}-outer`;
              const inner = document.createElement("span");
              inner.className = cls;
              inner.textContent = part;
              outer.appendChild(inner);
              el.appendChild(outer);
            }
          });
        } else {
          const outer = document.createElement("span");
          outer.className = `${cls}-outer`;
          const inner = document.createElement("span");
          inner.className = cls;
          inner.appendChild(node);
          outer.appendChild(inner);
          el.appendChild(outer);
        }
      });
      (el as HTMLElement).dataset.split = "1";
    };

    const ctx = gsap.context(() => {
      // 1. Hero
      const hero = document.getElementById("home");
      if (hero) {
        const video = hero.querySelector("video");
        const content = hero.querySelector(".hero-content");
        const tl = gsap.timeline({
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 },
        });
        if (video) tl.to(video, { scale: 1.18, filter: "brightness(0.55)", ease: "none" }, 0);
        if (content) tl.to(content, { y: -140, opacity: 0, scale: 0.94, ease: "none" }, 0);
      }

      // 2. Word-by-word headings
      document.querySelectorAll(".apple-words").forEach((el) => {
        split(el, "aw");
        gsap.fromTo(
          el.querySelectorAll(".aw"),
          { yPercent: 110, opacity: 0, filter: "blur(8px)" },
          {
            yPercent: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1.1,
            stagger: 0.07,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "play none none reverse" },
          }
        );
      });

      // 3. Statements that light up as you scroll
      document.querySelectorAll(".apple-highlight").forEach((el) => {
        split(el, "ah");
        gsap.fromTo(
          el.querySelectorAll(".ah"),
          { opacity: 0.16 },
          {
            opacity: 1,
            stagger: 0.12,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 45%", scrub: true },
          }
        );
      });

      // 4. Blocks rising into place
      gsap.utils.toArray<HTMLElement>(".apple-card").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 110, scale: 0.94, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 98%", end: "top 62%", scrub: 0.8 } }
        );
      });

      // 5. Sections settling into full width
      gsap.utils.toArray<HTMLElement>(".apple-section").forEach((el) => {
        gsap.fromTo(
          el,
          { scale: 0.94, borderRadius: "48px" },
          { scale: 1, borderRadius: "0px", ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 25%", scrub: true } }
        );
      });
    });

    // Recalculate positions once fonts, images and the intro screen have settled
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    const t1 = setTimeout(refresh, 1500);
    const t2 = setTimeout(refresh, 6000);

    return () => {
      ctx.revert();
      window.removeEventListener("load", refresh);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <style jsx global>{`
      .aw-outer,
      .ah-outer {
        display: inline-block;
        overflow: hidden;
        vertical-align: top;
        padding-bottom: 0.08em;
      }
      .ah-outer {
        overflow: visible;
      }
      .aw,
      .ah {
        display: inline-block;
        will-change: transform, opacity;
      }
      .apple-section {
        transform-origin: 50% 0%;
        will-change: transform;
      }
    `}</style>
  );
};
