import Head from "next/head";
import Link from "next/link";
import { useState } from "react";
import type { GetStaticPaths, GetStaticProps } from "next";
import { ROOM_CATALOG, POLICY, inr } from "../../lib/roomCatalog";
import { resort, waLink } from "../../lib/resort";
import { BookingWizard } from "../../components/ui/BookingWizard";
import { EnquiryTracker } from "../../components/ui/EnquiryTracker";

// A shareable page for each room type: /rooms/hornbill, /rooms/dream, /rooms/hilltop, /rooms/meadow, /rooms/gaia
const GOLD = "#b89b72";
const CREAM = "#f5f0e1";

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: ROOM_CATALOG.map((r) => ({ params: { id: r.id } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps = async ({ params }) => {
  const room = ROOM_CATALOG.find((r) => r.id === params?.id);
  if (!room) return { notFound: true };
  return { props: { id: room.id } };
};

export default function RoomPage({ id }: { id: string }) {
  const room: any = ROOM_CATALOG.find((r) => r.id === id)!;
  const [bookOpen, setBookOpen] = useState(false);
  const [unit, setUnit] = useState<string | undefined>(undefined);
  const [photo, setPhoto] = useState<string | null>(null);

  const unitPhotos = (room.unitList || []).flatMap((u: any) => u.images || []);
  const photos: string[] = Array.from(new Set<string>([...unitPhotos, ...room.images])).slice(0, 12);
  const hero = photos[0];
  const others = ROOM_CATALOG.filter((r) => r.id !== room.id);
  const site = resort.siteUrl.replace(/\/$/, "");
  const abs = (p: string) => (p.startsWith("http") ? p : site + p);
  const description = `${room.desc} From ${inr(room.price)} a night including GST and breakfast, at ${resort.name}, Chandrapur, Guwahati.`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HotelRoom",
    name: `${room.name}, ${resort.name}`,
    description: room.fullDesc,
    image: photos.slice(0, 5).map(abs),
    bed: room.bedType,
    occupancy: { "@type": "QuantitativeValue", maxValue: room.maxGuests },
    amenityFeature: (room.amenities || []).map((a: string) => ({ "@type": "LocationFeatureSpecification", name: a, value: true })),
    containedInPlace: { "@type": "Hotel", name: resort.name, url: site, telephone: resort.phoneIntl },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: room.price,
      priceSpecification: { "@type": "UnitPriceSpecification", price: room.price, priceCurrency: "INR", unitText: "night", valueAddedTaxIncluded: true },
      url: `${site}/rooms/${room.id}`,
    },
  };

  return (
    <>
      <Head>
        <title>{`${room.name} | ${resort.name}, Guwahati`}</title>
        <meta name="description" content={description} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/img/logo-gold.png" />
        <link rel="canonical" href={`${site}/rooms/${room.id}`} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={`${room.name} | ${resort.name}`} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={abs(hero)} />
        <meta property="og:url" content={`${site}/rooms/${room.id}`} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </Head>
      <EnquiryTracker />

      <main className="site-main room-page">
        <header className="top">
          <Link href="/" className="brand" aria-label={`${resort.name} home`}>
            <img src="/img/logo-gold.png" alt="" />
          </Link>
          <nav>
            <Link href="/#suites">All rooms</Link>
            <button onClick={() => { setUnit(undefined); setBookOpen(true); }}>Reserve</button>
          </nav>
        </header>

        <section className="hero">
          <img src={hero} alt={`${room.name} at ${resort.name}`} />
          <div className="shade" />
          <div className="hero-text">
            <span className="kicker">Rooms &amp; Villas</span>
            <h1>{room.name}</h1>
            <p>{room.desc}</p>
            <div className="price">From {inr(room.price)} a night · breakfast and GST included</div>
            <div className="ctas">
              <button className="gold" onClick={() => { setUnit(undefined); setBookOpen(true); }}>Check availability</button>
              <a className="line" href={waLink(`Hello Aroohan, I would like to know about the ${room.name}.`)} target="_blank" rel="noopener">WhatsApp us</a>
            </div>
          </div>
        </section>

        <section className="wrap about">
          <div>
            <h2>About the {room.name}</h2>
            <p className="lead">{room.fullDesc}</p>
          </div>
          <dl className="facts">
            <div><dt>Beds</dt><dd>{room.bedType}</dd></div>
            <div><dt>Guests</dt><dd>Up to {room.maxGuests}</dd></div>
            <div><dt>Check-in</dt><dd>From {POLICY.checkIn}</dd></div>
            <div><dt>Check-out</dt><dd>By {POLICY.checkOut}</dd></div>
          </dl>
        </section>

        <section className="wrap">
          <h2>Photos</h2>
          {room.imagesAreGeneral && <p className="note">Some photos show the resort and similar rooms.</p>}
          <div className="gallery">
            {photos.map((p, i) => (
              <button key={p} className={`ph ${i === 0 ? "big" : ""}`} onClick={() => setPhoto(p)} aria-label="Open photo">
                <img src={p} alt={`${room.name} photo ${i + 1}`} loading={i < 3 ? "eager" : "lazy"} />
              </button>
            ))}
          </div>
        </section>

        <section className="wrap">
          <h2>Choose your {room.unitList.length > 1 ? "room" : "villa"}</h2>
          <div className="units">
            {room.unitList.map((u: any) => (
              <div key={u.id} className="unit">
                <div>
                  <h3>{u.name}</h3>
                  {u.note && <span className="unit-note">{u.note}</span>}
                </div>
                <ul>
                  {u.rates.map((r: any) => (
                    <li key={r.guests}>
                      <span>{r.guests} guests</span>
                      <strong>{inr(r.price)}</strong>
                    </li>
                  ))}
                </ul>
                <button className="gold small" onClick={() => { setUnit(u.name); setBookOpen(true); }}>Book {u.name}</button>
              </div>
            ))}
          </div>
          <p className="note">Rates are per night and include GST and breakfast. Extra bed {inr(POLICY.extraBed)}. Children up to {POLICY.childMaxAge} years stay free.</p>
        </section>

        <section className="wrap two">
          <div>
            <h2>In every room</h2>
            <ul className="amen">
              {(room.amenities || []).map((a: string) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Good to know</h2>
            <ul className="amen">
              <li>{POLICY.advance}</li>
              <li>{POLICY.cancellation}</li>
              <li>Check-in from {POLICY.checkIn}, check-out by {POLICY.checkOut}.</li>
              <li>
                <Link href="/policies">Booking, cancellation and privacy policies</Link>
              </li>
            </ul>
          </div>
        </section>

        <section className="wrap">
          <h2>Other rooms &amp; villas</h2>
          <div className="others">
            {others.map((o: any) => (
              <Link key={o.id} href={`/rooms/${o.id}`} className="other">
                <img src={(o.unitList?.[0]?.images?.[0]) || o.images[0]} alt="" loading="lazy" />
                <span className="o-name">{o.name}</span>
                <span className="o-price">From {inr(o.price)}</span>
              </Link>
            ))}
          </div>
        </section>

        <footer className="foot">
          <span>{resort.name} · {resort.address.line1}, {resort.address.city}, {resort.address.state} {resort.address.pin}</span>
          <span>
            <a href={`tel:${resort.phoneIntl}`}>{resort.phoneDisplay}</a> · <Link href="/">Home</Link> · <Link href="/policies">Policies</Link>
          </span>
        </footer>
      </main>

      {photo && (
        <div className="lightbox" onClick={() => setPhoto(null)} role="dialog" aria-modal="true">
          <img src={photo} alt="" />
          <button aria-label="Close">✕</button>
        </div>
      )}

      <BookingWizard isOpen={bookOpen} onClose={() => setBookOpen(false)} initialRoomType={room.name} initialUnit={unit} />

      <style jsx>{`
        .room-page { background: #0b0b0b; color: ${CREAM}; min-height: 100vh; }
        .top { position: fixed; top: 0; left: 0; right: 0; z-index: 20; display: flex; justify-content: space-between; align-items: center; padding: 1rem 2rem; background: linear-gradient(180deg, rgba(8,8,8,0.75), transparent); }
        .top :global(.brand) img { height: 46px; width: auto; display: block; }
        .top nav { display: flex; gap: 1.2rem; align-items: center; }
        .top nav :global(a) { color: ${CREAM}; text-decoration: none; font-size: 0.75rem; letter-spacing: 2px; text-transform: uppercase; }
        .top nav button { background: ${GOLD}; color: #111; border: none; border-radius: 40px; padding: 0.6rem 1.2rem; font-size: 0.72rem; letter-spacing: 2px; text-transform: uppercase; font-weight: 600; cursor: pointer; }
        .hero { position: relative; height: 88vh; min-height: 520px; overflow: hidden; display: flex; align-items: flex-end; }
        .hero > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transform: scale(1.04); animation: heroIn 2.4s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        @keyframes heroIn { to { transform: scale(1); } }
        .shade { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.15) 55%, transparent 75%), linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.15) 40%, rgba(11,11,11,0.96) 100%); }
        .hero-text { position: relative; max-width: 1200px; width: 100%; margin: 0 auto; padding: 0 2rem 4.5rem; }
        .kicker { font-size: 0.72rem; letter-spacing: 5px; text-transform: uppercase; color: ${GOLD}; font-weight: 600; }
        h1 { font-size: clamp(2.6rem, 6vw, 4.8rem); font-weight: 400; margin: 0.6rem 0 0.8rem; letter-spacing: 0.02em; }
        .hero-text p { max-width: 620px; color: rgba(245,240,225,0.8); line-height: 1.7; margin: 0 0 1rem; }
        .price { font-size: 0.78rem; letter-spacing: 2px; text-transform: uppercase; color: rgba(245,240,225,0.65); margin-bottom: 1.6rem; }
        .ctas { display: flex; gap: 0.8rem; flex-wrap: wrap; }
        .gold, .line { border-radius: 40px; padding: 0.95rem 1.8rem; font-size: 0.75rem; letter-spacing: 2px; text-transform: uppercase; font-weight: 600; cursor: pointer; text-decoration: none; display: inline-block; }
        .gold { background: ${GOLD}; color: #111; border: none; }
        .gold.small { padding: 0.7rem 1.2rem; font-size: 0.68rem; }
        .line { border: 1px solid rgba(245,240,225,0.35); color: ${CREAM}; }
        .wrap { max-width: 1200px; margin: 0 auto; padding: 4.5rem 2rem 0; }
        h2 { font-size: clamp(1.7rem, 3vw, 2.4rem); font-weight: 500; margin: 0 0 1.4rem; }
        .about { display: grid; grid-template-columns: 1.4fr 1fr; gap: 3rem; align-items: start; }
        .lead { font-size: 1.05rem; line-height: 1.85; color: rgba(245,240,225,0.78); margin: 0; }
        .facts { margin: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 1px; background: rgba(184,155,114,0.18); border: 1px solid rgba(184,155,114,0.18); border-radius: 14px; overflow: hidden; }
        .facts div { background: #101010; padding: 1.1rem 1.2rem; }
        dt { font-size: 0.62rem; letter-spacing: 2px; text-transform: uppercase; color: ${GOLD}; margin-bottom: 0.35rem; }
        dd { margin: 0; font-size: 0.95rem; }
        .note { color: rgba(245,240,225,0.5); font-size: 0.82rem; margin: -0.6rem 0 1.2rem; }
        .gallery { display: grid; grid-template-columns: repeat(4, 1fr); grid-auto-rows: 200px; gap: 0.7rem; }
        .ph { padding: 0; border: none; border-radius: 12px; overflow: hidden; cursor: zoom-in; background: #151515; }
        .ph.big { grid-column: span 2; grid-row: span 2; }
        .ph img { width: 100%; height: 100%; object-fit: cover; transition: transform 1.2s cubic-bezier(0.22,1,0.36,1); }
        .ph:hover img { transform: scale(1.06); }
        .units { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; margin-bottom: 1.6rem; }
        .unit { border: 1px solid rgba(184,155,114,0.18); border-radius: 14px; padding: 1.3rem; background: rgba(255,255,255,0.02); display: flex; flex-direction: column; gap: 1rem; }
        .unit h3 { margin: 0; font-size: 1.5rem; font-weight: 500; }
        .unit-note { font-size: 0.72rem; color: rgba(245,240,225,0.55); letter-spacing: 1px; }
        .unit ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 0.4rem; flex: 1; }
        .unit li { display: flex; justify-content: space-between; font-size: 0.88rem; color: rgba(245,240,225,0.75); border-bottom: 1px dashed rgba(245,240,225,0.08); padding-bottom: 0.4rem; }
        .unit li strong { color: ${GOLD}; font-weight: 600; }
        .two { display: grid; grid-template-columns: 1fr 1fr; gap: 3rem; }
        .amen { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.6rem; color: rgba(245,240,225,0.75); font-size: 0.92rem; }
        .amen li::before { content: ""; display: inline-block; width: 14px; height: 1px; background: ${GOLD}; margin-right: 0.7rem; vertical-align: middle; }
        .amen :global(a) { color: ${GOLD}; }
        .others { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; }
        .others :global(.other) { position: relative; display: block; height: 240px; border-radius: 14px; overflow: hidden; text-decoration: none; color: ${CREAM}; }
        .others :global(.other img) { width: 100%; height: 100%; object-fit: cover; transition: transform 1.2s cubic-bezier(0.22,1,0.36,1); }
        .others :global(.other:hover img) { transform: scale(1.06); }
        .others :global(.other)::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.85)); }
        .others :global(.o-name) { position: absolute; left: 1.1rem; bottom: 2.2rem; z-index: 1; font-family: var(--font-display); font-size: 1.4rem; }
        .others :global(.o-price) { position: absolute; left: 1.1rem; bottom: 1rem; z-index: 1; font-size: 0.7rem; letter-spacing: 2px; text-transform: uppercase; color: rgba(245,240,225,0.65); }
        .foot { max-width: 1200px; margin: 5rem auto 0; padding: 2rem; border-top: 1px solid rgba(245,240,225,0.06); display: flex; justify-content: space-between; gap: 1rem; flex-wrap: wrap; font-size: 0.78rem; color: rgba(245,240,225,0.45); }
        .foot :global(a), .foot a { color: rgba(245,240,225,0.7); text-decoration: none; }
        .lightbox { position: fixed; inset: 0; z-index: 10003; background: rgba(0,0,0,0.92); display: flex; align-items: center; justify-content: center; padding: 2rem; cursor: zoom-out; }
        .lightbox img { max-width: 100%; max-height: 100%; border-radius: 8px; }
        .lightbox button { position: absolute; top: 1.2rem; right: 1.4rem; background: none; border: none; color: ${CREAM}; font-size: 1.4rem; cursor: pointer; }
        @media (max-width: 860px) {
          .about, .two { grid-template-columns: 1fr; gap: 2rem; }
          .gallery { grid-template-columns: repeat(2, 1fr); grid-auto-rows: 150px; }
          .top { padding: 0.8rem 1.1rem; }
          .top nav :global(a) { display: none; }
          .wrap { padding: 3.2rem 1.2rem 0; }
          .hero-text { padding: 0 1.2rem 3rem; }
        }
        @media (prefers-reduced-motion: reduce) {
          .hero > img { animation: none; transform: none; }
        }
      `}</style>
    </>
  );
}
