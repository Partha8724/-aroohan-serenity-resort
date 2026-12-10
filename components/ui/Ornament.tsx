// A thin gold divider between sections: two hairlines and a small leaf-diamond in the middle.
export const Ornament = () => (
  <div className="ornament" aria-hidden="true">
    <span className="ln" />
    <svg width="34" height="18" viewBox="0 0 34 18">
      <path d="M17 1 L22 9 L17 17 L12 9 Z" fill="none" stroke="#b89b72" strokeWidth="0.9" />
      <path d="M17 5 C19 7.5 19 10.5 17 13 C15 10.5 15 7.5 17 5 Z" fill="#b89b72" opacity="0.75" />
      <circle cx="4" cy="9" r="1" fill="#b89b72" opacity="0.6" />
      <circle cx="30" cy="9" r="1" fill="#b89b72" opacity="0.6" />
    </svg>
    <span className="ln r" />
    <style jsx>{`
      .ornament {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 14px;
        padding: 1.2rem 0;
        position: relative;
        z-index: 2;
      }
      .ln {
        width: min(160px, 22vw);
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(184, 155, 114, 0.55));
      }
      .ln.r {
        background: linear-gradient(90deg, rgba(184, 155, 114, 0.55), transparent);
      }
    `}</style>
  </div>
);
