import Head from "next/head";
import type { FormEvent } from "react";
import s from "../styles/Home.module.css";
import { resort, stays, lowestPrice, highestPrice, rupees, waLink, goodToKnow, villaAmenities, activities } from "../lib/resort";

const fullAddress = `${resort.address.line1}, ${resort.address.city}, ${resort.address.state} ${resort.address.pin}`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Resort",
  name: resort.name,
  url: resort.siteUrl,
  telephone: resort.phoneIntl,
  email: resort.email,
  sameAs: [resort.instagram],
  checkinTime: "14:00",
  checkoutTime: "12:00",
  amenityFeature: villaAmenities.map((a) => ({ "@type": "LocationFeatureSpecification", name: a, value: true })),
  image: `${resort.siteUrl}/img/river-sunset.jpg`,
  priceRange: `${rupees(lowestPrice)} - ${rupees(highestPrice)}`,
  address: {
    "@type": "PostalAddress",
    streetAddress: resort.address.line1,
    addressLocality: resort.address.city,
    addressRegion: resort.address.state,
    postalCode: resort.address.pin,
    addressCountry: "IN",
  },
  containsPlace: {
    "@type": "Restaurant",
    name: `${resort.restaurant} Restaurant`,
    telephone: resort.phoneIntl,
    servesCuisine: ["Indian", "Assamese"],
  },
};

function sendEnquiry(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  const f = new FormData(e.currentTarget);
  const lines = [
    "Hello Aroohan, I would like to book a stay.",
    `Check-in: ${f.get("checkin") || "-"}`,
    `Check-out: ${f.get("checkout") || "-"}`,
    `Guests: ${f.get("guests") || "-"}`,
    `Stay: ${f.get("stay") || "Any"}`,
  ];
  window.open(waLink(lines.join("\n")), "_blank", "noopener");
}

