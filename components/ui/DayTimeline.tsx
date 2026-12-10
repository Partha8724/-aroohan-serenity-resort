// "A day at Aroohan": a suggested day, from morning mist to a quiet night, on a thin gold line.
const MOMENTS = [
  { time: "6:00", title: "Morning mist", note: "The Brahmaputra wakes up under the hills." },
  { time: "7:30", title: "Kayaking", note: "Paddle the pond in the quiet of the morning." },
  { time: "9:00", title: "Breakfast", note: "Included with every stay." },
  { time: "11:00", title: "Farm walk", note: "Gardens, fisheries and the farms behind Arowana's kitchen." },
  { time: "13:00", title: "Lunch at Arowana", note: "On the reclaimed ship. Watch for river dolphins." },
  { time: "16:30", title: "River sunset", note: "Evenings end on the riverbank." },
  { time: "20:00", title: "Night sky", note: "A quiet night among the teak trees." },
];

export const DayTimeline = () => (
  <div className="day">
    <div className="day-head">
      <span className="k">A day at Aroohan</span>
      <span className="sub">A suggested day by the river</span>
    </div>
    <ol className="line">
      {MOMENTS.map((m) => (
        <li key={m.time}>
          <span className="t">{m.time}</span>
          <span className="dot" />
          <span className="h">{m.title}</span>
          <span className="n">{m.note}</span>
        </li>
      ))}
    </ol>
    <style jsx>{`
      .day {
        margin: 6rem 0 0;
      }
      .day-head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 1rem;
        flex-wrap: wrap;
        margin-bottom: 2.2rem;
      }
      .k {
        font-size: 0.75rem;
        letter-spacing: 4px;
        color: #b89b72;
        font-weight: 600;
        text-transform: uppercase;
      }
      .sub {
        font-family: var(--font-display, serif);
        font-style: italic;
        font-size: clamp(1.2rem, 2.2vw, 1.7rem);
        color: rgba(245, 240, 225, 0.8);
      }
      .line {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 1fr));
        position: relative;
      }
      .line::before {
        content: "";
        position: absolute;
        left: 0;
        right: 0;
        top: 2.35rem;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(184, 155, 114, 0.5) 8%, rgba(184, 155, 114, 0.5) 92%, transparent);
      }
      li {
        display: flex;
        flex-direction: column;
        gap: 0.45rem;
        padding-right: 1rem;
        position: relative;
      }
      .t {
        font-family: var(--font-display, serif);
        font-size: 1.35rem;
        color: #b89b72;
        font-variant-numeric: lining-nums;
      }
      .dot {
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background: #111;
        border: 1px solid #b89b72;
        box-shadow: 0 0 0 4px #111;
        position: relative;
        z-index: 1;
      }
      .h {
        margin-top: 0.4rem;
        font-family: var(--font-display, serif);
        font-size: 1.25rem;
        color: #f5f0e1;
      }
      .n {
        font-size: 0.8rem;
        line-height: 1.55;
        color: rgba(245, 240, 225, 0.6);
      }
      @media (max-width: 960px) {
        .line {
          grid-template-columns: 1fr;
          gap: 1.4rem;
          padding-left: 1.6rem;
        }
        .line::before {
          left: 0.25rem;
          right: auto;
          top: 0.4rem;
          bottom: 0.4rem;
          width: 1px;
          height: auto;
          background: linear-gradient(180deg, transparent, rgba(184, 155, 114, 0.5) 5%, rgba(184, 155, 114, 0.5) 95%, transparent);
        }
        li {
          display: grid;
          grid-template-columns: 4.2rem 1fr;
          column-gap: 0.8rem;
          row-gap: 0.15rem;
        }
        .dot {
          position: absolute;
          left: -1.6rem;
          top: 0.55rem;
        }
        .t {
          grid-row: span 2;
        }
        .h {
          margin-top: 0;
        }
      }
    `}</style>
  </div>
);
