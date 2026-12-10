import { useState, useEffect, useRef, FormEvent } from "react";
import { logEnquiry } from "./EnquiryTracker";
import gsap from "gsap";
import { GSAPSection } from "../animations/GSAPSection";
import { resort, waLink } from "../../lib/resort";
import { EVENT_VIDEO, EVENT_POSTER, EVENT_SLIDES, EVENT_TYPES, PARTY_HALL, EVENT_AREAS } from "../../lib/events";
import { PartyMenu } from "./PartyMenu";

type Tab = "hall" | "areas" | "menu" | "enquire";

const TABS: { id: Tab; label: string; hint: string }[] = [
  { id: "hall", label: "Party Hall", hint: "Arowana · 150 seats" },
  { id: "areas", label: "Event Areas", hint: "Open-air lawns · Yurt garden" },
  { id: "menu", label: "Party Menu", hint: "Veg & non-veg menus" },
  { id: "enquire", label: "Enquire", hint: "Direct on WhatsApp" },
];

export const EventsSection = () => {
  const [tab, setTab] = useState<Tab>("hall");
  const [slide, setSlide] = useState(0);
  const [hallPhoto, setHallPhoto] = useState(0);

  // Event photo slideshow (used until an event video is added)
  useEffect(() => {
    if (EVENT_VIDEO) return;
    const id = setInterval(() => setSlide((s) => (s + 1) % EVENT_SLIDES.length), 4500);
    return () => clearInterval(id);
  }, []);
  const panelRef = useRef<HTMLDivElement>(null);

  // Other parts of the page (side tab, buttons) can open a tab: window.dispatchEvent(new CustomEvent("aroohan:events", { detail: "enquire" }))
  useEffect(() => {
    const open = (e: any) => {
      if (e.detail) setTab(e.detail);
    };
    window.addEventListener("aroohan:events", open);
    return () => window.removeEventListener("aroohan:events", open);
  }, []);

  useEffect(() => {
    if (!panelRef.current) return;
    gsap.fromTo(panelRef.current.children, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, ease: "power3.out" });
  }, [tab]);

  const sendEnquiry = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = [
      "Hello Aroohan, I would like to enquire about an event.",
      `Event: ${f.get("type")}`,
      `Date: ${f.get("date") || "-"}`,
      `Guests: ${f.get("guests") || "-"}`,
      `Venue: ${f.get("venue")}`,
      `Name: ${f.get("name")}`,
      `Mobile: ${f.get("phone")}`,
      f.get("message") ? `Details: ${f.get("message")}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    // Save the full enquiry for the admin panel, then open WhatsApp
    const guestsN = Number(f.get("guests"));
    logEnquiry({
      kind: "event",
      name: f.get("name"),
      phone: f.get("phone"),
      subject: `${f.get("type")} at ${f.get("venue")}`,
      eventDate: f.get("date") || undefined,
      guests: guestsN > 0 ? guestsN : undefined,
      details: f.get("message") || "",
      website: f.get("website") || "",
      page: "events-form",
    });
    window.open(waLink(text), "_blank", "noopener");
  };

  return (
    <section id="events" className="events-section apple-section">
      <div className="events-inner">
        <GSAPSection className="events-header">
          <span className="fade-in-up events-eyebrow"><span className="chapter-n">04</span>Weddings · Parties · Events</span>
          <h2 className="events-title apple-words">Celebrate at Aroohan</h2>
          <div className="line-reveal events-line" />
          <p className="fade-in-up events-intro">
            Destination weddings, birthdays, anniversaries, kitty parties and company events by the Brahmaputra. See our party hall, event
            areas and menu, then send your enquiry straight to us on WhatsApp.
          </p>
        </GSAPSection>

        {/* Event film */}
        <div className="events-film apple-card">
          {EVENT_VIDEO ? (
            <video src={EVENT_VIDEO} poster={EVENT_POSTER} autoPlay muted loop playsInline />
          ) : (
            EVENT_SLIDES.map((s, i) => (
              <img key={s.src} src={s.src} alt={s.caption} className={`film-slide ${i === slide ? "on" : ""}`} loading={i === 0 ? "eager" : "lazy"} />
            ))
          )}
          <div className="film-shade" />
          <div className="film-caption">
            <span>Events at Aroohan</span>
            <strong>{EVENT_VIDEO ? "Your celebration, by the river" : EVENT_SLIDES[slide].caption}</strong>
          </div>
          {!EVENT_VIDEO && (
            <div className="film-dots">
              {EVENT_SLIDES.map((s, i) => (
                <button key={s.src} aria-label={s.caption} className={i === slide ? "on" : ""} onClick={() => setSlide(i)} />
              ))}
            </div>
          )}
          <a className="film-cta" href={waLink("Hello Aroohan, I would like to plan an event. Event: , Date: , Guests: ")} target="_blank" rel="noopener">
            Enquire on WhatsApp
          </a>
        </div>

        {/* Side menu + panel */}
        <div className="events-body apple-card">
          <nav className="events-menu" aria-label="Events menu" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                className={`menu-item ${tab === t.id ? "active" : ""}`}
                onClick={() => setTab(t.id)}
              >
                <span className="menu-label">{t.label}</span>
                <span className="menu-hint">{t.hint}</span>
              </button>
            ))}
            <a className="menu-wa" href={waLink("Hello Aroohan, I would like to enquire about an event.")} target="_blank" rel="noopener">
              WhatsApp {resort.phoneDisplay}
            </a>
          </nav>

          <div className="events-panel" ref={panelRef} role="tabpanel">
            {tab === "hall" && (
              <>
                <div className="panel-media">
                  <img src={PARTY_HALL.gallery[hallPhoto]} alt={`${PARTY_HALL.name} restaurant`} />
                  <div className="hall-thumbs">
                    {PARTY_HALL.gallery.map((g, i) => (
                      <button key={g} className={i === hallPhoto ? "on" : ""} onClick={() => setHallPhoto(i)} aria-label={`Photo ${i + 1}`}>
                        <img src={g} alt="" />
                      </button>
                    ))}
                  </div>
                </div>
                <h3 className="panel-title">{PARTY_HALL.name} — Party Hall</h3>
                <p className="panel-text">{PARTY_HALL.summary}</p>
                <ul className="panel-facts">
                  {PARTY_HALL.facts.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <div className="panel-actions">
                  <a className="btn-gold" href={waLink("Hello Aroohan, I would like to book Arowana for a party. Date: , Guests: , Occasion: ")} target="_blank" rel="noopener">
                    Book the hall on WhatsApp
                  </a>
                  <button className="btn-line" onClick={() => setTab("menu")}>
                    See party menu
                  </button>
                </div>
              </>
            )}

            {tab === "areas" && (
              <>
                <h3 className="panel-title">Open-air Event Areas</h3>
                <div className="area-grid">
                  {EVENT_AREAS.map((a) => (
                    <div key={a.name} className="area-card">
                      {a.image ? <img src={a.image} alt={a.name} loading="lazy" /> : <div className="area-placeholder">{a.name}</div>}
                      <div className="area-info">
                        <strong>{a.name}</strong>
                        <p>{a.text}</p>
                        <a href={waLink(`Hello Aroohan, I would like to enquire about an event at the ${a.name}. Date: , Guests: `)} target="_blank" rel="noopener">
                          Enquire
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {tab === "menu" && (
              <>
                <h3 className="panel-title">Wedding & Party Menu</h3>
                <p className="panel-text">
                  Choose from our Veg & Non-Veg or Pure Veg menus: beverages, starters, Indian, Chinese, continental and Assamese
                  dishes, live counters, bakery and desserts. Tell us your favourites and guest count for a per-plate price.
                </p>
                <PartyMenu />
              </>
            )}

            {tab === "enquire" && (
              <>
                <h3 className="panel-title">Event Enquiry</h3>
                <p className="panel-text">Fill this in and press send. Your enquiry opens in WhatsApp, ready to send to {resort.phoneDisplay}.</p>
                <form className="enquiry-form" onSubmit={sendEnquiry}>
                  <label>
                    <span>Event type</span>
                    <select name="type" defaultValue={EVENT_TYPES[0]}>
                      {EVENT_TYPES.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>Preferred venue</span>
                    <select name="venue" defaultValue="Not sure yet">
                      <option>Not sure yet</option>
                      {EVENT_AREAS.map((a) => (
                        <option key={a.name}>{a.name}</option>
                      ))}
                      <option>{PARTY_HALL.name} (party hall)</option>
                    </select>
                  </label>
                  <label>
                    <span>Date</span>
                    <input type="date" name="date" />
                  </label>
                  <label>
                    <span>Number of guests</span>
                    <input type="number" name="guests" min={1} placeholder="e.g. 80" />
                  </label>
                  <label>
                    <span>Your name *</span>
                    <input type="text" name="name" required autoComplete="name" />
                  </label>
                  <label>
                    <span>Mobile *</span>
                    <input type="tel" name="phone" required autoComplete="tel" placeholder="+91" />
                  </label>
                  <label className="span-2">
                    <span>Anything else</span>
                    <textarea name="message" rows={3} placeholder="Decoration, food preferences, rooms for family…" />
                  </label>
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
                  <button type="submit" className="btn-gold span-2">
                    Send enquiry on WhatsApp
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .events-section {
          position: relative;
          z-index: 2;
          padding: 8rem 2rem;
          background: #0d0d0d;
          overflow: hidden;
        }
        .events-inner {
          max-width: 1200px;
          margin: 0 auto;
        }
        .events-eyebrow {
          display: inline-block;
          font-size: 0.75rem;
          letter-spacing: 4px;
          color: #b89b72;
          font-weight: 600;
          text-transform: uppercase;
        }
        .events-title {
          font-size: clamp(2rem, 4vw, 3.2rem) !important;
          font-weight: 300;
          letter-spacing: 2px;
          color: #f5f0e1;
          margin: 1rem 0 0;
          text-transform: uppercase;
        }
        .events-line {
          height: 1px;
          background: #b89b72;
          margin-top: 1.5rem;
          opacity: 0.3;
        }
        .events-intro {
          margin: 1.5rem 0 3rem;
          max-width: 720px;
          color: rgba(245, 240, 225, 0.62);
          line-height: 1.8;
        }
        .events-film {
          position: relative;
          border-radius: 20px;
          overflow: hidden;
          aspect-ratio: 21 / 9;
          min-height: 280px;
          border: 1px solid rgba(184, 155, 114, 0.18);
          box-shadow: 0 30px 70px rgba(0, 0, 0, 0.45);
          margin-bottom: 2.5rem;
          background: #000;
        }
        .events-film video,
        .events-film img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .film-slide {
          opacity: 0;
          transform: scale(1.08);
          transition: opacity 1.2s ease, transform 7s ease;
        }
        .film-slide.on {
          opacity: 1;
          transform: scale(1);
        }
        .film-dots {
          position: absolute;
          top: 1.4rem;
          right: 1.6rem;
          display: flex;
          gap: 7px;
        }
        .film-dots button {
          width: 8px;
          height: 8px;
          padding: 0;
          border: 0;
          border-radius: 50%;
          background: rgba(245, 240, 225, 0.4);
          cursor: pointer;
          transition: width 0.3s ease;
        }
        .film-dots button.on {
          width: 24px;
          border-radius: 5px;
          background: #b89b72;
        }
        .panel-media {
          position: relative;
        }
        .hall-thumbs {
          position: absolute;
          left: 12px;
          bottom: 12px;
          display: flex;
          gap: 6px;
          padding: 5px;
          border-radius: 10px;
          background: rgba(10, 10, 10, 0.55);
        }
        .hall-thumbs button {
          width: 52px;
          height: 40px;
          padding: 0;
          border-radius: 6px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.3);
          cursor: pointer;
          background: none;
        }
        .hall-thumbs button.on {
          border: 2px solid #b89b72;
        }
        .hall-thumbs img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .film-kenburns {
          animation: kenburns 18s ease-in-out infinite alternate;
        }
        @keyframes kenburns {
          from { transform: scale(1.02) translate(0, 0); }
          to { transform: scale(1.14) translate(-2%, -2%); }
        }
        .film-shade {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(10, 10, 10, 0.85), rgba(10, 10, 10, 0.05) 60%);
        }
        .film-caption {
          position: absolute;
          left: 2rem;
          bottom: 1.8rem;
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
        }
        .film-caption span {
          font-size: 0.7rem;
          letter-spacing: 3px;
          text-transform: uppercase;
          color: #b89b72;
        }
        .film-caption strong {
          font-size: clamp(1.3rem, 3vw, 2rem);
          font-weight: 300;
          color: #f5f0e1;
        }
        .film-cta {
          position: absolute;
          right: 2rem;
          bottom: 1.8rem;
          padding: 0.85rem 1.6rem;
          border-radius: 50px;
          background: #b89b72;
          color: #111;
          font-weight: 600;
          font-size: 0.75rem;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          text-decoration: none;
        }
        .events-body {
          display: grid;
          grid-template-columns: 260px minmax(0, 1fr);
          gap: 2rem;
          padding: 2rem;
          border-radius: 20px;
          border: 1px solid rgba(184, 155, 114, 0.15);
          background: rgba(255, 255, 255, 0.02);
        }
        .events-menu {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          position: sticky;
          top: 120px;
          align-self: start;
        }
        .menu-item {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 0.2rem;
          text-align: left;
          padding: 0.9rem 1.1rem;
          border-radius: 12px;
          border: 1px solid rgba(245, 240, 225, 0.08);
          background: transparent;
          color: #f5f0e1;
          cursor: pointer;
          transition: background 0.3s ease, border-color 0.3s ease, transform 0.3s ease;
        }
        .menu-item:hover {
          transform: translateX(4px);
          border-color: rgba(184, 155, 114, 0.35);
        }
        .menu-item.active {
          background: rgba(184, 155, 114, 0.12);
          border-color: #b89b72;
        }
        .menu-label {
          font-size: 0.95rem;
        }
        .menu-hint {
          font-size: 0.72rem;
          color: rgba(245, 240, 225, 0.5);
        }
        .menu-item.active .menu-label {
          color: #b89b72;
        }
        .menu-wa {
          margin-top: 0.6rem;
          padding: 0.85rem 1rem;
          border-radius: 50px;
          text-align: center;
          background: #1f7a4d;
          color: #fff;
          font-size: 0.8rem;
          font-weight: 600;
          text-decoration: none;
        }
        .events-panel {
          min-height: 420px;
        }
        .panel-media {
          border-radius: 14px;
          overflow: hidden;
          height: 300px;
          margin-bottom: 1.4rem;
        }
        .panel-media img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .panel-title {
          font-size: 1.5rem !important;
          font-weight: 300;
          color: #f5f0e1;
          margin: 0 0 0.8rem;
        }
        .panel-text {
          color: rgba(245, 240, 225, 0.68);
          line-height: 1.75;
          font-size: 0.92rem;
          margin: 0 0 1.2rem;
          max-width: 680px;
        }
        .panel-facts {
          list-style: none;
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          padding: 0;
          margin: 0 0 1.6rem;
        }
        .panel-facts li {
          font-size: 0.78rem;
          padding: 0.35rem 0.8rem;
          border-radius: 50px;
          border: 1px solid rgba(184, 155, 114, 0.25);
          color: rgba(245, 240, 225, 0.85);
        }
        .panel-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.8rem;
        }
        .btn-gold,
        .btn-line {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 50px;
          padding: 0.9rem 1.6rem;
          font-size: 0.75rem;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          font-weight: 600;
          cursor: pointer;
          text-decoration: none;
        }
        .btn-gold {
          border: 0;
          background: #b89b72;
          color: #111;
        }
        .btn-line {
          border: 1px solid rgba(245, 240, 225, 0.3);
          background: transparent;
          color: #f5f0e1;
        }
        .area-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 1rem;
        }
        .area-card {
          border-radius: 14px;
          overflow: hidden;
          border: 1px solid rgba(184, 155, 114, 0.15);
          background: rgba(255, 255, 255, 0.02);
        }
        .area-card img,
        .area-placeholder {
          width: 100%;
          height: 150px;
          object-fit: cover;
          display: block;
        }
        .area-placeholder {
          display: flex;
          align-items: center;
          justify-content: center;
          background: radial-gradient(circle at 30% 30%, rgba(184, 155, 114, 0.35), rgba(11, 61, 46, 0.6));
          color: #f5f0e1;
          font-size: 1.1rem;
          letter-spacing: 1px;
        }
        .area-info {
          padding: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }
        .area-info strong {
          color: #f5f0e1;
          font-weight: 500;
        }
        .area-info p {
          margin: 0;
          font-size: 0.8rem;
          line-height: 1.6;
          color: rgba(245, 240, 225, 0.62);
        }
        .area-info a {
          color: #b89b72;
          font-size: 0.8rem;
          font-weight: 600;
        }
        .menu-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 1rem;
          margin-bottom: 1.4rem;
        }
        .menu-card {
          padding: 1.2rem;
          border-radius: 14px;
          border: 1px solid rgba(184, 155, 114, 0.2);
        }
        .menu-card-head {
          display: flex;
          justify-content: space-between;
          gap: 0.5rem;
          margin-bottom: 0.6rem;
        }
        .menu-card-head span {
          color: #b89b72;
          font-weight: 600;
        }
        .menu-card ul {
          margin: 0 0 0.8rem;
          padding-left: 1rem;
          font-size: 0.8rem;
          color: rgba(245, 240, 225, 0.7);
          line-height: 1.7;
        }
        .menu-card a {
          color: #b89b72;
          font-size: 0.8rem;
          font-weight: 600;
        }
        .enquiry-form {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }
        .enquiry-form label {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }
        .enquiry-form label span {
          font-size: 0.65rem;
          color: #b89b72;
          letter-spacing: 1px;
          text-transform: uppercase;
        }
        .enquiry-form input,
        .enquiry-form select,
        .enquiry-form textarea {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 8px;
          color: #f5f0e1;
          padding: 0.8rem;
          font-size: 16px;
          font-family: inherit;
          outline: none;
          width: 100%;
        }
        .enquiry-form option {
          background: #111;
        }
        .span-2 {
          grid-column: 1 / -1;
        }
        @media (max-width: 860px) {
          .events-section {
            padding: 5rem 1rem;
          }
          .events-film {
            aspect-ratio: 4 / 3;
          }
          .film-caption {
            left: 1.2rem;
            bottom: 4.6rem;
          }
          .film-cta {
            left: 1.2rem;
            right: auto;
            bottom: 1.2rem;
          }
          .events-body {
            grid-template-columns: minmax(0, 1fr);
            padding: 1rem;
          }
          .events-menu {
            position: static;
            flex-direction: row;
            overflow-x: auto;
            padding-bottom: 0.4rem;
          }
          .menu-item {
            flex: 0 0 auto;
          }
          .menu-item:hover {
            transform: none;
          }
          .menu-hint {
            display: none;
          }
          .menu-wa {
            display: none;
          }
          .enquiry-form {
            grid-template-columns: 1fr;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .film-kenburns {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
};
