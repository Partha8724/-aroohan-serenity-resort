import { useEffect, useState } from "react";

// Computers only: once you scroll past the opening, a slim bar offers "Check availability".
// (Phones already have the Call / WhatsApp / Reserve bar at the bottom.)
export const StickyReserve = ({ onReserve }: { onReserve: () => void }) => {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const past = window.scrollY > window.innerHeight * 0.9;
      const contact = document.getElementById("contact");
      const atEnd = contact ? contact.getBoundingClientRect().top < window.innerHeight * 0.6 : false;
      setShow(past && !atEnd);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div className={`sticky-reserve ${show ? "on" : ""}`} aria-hidden={!show}>
      <span className="name">Aroohan Serenity</span>
      <span className="sep" />
      <span className="note">Breakfast always included</span>
      <button type="button" data-magnetic onClick={onReserve} tabIndex={show ? 0 : -1}>
        Check availability
      </button>
      <style jsx>{`
        .sticky-reserve {
          position: fixed;
          left: 50%;
          bottom: 1.6rem;
          z-index: 900;
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.45rem 0.5rem 0.45rem 1.4rem;
          border-radius: 50px;
          background: rgba(14, 14, 14, 0.72);
          border: 1px solid rgba(184, 155, 114, 0.25);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.45);
          transform: translate(-50%, 140%);
          opacity: 0;
          transition: transform 0.8s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.8s ease;
          pointer-events: none;
        }
        .sticky-reserve.on {
          transform: translate(-50%, 0);
          opacity: 1;
          pointer-events: auto;
        }
        .name {
          font-family: var(--font-display, serif);
          font-size: 1.05rem;
          color: #f5f0e1;
          letter-spacing: 0.04em;
        }
        .sep {
          width: 3px;
          height: 3px;
          border-radius: 50%;
          background: #b89b72;
        }
        .note {
          font-size: 0.7rem;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          color: rgba(245, 240, 225, 0.55);
        }
        button {
          border: none;
          border-radius: 40px;
          background: #b89b72;
          color: #111;
          padding: 0.7rem 1.3rem;
          font-size: 0.68rem;
          font-weight: 600;
          letter-spacing: 2px;
          text-transform: uppercase;
          cursor: pointer;
          transition: background 0.5s ease;
        }
        button:hover {
          background: #cdb38a;
        }
        @media (max-width: 900px) {
          .sticky-reserve {
            display: none;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .sticky-reserve {
            transition: none;
          }
        }
      `}</style>
    </div>
  );
};
