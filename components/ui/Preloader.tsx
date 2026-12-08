import { useEffect, useState } from "react";

// A short, quiet curtain while the page settles: the gold logo fades in, then the
// curtain lifts by itself. No counter and no button, so guests see the resort straight away.
export const Preloader = () => {
  const [phase, setPhase] = useState<"show" | "lift" | "done">("show");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setPhase("done");
      return;
    }
    let lifted = false;
    const lift = () => {
      if (lifted) return;
      lifted = true;
      setPhase("lift");
      setTimeout(() => setPhase("done"), 1000);
    };
    // Lift once the page has loaded (but show the logo for at least 0.9 s), and never wait more than 2.2 s
    const start = Date.now();
    const onLoad = () => setTimeout(lift, Math.max(0, 900 - (Date.now() - start)));
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    const cap = setTimeout(lift, 2200);
    return () => {
      clearTimeout(cap);
      window.removeEventListener("load", onLoad);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div className={`curtain ${phase === "lift" ? "lift" : ""}`} aria-hidden="true">
      <img src="/img/logo-gold.png" alt="" className="curtain-logo" />
      <span className="curtain-line" />
      <style jsx>{`
        .curtain {
          position: fixed;
          inset: 0;
          z-index: 10000;
          background: #0b0b0b;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1.6rem;
          transition: transform 1s cubic-bezier(0.76, 0, 0.24, 1), opacity 1s ease;
        }
        .curtain.lift {
          transform: translateY(-100%);
          opacity: 0.6;
        }
        .curtain-logo {
          width: min(220px, 52vw);
          height: auto;
          opacity: 0;
          animation: curtainLogo 0.9s ease forwards;
        }
        .curtain-line {
          width: 90px;
          height: 1px;
          background: linear-gradient(90deg, transparent, #b89b72, transparent);
          transform: scaleX(0);
          animation: curtainLine 1.1s 0.25s cubic-bezier(0.65, 0, 0.35, 1) forwards;
        }
        .curtain.lift .curtain-logo,
        .curtain.lift .curtain-line {
          opacity: 0;
          transition: opacity 0.4s ease;
        }
        @keyframes curtainLogo {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: none; }
        }
        @keyframes curtainLine {
          to { transform: scaleX(1); }
        }
      `}</style>
    </div>
  );
};
