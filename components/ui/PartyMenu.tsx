import { useMemo, useState } from "react";
import { PARTY_MENUS, MENU_PDFS } from "../../lib/partyMenu";
import { waLink } from "../../lib/resort";

type MenuKey = "pureVeg" | "vegNonVeg";

const Mark = ({ veg }: { veg: boolean }) => (
  <span className={`mark ${veg ? "veg" : "nonveg"}`} aria-label={veg ? "Vegetarian" : "Non-vegetarian"} title={veg ? "Vegetarian" : "Non-vegetarian"}>
    <span />
    <style jsx>{`
      .mark {
        flex: 0 0 auto;
        width: 14px;
        height: 14px;
        border: 1.5px solid;
        border-radius: 3px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        margin-top: 3px;
      }
      .mark span {
        width: 6px;
        height: 6px;
        border-radius: 50%;
      }
      .veg {
        border-color: #3fa36b;
      }
      .veg span {
        background: #3fa36b;
      }
      .nonveg {
        border-color: #d0423c;
      }
      .nonveg span {
        background: #d0423c;
      }
    `}</style>
  </span>
);

export const PartyMenu = () => {
  const [menu, setMenu] = useState<MenuKey>("vegNonVeg");
  const [cat, setCat] = useState(0);
  const [query, setQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);

  const cats = PARTY_MENUS[menu];
  const total = cats.reduce((s, c) => s + c.items.length, 0);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return cats
      .map((c) => ({ ...c, items: c.items.filter((i) => (i.n + " " + i.d).toLowerCase().includes(q) && (!vegOnly || i.v)) }))
      .filter((c) => c.items.length);
  }, [query, cats, vegOnly]);

  const current = cats[Math.min(cat, cats.length - 1)];
  const shown = results || [{ ...current, items: current.items.filter((i) => !vegOnly || i.v) }];

  return (
    <div className="pm">
      {/* Menu type */}
      <div className="pm-switch" role="tablist" aria-label="Menu type">
        {(
          [
            ["vegNonVeg", "Veg & Non-Veg Menu"],
            ["pureVeg", "Pure Veg Menu"],
          ] as [MenuKey, string][]
        ).map(([k, label]) => (
          <button
            key={k}
            role="tab"
            aria-selected={menu === k}
            className={menu === k ? "on" : ""}
            onClick={() => {
              setMenu(k);
              setCat(0);
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="pm-tools">
        <input type="search" placeholder={`Search ${total} dishes…`} value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search dishes" />
        {menu === "vegNonVeg" && (
          <label className="pm-veg">
            <input type="checkbox" checked={vegOnly} onChange={(e) => setVegOnly(e.target.checked)} /> Veg only
          </label>
        )}
      </div>

      {/* Categories */}
      {!results && (
        <div className="pm-cats" data-lenis-prevent>
          {cats.map((c, i) => (
            <button key={c.title} className={i === cat ? "on" : ""} onClick={() => setCat(i)}>
              {c.title}
              <small>{c.items.length}</small>
            </button>
          ))}
        </div>
      )}

      {/* Dishes */}
      <div className="pm-list" data-lenis-prevent>
        {results && results.length === 0 && <p className="pm-empty">No dishes match “{query}”. Try another word.</p>}
        {shown.map((c) => (
          <div key={c.title} className="pm-group">
            {results && <div className="pm-group-title">{c.title}</div>}
            {c.note && <p className="pm-note">{c.note}</p>}
            <ul>
              {c.items.map((i, idx) => (
                <li key={i.n + idx}>
                  <Mark veg={i.v} />
                  <div>
                    <strong>{i.n}</strong>
                    {i.d && <span>{i.d}</span>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="pm-actions">
        <a className="pm-btn gold" href={waLink(`Hello Aroohan, I would like the per-plate price for the ${menu === "pureVeg" ? "Pure Veg" : "Veg & Non-Veg"} wedding party menu. Date: , Guests: `)} target="_blank" rel="noopener">
          Get per-plate price on WhatsApp
        </a>
        <a className="pm-btn" href={MENU_PDFS[menu]} target="_blank" rel="noopener">
          Download {menu === "pureVeg" ? "Pure Veg" : "Veg & Non-Veg"} menu (PDF)
        </a>
      </div>

      <style jsx>{`
        .pm {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .pm-switch {
          display: inline-flex;
          align-self: flex-start;
          padding: 4px;
          border-radius: 50px;
          border: 1px solid rgba(184, 155, 114, 0.3);
          background: rgba(255, 255, 255, 0.03);
        }
        .pm-switch button {
          border: 0;
          background: transparent;
          color: rgba(245, 240, 225, 0.75);
          padding: 0.6rem 1.2rem;
          border-radius: 50px;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.3s ease, color 0.3s ease;
        }
        .pm-switch button.on {
          background: #b89b72;
          color: #111;
        }
        .pm-tools {
          display: flex;
          gap: 1rem;
          align-items: center;
          flex-wrap: wrap;
        }
        .pm-tools input[type="search"] {
          flex: 1;
          min-width: 200px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 50px;
          color: #f5f0e1;
          padding: 0.75rem 1.1rem;
          font-size: 16px;
          outline: none;
        }
        .pm-veg {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.85rem;
          color: rgba(245, 240, 225, 0.8);
          cursor: pointer;
        }
        .pm-veg input {
          margin: 0 !important;
          accent-color: #3fa36b;
        }
        .pm-cats {
          display: flex;
          gap: 0.45rem;
          overflow-x: auto;
          padding-bottom: 0.4rem;
          scrollbar-width: thin;
        }
        .pm-cats button {
          flex: 0 0 auto;
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          border-radius: 50px;
          border: 1px solid rgba(245, 240, 225, 0.12);
          background: transparent;
          color: rgba(245, 240, 225, 0.75);
          padding: 0.5rem 0.9rem;
          font-size: 0.78rem;
          cursor: pointer;
          white-space: nowrap;
        }
        .pm-cats button small {
          font-size: 0.65rem;
          opacity: 0.6;
        }
        .pm-cats button.on {
          border-color: #b89b72;
          color: #b89b72;
          background: rgba(184, 155, 114, 0.12);
        }
        .pm-list {
          max-height: 460px;
          overflow-y: auto;
          overscroll-behavior: contain;
          padding-right: 0.4rem;
          border-top: 1px solid rgba(245, 240, 225, 0.08);
          padding-top: 0.8rem;
        }
        .pm-group + .pm-group {
          margin-top: 1.2rem;
        }
        .pm-group-title {
          font-size: 0.7rem;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: #b89b72;
          margin-bottom: 0.5rem;
        }
        .pm-note {
          margin: 0 0 0.6rem;
          font-size: 0.78rem;
          font-style: italic;
          color: #b89b72;
        }
        .pm-list ul {
          list-style: none;
          margin: 0;
          padding: 0;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.3rem 1.6rem;
        }
        .pm-list li {
          display: flex;
          gap: 0.7rem;
          padding: 0.55rem 0;
          border-bottom: 1px dashed rgba(255, 255, 255, 0.06);
        }
        .pm-list li div {
          display: flex;
          flex-direction: column;
          gap: 0.15rem;
        }
        .pm-list strong {
          font-weight: 500;
          color: #f5f0e1;
          font-size: 0.92rem;
        }
        .pm-list li span {
          font-size: 0.76rem;
          color: rgba(245, 240, 225, 0.55);
          line-height: 1.5;
        }
        .pm-empty {
          color: rgba(245, 240, 225, 0.6);
        }
        .pm-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.7rem;
          margin-top: 0.4rem;
        }
        .pm-btn {
          display: inline-flex;
          align-items: center;
          border-radius: 50px;
          padding: 0.85rem 1.4rem;
          font-size: 0.72rem;
          letter-spacing: 1.2px;
          text-transform: uppercase;
          font-weight: 600;
          text-decoration: none;
          border: 1px solid rgba(245, 240, 225, 0.3);
          color: #f5f0e1;
        }
        .pm-btn.gold {
          background: #b89b72;
          border-color: #b89b72;
          color: #111;
        }
        @media (max-width: 700px) {
          .pm-switch {
            align-self: stretch;
          }
          .pm-switch button {
            flex: 1;
            padding: 0.6rem 0.5rem;
          }
          .pm-list ul {
            grid-template-columns: 1fr;
          }
          .pm-list {
            max-height: 420px;
          }
        }
      `}</style>
    </div>
  );
};
