import { useEffect, useState } from "react";

// The site's mood follows the time of day at the resort (India time):
// dawn mist, bright day, golden hour, dusk, and a night sky with a few stars.
export type DayPart = "dawn" | "day" | "golden" | "dusk" | "night";

export const dayPartNow = (): DayPart => {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());
  const [h, m] = parts.split(":").map(Number);
  const t = h + m / 60;
  if (t >= 4.75 && t < 7.5) return "dawn";
  if (t >= 7.5 && t < 15.5) return "day";
  if (t >= 15.5 && t < 17.25) return "golden";
  if (t >= 17.25 && t < 19) return "dusk";
  return "night";
};

export const useDayPart = () => {
  const [part, setPart] = useState<DayPart>("day");
  useEffect(() => {
    const set = () => {
      const p = dayPartNow();
      setPart(p);
      document.documentElement.dataset.daypart = p;
    };
    set();
    const t = setInterval(set, 5 * 60 * 1000);
    return () => clearInterval(t);
  }, []);
  return part;
};

/** A tinted light layer over the hero video, matching the time of day. */
export const DayMood = () => {
  const part = useDayPart();
  return (
    <div className={`day-mood ${part}`} aria-hidden="true">
      {part === "night" && <div className="stars" />}
      <style jsx>{`
        .day-mood {
          position: absolute;
          inset: 0;
          z-index: 0;
          pointer-events: none;
          transition: background 2s ease, opacity 2s ease;
        }
        .dawn {
          background: radial-gradient(120% 70% at 50% 100%, rgba(255, 214, 196, 0.22), transparent 60%),
            linear-gradient(180deg, rgba(200, 214, 230, 0.18), transparent 55%);
          mix-blend-mode: soft-light;
        }
        .day {
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.04), transparent 50%);
        }
        .golden {
          background: radial-gradient(110% 80% at 70% 90%, rgba(255, 176, 92, 0.28), transparent 60%),
            linear-gradient(180deg, rgba(255, 196, 120, 0.12), transparent 60%);
          mix-blend-mode: soft-light;
        }
        .dusk {
          background: radial-gradient(120% 80% at 50% 110%, rgba(232, 120, 96, 0.22), transparent 60%),
            linear-gradient(180deg, rgba(70, 60, 120, 0.3), transparent 70%);
          mix-blend-mode: soft-light;
        }
        .night {
          background: linear-gradient(180deg, rgba(10, 18, 40, 0.55), rgba(10, 12, 20, 0.2) 60%, transparent);
        }
        .stars {
          position: absolute;
          inset: 0 0 45% 0;
          background-image: radial-gradient(1px 1px at 12% 18%, rgba(255, 255, 255, 0.8), transparent 60%),
            radial-gradient(1px 1px at 28% 32%, rgba(255, 255, 255, 0.6), transparent 60%),
            radial-gradient(1.5px 1.5px at 44% 12%, rgba(255, 255, 255, 0.9), transparent 60%),
            radial-gradient(1px 1px at 61% 26%, rgba(255, 255, 255, 0.7), transparent 60%),
            radial-gradient(1px 1px at 76% 9%, rgba(255, 255, 255, 0.6), transparent 60%),
            radial-gradient(1.5px 1.5px at 88% 30%, rgba(255, 255, 255, 0.8), transparent 60%),
            radial-gradient(1px 1px at 52% 40%, rgba(255, 255, 255, 0.5), transparent 60%),
            radial-gradient(1px 1px at 6% 42%, rgba(255, 255, 255, 0.5), transparent 60%);
          animation: twinkle 6s ease-in-out infinite alternate;
        }
        @keyframes twinkle {
          from { opacity: 0.55; }
          to { opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          .stars { animation: none; }
        }
      `}</style>
    </div>
  );
};
