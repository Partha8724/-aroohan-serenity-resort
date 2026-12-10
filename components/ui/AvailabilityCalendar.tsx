import { useMemo, useState } from "react";

// Month calendar for one room: taken nights are greyed out and cannot be picked.
// Tap a free day for check-in, then another for check-out.
const GOLD = "#b89b72";
const CREAM = "#f5f0e1";

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
const addDays = (s: string, n: number) => new Date(Date.parse(s + "T00:00:00Z") + n * 86400000).toISOString().slice(0, 10);

interface Props {
  taken: Set<string>; // nights (YYYY-MM-DD) that are not available
  checkIn: string;
  checkOut: string;
  today: string;
  months?: number;
  onChange: (checkIn: string, checkOut: string) => void;
}

export const AvailabilityCalendar: React.FC<Props> = ({ taken, checkIn, checkOut, today, months = 2, onChange }) => {
  const [offset, setOffset] = useState(0);
  const [picking, setPicking] = useState<"in" | "out">("in");
  const base = new Date(Date.parse((checkIn || today) + "T00:00:00Z"));
  const startY = base.getUTCFullYear();
  const startM = base.getUTCMonth() + offset;

  const monthsData = useMemo(() => {
    return Array.from({ length: months }, (_, i) => {
      const d = new Date(Date.UTC(startY, startM + i, 1));
      const y = d.getUTCFullYear();
      const m = d.getUTCMonth();
      const first = (d.getUTCDay() + 6) % 7; // Monday first
      const count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
      return { y, m, first, count, label: d.toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }) };
    });
  }, [startY, startM, months]);

  // Can the guest stay from checkIn up to (not including) `day`?
  const rangeFree = (from: string, to: string) => {
    for (let d = from; d < to; d = addDays(d, 1)) if (taken.has(d)) return false;
    return true;
  };

  const pick = (day: string) => {
    if (picking === "in" || !checkIn || day <= checkIn) {
      if (taken.has(day)) return;
      onChange(day, addDays(day, 1));
      setPicking("out");
      return;
    }
    if (!rangeFree(checkIn, day)) return;
    onChange(checkIn, day);
    setPicking("in");
  };

  return (
    <div className="cal">
      <div className="cal-head">
        <button type="button" onClick={() => setOffset((o) => o - 1)} disabled={startM <= new Date(Date.parse(today + "T00:00:00Z")).getUTCMonth() && startY <= Number(today.slice(0, 4))} aria-label="Previous month">
          ‹
        </button>
        <span>{picking === "in" ? "Tap your check-in day" : "Now tap your check-out day"}</span>
        <button type="button" onClick={() => setOffset((o) => o + 1)} aria-label="Next month">
          ›
        </button>
      </div>
      <div className="cal-months">
        {monthsData.map((mo) => (
          <div key={mo.label} className="cal-month">
            <div className="cal-title">{mo.label}</div>
            <div className="cal-grid">
              {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                <span key={i} className="cal-dow">
                  {d}
                </span>
              ))}
              {Array.from({ length: mo.first }, (_, i) => (
                <span key={"e" + i} />
              ))}
              {Array.from({ length: mo.count }, (_, i) => {
                const day = iso(mo.y, mo.m, i + 1);
                const past = day < today;
                const isTaken = taken.has(day);
                const inRange = checkIn && checkOut && day >= checkIn && day < checkOut;
                const isEnd = day === checkOut;
                const blockedForOut = picking === "out" && checkIn && day > checkIn && !rangeFree(checkIn, day);
                const disabled = past || (picking === "in" && isTaken) || (picking === "out" && (day <= checkIn ? isTaken : blockedForOut));
                return (
                  <button
                    type="button"
                    key={day}
                    disabled={!!disabled}
                    onClick={() => pick(day)}
                    className={`cal-day ${isTaken ? "taken" : ""} ${inRange ? "sel" : ""} ${day === checkIn ? "start" : ""} ${isEnd ? "end" : ""} ${past ? "past" : ""}`}
                    title={isTaken ? "Not available" : undefined}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="cal-key">
        <span><i className="k-free" /> Available</span>
        <span><i className="k-taken" /> Not available</span>
        <span><i className="k-sel" /> Your stay</span>
      </div>
      <style jsx>{`
        .cal {
          border: 1px solid rgba(184, 155, 114, 0.18);
          border-radius: 12px;
          padding: 0.9rem;
          background: rgba(255, 255, 255, 0.02);
          margin-bottom: 1.2rem;
        }
        .cal-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 0.75rem;
          color: rgba(245, 240, 225, 0.7);
          margin-bottom: 0.6rem;
        }
        .cal-head button {
          background: none;
          border: 1px solid rgba(245, 240, 225, 0.2);
          color: ${CREAM};
          width: 30px;
          height: 30px;
          border-radius: 50%;
          cursor: pointer;
        }
        .cal-head button:disabled {
          opacity: 0.3;
          cursor: default;
        }
        .cal-months {
          display: grid;
          grid-template-columns: repeat(${months}, minmax(0, 1fr));
          gap: 1.2rem;
        }
        .cal-title {
          text-align: center;
          font-family: var(--font-display, serif);
          font-size: 1.05rem;
          color: ${CREAM};
          margin-bottom: 0.4rem;
        }
        .cal-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 2px;
        }
        .cal-dow {
          text-align: center;
          font-size: 0.6rem;
          color: rgba(245, 240, 225, 0.4);
          padding: 0.2rem 0;
        }
        .cal-day {
          aspect-ratio: 1;
          border: none;
          background: transparent;
          color: ${CREAM};
          font-size: 0.8rem;
          border-radius: 6px;
          cursor: pointer;
          transition: background 0.15s ease;
        }
        .cal-day:hover:not(:disabled) {
          background: rgba(184, 155, 114, 0.2);
        }
        .cal-day:disabled {
          cursor: not-allowed;
        }
        .cal-day.past {
          color: rgba(245, 240, 225, 0.2);
        }
        .cal-day.taken {
          color: rgba(245, 240, 225, 0.28);
          text-decoration: line-through;
          background: rgba(255, 255, 255, 0.03);
        }
        .cal-day.sel {
          background: rgba(184, 155, 114, 0.28);
          border-radius: 0;
        }
        .cal-day.start {
          background: ${GOLD};
          color: #111;
          font-weight: 600;
          border-radius: 6px 0 0 6px;
        }
        .cal-day.end {
          outline: 1px solid ${GOLD};
          outline-offset: -1px;
          border-radius: 0 6px 6px 0;
        }
        .cal-key {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
          margin-top: 0.7rem;
          font-size: 0.68rem;
          color: rgba(245, 240, 225, 0.55);
        }
        .cal-key i {
          display: inline-block;
          width: 10px;
          height: 10px;
          border-radius: 3px;
          margin-right: 0.35rem;
          vertical-align: -1px;
        }
        .k-free {
          border: 1px solid rgba(245, 240, 225, 0.4);
        }
        .k-taken {
          background: rgba(255, 255, 255, 0.12);
        }
        .k-sel {
          background: ${GOLD};
        }
        @media (max-width: 640px) {
          .cal-months {
            grid-template-columns: 1fr;
          }
          .cal-month:nth-child(2) {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};