export default function Home() {
  return (
    <>
      <Head>
        <title>Aroohan Serenity Resort, Chandrapur, Guwahati | Riverside villas and Arowana restaurant</title>
        <meta
          name="description"
          content={`Villas on the Brahmaputra at Chandrapur, 20 km from Guwahati, from ${rupees(lowestPrice)} a night with breakfast. Arowana restaurant on a reclaimed ship, farm tours, kayaking, and weddings and events. Book on WhatsApp or online.`}
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#1E3B2F" />
        <link rel="canonical" href={resort.siteUrl} />
        <link rel="icon" href="/img/logo-gold.png" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Aroohan Serenity Resort, Guwahati" />
        <meta property="og:description" content="Villas on the Brahmaputra, 20 km from Guwahati, with Arowana, our restaurant on a reclaimed ship." />
        <meta property="og:image" content={`${resort.siteUrl}/img/river-sunset.jpg`} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </Head>

      <div className={s.page}>
        <header className={s.header}>
          <a href="#top" className={s.brand} aria-label="Aroohan Serenity Resort, back to top">
            <img src="/img/logo-gold.png" alt="" width={68} height={48} />
            <span>Aroohan</span>
          </a>
          <nav className={s.nav} aria-label="Sections">
            <a href="#stay">Stay</a>
            <a href="#arowana">Arowana</a>
            <a href="#events">Events</a>
            <a href="#visit">Visit</a>
          </nav>
          <div className={s.headerActions}>
            <a className={s.linkBtn} href={`tel:${resort.phoneIntl}`}>Call {resort.phoneDisplay}</a>
            <a className={s.linkBtn} href={resort.bookingUrl} target="_blank" rel="noopener">
              Book online
            </a>
            <a className={s.btnSmall} href={waLink("Hello Aroohan, I would like to know about rooms and prices.")} target="_blank" rel="noopener">
              WhatsApp
            </a>
          </div>
        </header>

        <main id="top">
          <section className={s.hero}>
            <picture>
              <source srcSet="/img/river-sunset.webp" type="image/webp" />
              <img
                className={s.heroImg}
                src="/img/river-sunset.jpg"
                alt="Aroohan's villas on a wooded hill above the Brahmaputra at sunset"
                fetchPriority="high"
              />
            </picture>
            <div className={s.heroText}>
              <h1>Stay above the Brahmaputra.</h1>
              <p>
                Villas on two hillocks at Chandrapur, 20 km from Guwahati. Three farms, two ponds, river views from your
                balcony, and Arowana, our restaurant on a reclaimed ship.
              </p>
              <p className={s.from}>
                From <strong>{rupees(lowestPrice)}</strong> a night, with breakfast
              </p>
            </div>
          </section>

          <section className={s.enquiry} aria-labelledby="enquiry-title">
            <div className={s.band} aria-hidden="true" />
            <h2 id="enquiry-title">Check dates</h2>
            <p className={s.muted}>Send your dates on WhatsApp. We reply with what is free and the price.</p>
            <form className={s.form} onSubmit={sendEnquiry} data-wa-form>
              <label>
                Check-in
                <input type="date" name="checkin" required />
              </label>
              <label>
                Check-out
                <input type="date" name="checkout" required />
              </label>
              <label>
                Guests
                <select name="guests" defaultValue="2">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                  <option value="More than 6">More than 6</option>
                </select>
              </label>
              <label>
                Stay
                <select name="stay" defaultValue="Any">
                  <option value="Any">Any</option>
                  {stays.map((st) => (
                    <option key={st.id} value={st.name}>
                      {st.name}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" className={s.btn}>
                Send on WhatsApp
              </button>
            </form>
            <p className={s.altBook}>
              Prefer to book and pay yourself?{" "}
              <a href={resort.bookingUrl} target="_blank" rel="noopener">
                Book online
              </a>
            </p>
          </section>

          <section className={s.season} aria-labelledby="season-title">
            <div>
              <h2 id="season-title">New Year&rsquo;s Eve by the river</h2>
              <p>
                Spend 31 December at Aroohan with a stay and New Year&rsquo;s Eve dinner at Arowana. Packages for couples and
                families. With only a few villas, they fill early.
              </p>
            </div>
            <a
              className={s.btnLight}
              href={waLink("Hello Aroohan, please send me the New Year's Eve package details and price.")}
              target="_blank"
              rel="noopener"
            >
              Ask for the New Year package
            </a>
          </section>

          <section id="stay" className={s.stay} aria-labelledby="stay-title">
            <div className={s.sectionHead}>
              <h2 id="stay-title">Villas and rooms</h2>
              <p className={s.muted}>
                Prices are per night for the whole room or villa. Holiday dates can differ, so we confirm the price when
                you book.
              </p>
            </div>

            <div className={s.stayLayout}>
              <figure className={s.stayPhoto}>
                <picture>
                  <source srcSet="/img/cliff-villas.webp" type="image/webp" />
                  <img
                    src="/img/cliff-villas.jpg"
                    alt="Aerial view of two Aroohan villas among trees on a rocky point in the river"
                    loading="lazy"
                  />
                </picture>
                <figcaption>Villas on the rocky point, seen from above</figcaption>
              </figure>

              <ul className={s.rates}>
                {stays.map((st) => (
                  <li key={st.id} className={s.rateItem}>
                    <div className={s.rateHead}>
                      <h3>{st.name}</h3>
                      <p>{st.summary}</p>
                    </div>
                    <table className={s.rateTable}>
                      <caption className={s.srOnly}>{st.name} prices per night</caption>
                      <tbody>
                        {st.units.map((u) => (
                          <tr key={u.label}>
                            <th scope="row">{u.label}</th>
                            <td>
                              {u.rates.map((r) => (
                                <span key={r.guests} className={s.price}>
                                  <strong>{rupees(r.price)}</strong> for {r.guests}
                                </span>
                              ))}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <a
                      className={s.textLink}
                      href={waLink(`Hello Aroohan, is a ${st.name} free on my dates? Check-in: , Check-out: , Guests: `)}
                      target="_blank"
                      rel="noopener"
                    >
                      Ask about {st.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className={s.facts}>
              <div>
                <h3>Good to know</h3>
                <ul>
                  {goodToKnow.map((g) => (
                    <li key={g}>{g}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>In the villas</h3>
                <ul className={s.amenities}>
                  {villaAmenities.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section id="arowana" className={s.arowana} aria-labelledby="arowana-title">
            <p className={s.arowanaKicker}>Our restaurant on the river</p>
            <h2 id="arowana-title" className={s.arowanaName}>
              Arowana
            </h2>
            <div className={s.arowanaBody}>
              <p>
                Arowana is built on a reclaimed ship on the Brahmaputra. We serve Indian and local Assamese food, indoors or
                out on deck, with the river all around. Keep watching the water: Gangetic dolphins come by.
              </p>
              <p>
                It seats {resort.restaurantSeats} and is open to everyone, not only resort guests. Come out of the city for a
                long lunch, bring the family on a Sunday, or book the whole place for a birthday or an office party. Staying
                guests can also order meals to their villa.
              </p>
              <div className={s.actions}>
                <a
                  className={s.btnGold}
                  href={waLink("Hello Arowana, I would like to book a table. Date: , Time: , People: ")}
                  target="_blank"
                  rel="noopener"
                >
                  Book a table
                </a>
                <a
                  className={s.btnGhost}
                  href={waLink("Hello Arowana, I would like to plan a party. Date: , People: , Occasion: ")}
                  target="_blank"
                  rel="noopener"
                >
                  Plan a party
                </a>
              </div>
            </div>
          </section>

          <section className={s.todo} aria-labelledby="todo-title">
            <h2 id="todo-title" className={s.sectionTitle}>
              While you are here
            </h2>
            <div className={s.mosaic}>
              <figure className={s.tall}>
                <picture>
                  <source srcSet="/img/kayaking.webp" type="image/webp" />
                  <img src="/img/kayaking.jpg" alt="A guest kayaking on calm water at dusk" loading="lazy" />
                </picture>
                <figcaption>
                  <strong>Kayaking</strong> on still water in the evening
                </figcaption>
              </figure>
              <figure>
                <picture>
                  <source srcSet="/img/pond-boat.webp" type="image/webp" />
                  <img src="/img/pond-boat.jpg" alt="A wooden boat on a green pond below tall trees" loading="lazy" />
                </picture>
                <figcaption>
                  <strong>The pond</strong> under the trees
                </figcaption>
              </figure>
              <div className={s.activityList}>
                <ul>
                  {activities.map((a) => (
                    <li key={a.name}>
                      <strong>{a.name}</strong> {a.note}
                    </li>
                  ))}
                </ul>
                <p className={s.muted}>Pobitora Wildlife Sanctuary, home of the one-horned rhino, is about 30 minutes away by car.</p>
              </div>
            </div>
          </section>

          <section id="events" className={s.events} aria-labelledby="events-title">
            <figure className={s.eventsPhoto}>
              <picture>
                <source srcSet="/img/riverside-wedding.webp" type="image/webp" />
                <img
                  src="/img/riverside-wedding.jpg"
                  alt="A wedding ceremony set up on the riverside lawn, with white drapes and chairs"
                  loading="lazy"
                />
              </picture>
            </figure>
            <div className={s.eventsText}>
              <h2 id="events-title">Weddings and events by the river</h2>
              <p>
                Hold your celebration on the riverside lawn among the teak trees, or in our Mongolian yurt. Food comes from
                Arowana, and your family can stay in the villas.
              </p>
              <ul className={s.eventTypes}>
                <li>
                  <strong>Destination weddings</strong> ceremony, reception and stays in one package
                </li>
                <li>
                  <strong>Family occasions</strong> birthdays, anniversaries, reunions and holiday get-togethers
                </li>
                <li>
                  <strong>Company events</strong> conferences, team outings and retreats
                </li>
              </ul>
              <a
                className={s.btn}
                href={waLink("Hello Aroohan, I would like to plan an event. Type: , Date: , Guests: ")}
                target="_blank"
                rel="noopener"
              >
                Plan an event
              </a>
            </div>
          </section>

          <section id="visit" className={s.visit} aria-labelledby="visit-title">
            <div className={s.visitText}>
              <h2 id="visit-title">Find us</h2>
              <p className={s.muted}>On the banks of the Brahmaputra, about 20 km from Guwahati.</p>
              <address>
                {resort.name}
                <br />
                {resort.address.line1}
                <br />
                {resort.address.city}, {resort.address.state} {resort.address.pin}
              </address>
              <ul className={s.contactList}>
                <li>
                  <span>Phone</span>
                  <a href={`tel:${resort.phoneIntl}`}>{resort.phoneDisplay}</a>
                </li>
                <li>
                  <span>WhatsApp</span>
                  <a href={waLink("Hello Aroohan")} target="_blank" rel="noopener">
                    {resort.phoneDisplay}
                  </a>
                </li>
                <li>
                  <span>Toll-free</span>
                  <a href={`tel:${resort.tollFreeTel}`}>{resort.tollFreeDisplay}</a>
                </li>
                <li>
                  <span>Email</span>
                  <a href={`mailto:${resort.email}`}>{resort.email}</a>
                </li>
              </ul>
              <a className={s.btn} href={resort.mapsLink} target="_blank" rel="noopener">
                Get directions
              </a>
            </div>
            <iframe
              className={s.map}
              title={`Map showing ${resort.name}, ${fullAddress}`}
              src={resort.mapsEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </section>
        </main>

        <footer className={s.footer}>
          <div className={s.band} aria-hidden="true" />
          <div className={s.footerInner}>
            <img src="/img/logo-white.png" alt="Aroohan, A Serenity Park" width={120} height={85} loading="lazy" />
            <p>
              {fullAddress}
              <br />
              <a href={`tel:${resort.phoneIntl}`}>{resort.phoneDisplay}</a>
              <br />
              <a href={`mailto:${resort.email}`}>{resort.email}</a>
              <br />
              <a href={resort.instagram} target="_blank" rel="noopener">
                Instagram
              </a>
            </p>
            <p className={s.copy}>&copy; {new Date().getFullYear()} {resort.name}</p>
          </div>
        </footer>

        <div className={s.mobileBar}>
          <a href={`tel:${resort.phoneIntl}`}>Call</a>
          <a href={waLink("Hello Aroohan, I would like to know about rooms and prices.")} target="_blank" rel="noopener">
            WhatsApp
          </a>
        </div>
      </div>

      <style jsx global>{`
        html,
        body {
          background: #f2f4f0;
          color: #17231d;
          overflow-x: clip;
          scroll-behavior: smooth;
        }
        @media (prefers-reduced-motion: reduce) {
          html {
            scroll-behavior: auto;
          }
        }
      `}</style>
    </>
  );
}
