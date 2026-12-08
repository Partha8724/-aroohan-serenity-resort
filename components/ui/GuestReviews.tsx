import { REVIEWS, RATING } from "../../lib/reviews";

// "Guests Say": hidden until real reviews are added in lib/reviews.ts
export const GuestReviews = () => {
  if (!REVIEWS.length) return null;

  return (
    <section id="reviews" className="reviews">
      <div className="reviews-inner">
        <span className="reviews-kicker">Guests Say</span>
        {RATING && (
          <p className="reviews-rating">
            <strong>{RATING.score.toFixed(1)}</strong> / 5 from {RATING.count.toLocaleString("en-IN")} {RATING.source} reviews
          </p>
        )}
        <div className="reviews-grid">
          {REVIEWS.slice(0, 3).map((r, i) => (
            <figure key={i} className="review">
              <blockquote>“{r.quote}”</blockquote>
              <figcaption>
                {r.name}
                <span>
                  {r.source}
                  {r.date ? ` · ${r.date}` : ""}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      <style jsx>{`
        .reviews {
          padding: 7rem 2rem;
          background: #0b0b0b;
          position: relative;
          z-index: 2;
          border-top: 1px solid rgba(245, 240, 225, 0.04);
        }
        .reviews-inner {
          max-width: 1200px;
          margin: 0 auto;
          text-align: center;
        }
        .reviews-kicker {
          font-size: 0.75rem;
          letter-spacing: 4px;
          color: #b89b72;
          font-weight: 600;
          text-transform: uppercase;
        }
        .reviews-rating {
          margin: 1rem 0 0;
          color: rgba(245, 240, 225, 0.6);
          font-size: 0.85rem;
          letter-spacing: 1px;
        }
        .reviews-rating strong {
          font-family: var(--font-display);
          font-size: 1.6rem;
          font-weight: 500;
          color: #f5f0e1;
        }
        .reviews-grid {
          margin-top: 3.5rem;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 3rem;
        }
        .review {
          margin: 0;
        }
        blockquote {
          margin: 0;
          font-family: var(--font-display);
          font-style: italic;
          font-size: 1.45rem;
          line-height: 1.45;
          color: #f5f0e1;
        }
        figcaption {
          margin-top: 1.2rem;
          font-size: 0.72rem;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: #b89b72;
        }
        figcaption span {
          display: block;
          margin-top: 0.3rem;
          color: rgba(245, 240, 225, 0.4);
          letter-spacing: 1px;
        }
      `}</style>
    </section>
  );
};
