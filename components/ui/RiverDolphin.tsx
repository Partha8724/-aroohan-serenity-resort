import { useEffect, useRef, useState } from "react";

// Now and then, a faint gold Gangetic dolphin arcs out of the river line, while the section is on screen.
export const RiverDolphin = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [jump, setJump] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = false;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      const was = visible;
      visible = e.isIntersecting;
      if (visible && !was) setJump((j) => j + 1); // first jump soon after it comes into view
    }, { threshold: 0.3 });
    io.observe(el);
    const t = setInterval(() => visible && setJump((j) => j + 1), 11000);
    return () => {
      io.disconnect();
      clearInterval(t);
    };
  }, []);
  return (
    <div ref={ref} className="river" aria-hidden="true">
      <div className="water" />
      {jump > 0 && (
        <svg key={jump} className="dolphin" viewBox="0 0 120 46" width="120" height="46">
          {/* body, beak, dorsal fin and tail of a river dolphin, drawn in one gold line */}
          <path
            d="M6 30 C 22 14, 52 6, 78 12 C 88 14, 96 18, 104 18 L 116 17 L 105 21 C 98 23, 92 25, 86 26 L 90 33 L 80 28 C 64 32, 44 33, 28 35 L 18 42 L 20 34 C 14 33, 9 32, 6 30 Z M 58 10 L 62 2 L 68 11"
            fill="rgba(184,155,114,0.16)"
            stroke="#b89b72"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>
      )}
      <style jsx>{`
        .river {
          position: relative;
          height: 70px;
          margin: 2.5rem 0 0;
          overflow: hidden;
          pointer-events: none;
        }
        .water {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 18px;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(184, 155, 114, 0.45) 20%, rgba(184, 155, 114, 0.45) 80%, transparent);
        }
        .water::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          top: 6px;
          height: 1px;
          background: linear-gradient(90deg, transparent 10%, rgba(184, 155, 114, 0.18) 35%, transparent 60%, rgba(184, 155, 114, 0.18) 80%, transparent);
        }
        .dolphin {
          position: absolute;
          bottom: 8px;
          left: 10%;
          opacity: 0;
          animation: leap 3.6s cubic-bezier(0.45, 0, 0.55, 1) forwards;
          transform-origin: 50% 100%;
        }
        @keyframes leap {
          0% { transform: translate(0, 40px) rotate(-28deg); opacity: 0; }
          15% { opacity: 0.85; }
          50% { transform: translate(min(32vw, 420px), -4px) rotate(0deg); opacity: 0.9; }
          85% { opacity: 0.6; }
          100% { transform: translate(min(64vw, 840px), 44px) rotate(30deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
};
