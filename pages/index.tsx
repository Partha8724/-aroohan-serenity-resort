import Head from "next/head";
import { useState } from "react";
import { CustomCursor } from "../components/ui/CustomCursor";
import { Preloader } from "../components/ui/Preloader";
import { Navbar } from "../components/ui/Navbar";
import { HeroScene } from "../components/3d/HeroScene";
import { RoomExplorer } from "../components/3d/RoomExplorer";
import { BookingWidget } from "../components/ui/BookingWidget";
import { GSAPSection } from "../components/animations/GSAPSection";
import { ParallaxLayer } from "../components/animations/ParallaxLayer";
import { MagneticButton } from "../components/ui/MagneticButton";
import { FeedbackModal } from "../components/ui/FeedbackModal";
import { BookingWizard } from "../components/ui/BookingWizard";
import { EventsSection } from "../components/ui/EventsSection";
import { AppleScroll } from "../components/animations/AppleScroll";
import { GuestReviews } from "../components/ui/GuestReviews";
import { EnquiryTracker } from "../components/ui/EnquiryTracker";
import { DayMood } from "../components/ui/DayMood";
import { TodayAtAroohan } from "../components/ui/TodayAtAroohan";
import { HeadingReveal } from "../components/ui/HeadingReveal";
import { Ornament } from "../components/ui/Ornament";
import { StickyReserve } from "../components/ui/StickyReserve";
import { PhotoReveal } from "../components/ui/PhotoReveal";
import { RiverDolphin } from "../components/ui/RiverDolphin";
import { Magnetic } from "../components/ui/Magnetic";
import { resort as RESORT } from "../lib/resort";
import { ROOM_CATALOG as CATALOG, ROOM_AMENITIES as AMENITIES } from "../lib/roomCatalog";
import { resort, waLink } from "../lib/resort";
import { ROOM_CATALOG, inr } from "../lib/roomCatalog";

const lowest = Math.min(...ROOM_CATALOG.map((r) => r.price));

export default function Home() {
  const [modalData, setModalData] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: "success" | "schedule" | "info";
  }>({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
  });

  const [wizardData, setWizardData] = useState<{
    isOpen: boolean;
    checkIn?: string;
    checkOut?: string;
    guests?: string;
    roomType?: string;
    unit?: string;
  }>({
    isOpen: false,
  });

  const triggerReserveModal = () => {
    setWizardData({ isOpen: true, guests: "2" });
  };

  return (
    <>
      <Head>
        <title>Aroohan Serenity Resort | Riverside Villas on the Brahmaputra, Guwahati</title>
        <meta
          name="description"
          content={`Aroohan Serenity Resort, Chandrapur, 20 km from Guwahati, on the banks of the Brahmaputra. Villas from ${inr(lowest)} a night incl. GST and breakfast, Arowana restaurant on a reclaimed ship, farm tours, kayaking, weddings and events.`}
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/img/logo-gold.png" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Aroohan Serenity Resort, Guwahati" />
        <meta property="og:description" content="Rooms and villas among the teak trees on the banks of the Brahmaputra at Chandrapur, 20 km from Guwahati." />
        <meta property="og:image" content={`${RESORT.siteUrl}/img/river-sunset.jpg`} />
        <meta property="og:url" content={RESORT.siteUrl} />
        <meta name="twitter:card" content="summary_large_image" />
        <link rel="canonical" href={RESORT.siteUrl} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Resort",
              name: RESORT.name,
              url: RESORT.siteUrl,
              image: [`${RESORT.siteUrl}/img/river-sunset.jpg`, `${RESORT.siteUrl}/img/rooms/resort-aerial.jpg`],
              telephone: RESORT.phoneIntl,
              email: RESORT.email,
              address: {
                "@type": "PostalAddress",
                streetAddress: RESORT.address.line1,
                addressLocality: RESORT.address.city,
                addressRegion: RESORT.address.state,
                postalCode: RESORT.address.pin,
                addressCountry: "IN",
              },
              checkinTime: "14:00",
              checkoutTime: "12:00",
              priceRange: `₹${Math.min(...CATALOG.map((r) => r.price)).toLocaleString("en-IN")} and up per night`,
              amenityFeature: AMENITIES.map((a) => ({ "@type": "LocationFeatureSpecification", name: a, value: true })),
              sameAs: [RESORT.instagram],
            }),
          }}
        />
        {/* Fonts are served from this site: see the @font-face rules in styles/globals.css */}
        <link rel="preload" href="/fonts/cormorant-garamond-latin-400-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/inter-latin-400-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </Head>

      {/* Premium UI overlays */}
      <div id="scroll-progress" />
      <Preloader />
      <CustomCursor />
      <Navbar onReserveClick={triggerReserveModal} />

      <EnquiryTracker />
      <HeadingReveal />
      <StickyReserve onReserve={triggerReserveModal} />
      <PhotoReveal />
      <Magnetic />
      <main className="site-main" style={{ minHeight: "100vh", position: "relative" }}>
        <AppleScroll />
        
        {/* HERO SECTION: The Grand Arrival */}
        <section
          id="home"
          style={{
            position: "relative",
            height: "100vh",
            width: "100vw",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            overflow: "hidden",
            padding: "0 2rem",
          }}
        >
          {/* Background Hero Video */}
          <video
            autoPlay
            loop
            muted
            playsInline
            poster="/images/pic-1.jpg"
            className="hero-video"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              zIndex: 0,
            }}
          >
            <source src="/videos/hero.mp4.mp4" type="video/mp4" />
          </video>

          {/* Dark Overlay for Video Readability */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              background: "linear-gradient(to bottom, rgba(17, 17, 17, 0.4) 0%, rgba(17, 17, 17, 0.85) 100%)",
              zIndex: 0,
            }}
          />

          {/* Light that follows the time of day at the resort */}
          <DayMood />

          {/* Background 3D Particle Scene */}
          <HeroScene />

          <GSAPSection
            className="hero-content"
            style={{
              position: "relative",
              zIndex: 1,
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "1.5rem",
              marginTop: "4rem",
            }}
          >
            <span
              className="fade-in-up"
              style={{
                fontSize: "0.85rem",
                letterSpacing: "8px",
                color: "#b89b72",
                fontWeight: 500,
                textTransform: "uppercase",
              }}
            >
              On the Banks of the Brahmaputra
            </span>
            
            <h1
              className="fade-in-up"
              style={{
                fontSize: "clamp(2.5rem, 6vw, 5rem)",
                fontWeight: 300,
                letterSpacing: "4px",
                lineHeight: "1.1",
                textTransform: "uppercase",
                color: "#f5f0e1",
                margin: 0,
                maxWidth: "900px",
              }}
            >
              Redefining <span style={{ fontStyle: "italic", color: "#b89b72" }}>Serenity</span>
            </h1>

            <p
              className="fade-in-up"
              style={{
                fontSize: "1rem",
                color: "rgba(245, 240, 225, 0.7)",
                maxWidth: "600px",
                lineHeight: "1.7",
                margin: "0 0 2rem 0",
              }}
            >
              Rooms and villas among the teak at Chandrapur, 20 km from Guwahati, with three farms, two ponds, two hillocks, and Arowana, our restaurant on a reclaimed ship.
            </p>

            <div className="fade-in-up">
              <TodayAtAroohan />
            </div>

            {/* Glassmorphic Booking Widget */}
            <div className="fade-in-up" id="booking" style={{ width: "100%", display: "flex", justifyContent: "center" }}>
              <BookingWidget
                onCheckAvailability={(details) =>
                  setWizardData({
                    isOpen: true,
                    checkIn: details.checkIn,
                    checkOut: details.checkOut,
                    guests: details.guests,
                  })
                }
              />
            </div>
          </GSAPSection>
        </section>

        {/* EXPERIENCE SECTION: Parallax Journey */}
        <section
          id="experience"
          className="apple-section"
          style={{
            padding: "8rem 2rem",
            position: "relative",
            zIndex: 2,
            backgroundColor: "#0d0d0d",
            overflow: "hidden",
          }}
        >
          <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
            <GSAPSection className="experience-header" style={{ marginBottom: "6rem" }}>
              <span
                className="fade-in-up"
                style={{
                  fontSize: "0.75rem",
                  letterSpacing: "4px",
                  color: "#b89b72",
                  fontWeight: 600,
                  textTransform: "uppercase",
                }}
              >
                <span className="chapter-n">01</span>The Resort
              </span>
              <h2
                className="apple-words"
                style={{
                  fontSize: "clamp(2rem, 4vw, 3.2rem)",
                  fontWeight: 300,
                  letterSpacing: "2px",
                  color: "#f5f0e1",
                  margin: "1rem 0 0 0",
                  textTransform: "uppercase",
                }}
              >
                Life by the River
              </h2>
              <div className="line-reveal" style={{ height: "1px", backgroundColor: "#b89b72", marginTop: "1.5rem", opacity: 0.3 }} />
              <p
                className="apple-highlight"
                style={{
                  fontSize: "clamp(1.4rem, 3.2vw, 2.4rem)",
                  fontWeight: 300,
                  lineHeight: 1.35,
                  color: "#f5f0e1",
                  maxWidth: "900px",
                  margin: "2.5rem 0 0",
                }}
              >
                Three farms. Two ponds. Two hillocks. One great river. Wake up to the Brahmaputra, eat from our own farms, and watch for
                Gangetic dolphins from Arowana.
              </p>
            </GSAPSection>

            {/* Parallax Grid Layout wrapped in GSAPSection for zoom activations */}
            <GSAPSection>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                  gap: "4rem",
                  alignItems: "center",
                }}
              >
                {/* Left Column: Lake Boat card */}
                <ParallaxLayer speed={-0.12}>
                  <div
                    className="glass card-hover-effect"
                    onClick={() =>
                      setModalData({
                        isOpen: true,
                        title: "Farms, Ponds & Hillocks",
                        message: "Aroohan stands on the banks of the Brahmaputra at Chandrapur, about 20 km from Guwahati, on the site of a former brick works.\n\nThe resort has three farms, two ponds and two hillocks. Take a farm tour of our organic poultry, piggery, fisheries and vegetable gardens, go kayaking, fishing (for staying guests), bird watching or cycling, and end the day with a barbecue made from our own produce.\n\nChildren have a playground and board games. Pobitora Wildlife Sanctuary is about 30 minutes away by car.",
                        type: "info",
                      })
                    }
                    style={{
                      borderRadius: "16px",
                      overflow: "hidden",
                      border: "1px solid rgba(184, 155, 114, 0.15)",
                      display: "flex",
                      flexDirection: "column",
                      position: "relative",
                      boxShadow: "0 20px 40px rgba(0,0,0,0.3)",
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ height: "300px", width: "100%", position: "relative", overflow: "hidden" }}>
                      <img
                        className="zoom-in-bg"
                        src="/images/gal-1.jpg" loading="lazy" decoding="async"
                        alt="Kayaking at Aroohan Serenity Resort"
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    </div>
                    <div style={{ padding: "2.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
                      <h3
                        style={{
                          color: "#f5f0e1",
                          fontFamily: "var(--font-family)",
                          fontSize: "1.6rem",
                          fontWeight: 400,
                          margin: 0,
                        }}
                      >
                        Farms, Ponds & Hillocks
                      </h3>
                      <p style={{ color: "rgba(245, 240, 225, 0.6)", fontSize: "0.95rem", lineHeight: "1.8", margin: 0 }}>
                        Three farms, two ponds and two hillocks by the Brahmaputra. Kayaking, fishing, bird watching, cycling, farm tours and a playground for the children.
                      </p>
                    </div>
                  </div>
                </ParallaxLayer>

                {/* Right Column: Wedding / Event card */}
                <ParallaxLayer speed={0.08}>
                  <div
                    className="glass card-hover-effect"
                    onClick={() =>
                      setModalData({
                        isOpen: true,
                        title: "Weddings & Events",
                        message: "Destination weddings: ceremony and reception as an all-inclusive package, with stays for your family.\n\nPrivate events: birthdays, anniversaries, family reunions and holiday get-togethers, with catering and decoration planned for you.\n\nCorporate events: conferences, team building and business retreats.\n\nVenues include the riverside lawn among the teak trees and our Mongolian yurt.\n\nCall " + resort.phoneDisplay + " or message us on WhatsApp to plan your event.",
                        type: "info",
                      })
                    }
                    style={{
                      borderRadius: "16px",
                      overflow: "hidden",
                      border: "1px solid rgba(184, 155, 114, 0.15)",
                      display: "flex",
                      flexDirection: "column",
                      position: "relative",
                      boxShadow: "0 20px 40px rgba(0,0,0,0.3)",
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ height: "300px", width: "100%", position: "relative", overflow: "hidden" }}>
                      <img
                        className="zoom-in-bg"
                        src="/images/gal-2.jpg" loading="lazy" decoding="async"
                        alt="Wedding ceremony on the riverside lawn at Aroohan"
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    </div>
                    <div style={{ padding: "2.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
                      <h3
                        style={{
                          color: "#f5f0e1",
                          fontSize: "1.6rem",
                          fontWeight: 400,
                          margin: 0,
                        }}
                      >
                        Weddings & Events
                      </h3>
                      <p style={{ color: "rgba(245, 240, 225, 0.6)", fontSize: "0.95rem", lineHeight: "1.8", margin: 0 }}>
                        Destination weddings, birthdays, anniversaries and company events on the riverside lawn among the teak trees, or in our Mongolian yurt.
                      </p>
                    </div>
                  </div>
                </ParallaxLayer>
              </div>
            </GSAPSection>

            {/* Infinity pool */}
            <div className="exp-head">
              <span className="exp-kicker">Infinity Pool</span>
              <p className="exp-intro">A pool that runs into the Brahmaputra.</p>
            </div>
            <div className="pool-row">
              <figure className="exp-tile">
                <img src="/img/rooms/pool-infinity-river.jpg" alt="Infinity pool overlooking the Brahmaputra at Aroohan Serenity Resort" loading="lazy" style={{ objectPosition: "50% 60%" }} />
                <figcaption>
                  <h3>The Infinity Pool</h3>
                  <span>Swim at the edge of the hill, with the river and its sandbanks stretching out below.</span>
                </figcaption>
              </figure>
              <figure className="exp-tile">
                <img src="/img/rooms/pool-swim-up-bar.jpg" alt="Swim-up bar in the infinity pool at Aroohan Serenity Resort" loading="lazy" style={{ objectPosition: "50% 55%" }} />
                <figcaption>
                  <h3>Pool Bar</h3>
                  <span>A swim-up bar under its own roof, right in the water.</span>
                </figcaption>
              </figure>
            </div>

            {/* Experiences: four editorial tiles */}
            <div className="exp-head">
              <span className="exp-kicker">Experiences</span>
              <p className="exp-intro">Slow days, shaped by the river.</p>
            </div>
            <div className="exp-row">
              {[
                { src: "/img/kayaking.jpg", pos: "50% 88%", title: "Kayaking", note: "Paddle the pond in the quiet of the morning." },
                { src: "/img/pond-boat.jpg", pos: "50% 70%", title: "The Ponds", note: "Two ponds under the trees, with fishing for staying guests." },
                { src: "/img/river-sunset.jpg", pos: "50% 50%", title: "River Sunsets", note: "Evenings end on the banks of the Brahmaputra." },
                { src: "/img/events/resort-aerial-green.jpg", pos: "50% 50%", title: "Hillocks & Teak", note: "Bird watching, cycling and farm walks across the grounds." },
              ].map((x) => (
                <figure key={x.title} className="exp-tile">
                  <img src={x.src} alt={`${x.title} at Aroohan Serenity Resort`} loading="lazy" style={{ objectPosition: x.pos }} />
                  <figcaption>
                    <h3>{x.title}</h3>
                    <span>{x.note}</span>
                  </figcaption>
                </figure>
              ))}
            </div>

            {/* A suggested day, morning to night */}
          </div>
        </section>

        <Ornament />

        {/* SUITES SECTION: 3D Room Explorer */}
        <section
          id="suites"
          style={{
            padding: "8rem 2rem",
            backgroundColor: "#111111",
            position: "relative",
            zIndex: 2,
            overflow: "hidden",
          }}
        >
          {/* Deep Parallax Background of cottages aerial */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              backgroundImage: "url('/images/gal-3.jpg')",
              backgroundSize: "cover",
              backgroundPosition: "center",
              opacity: 0.08,
              filter: "blur(4px)",
              pointerEvents: "none",
            }}
          />

          <div style={{ maxWidth: "1200px", margin: "0 auto", position: "relative", zIndex: 1 }}>
            <GSAPSection className="suites-header" style={{ textAlign: "center", marginBottom: "4rem" }}>
              <span
                className="fade-in-up"
                style={{
                  fontSize: "0.75rem",
                  letterSpacing: "4px",
                  color: "#b89b72",
                  fontWeight: 600,
                  textTransform: "uppercase",
                }}
              >
                <span className="chapter-n">02</span>Rooms & Villas
              </span>
              <h2
                className="apple-words"
                style={{
                  fontSize: "clamp(2rem, 4vw, 3.2rem)",
                  fontWeight: 300,
                  letterSpacing: "2px",
                  color: "#f5f0e1",
                  margin: "1rem 0 0 0",
                  textTransform: "uppercase",
                }}
              >
                Stay by the River
              </h2>
              <div className="line-reveal" style={{ height: "1px", backgroundColor: "#b89b72", width: "100%", maxWidth: "200px", margin: "1.5rem auto 0 auto", opacity: 0.3 }} />
              <p
                className="fade-in-up"
                style={{
                  color: "rgba(245, 240, 225, 0.5)",
                  fontSize: "0.95rem",
                  marginTop: "1rem",
                }}
              >
                Eight rooms and six villas among the teak trees on the banks of the Brahmaputra. Breakfast is always included.
              </p>
            </GSAPSection>

            {/* Room Explorer 3D Carousel & 360 viewer */}
            <RoomExplorer
              onBookNow={(roomType, unit) => {
                setWizardData({ isOpen: true, guests: "2", roomType, unit });
              }}
            />
          </div>
        </section>

        <Ornament />

        {/* WELLNESS SECTION: Luxury Details */}
        <section
          id="arowana"
          className="apple-section"
          style={{
            padding: "8rem 2rem",
            backgroundColor: "#0d0d0d",
            position: "relative",
            zIndex: 2,
            overflow: "hidden",
          }}
        >
          <div style={{ maxWidth: "1200px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "6rem", alignItems: "center" }}>
            
            <GSAPSection className="wellness-left">
              <span
                className="fade-in-up"
                style={{
                  fontSize: "0.75rem",
                  letterSpacing: "4px",
                  color: "#b89b72",
                  fontWeight: 600,
                  textTransform: "uppercase",
                }}
              >
                <span className="chapter-n">03</span>Our Restaurant
              </span>
              <h2
                className="apple-words"
                style={{
                  fontSize: "2.6rem",
                  fontWeight: 300,
                  color: "#f5f0e1",
                  margin: "1rem 0 1.5rem 0",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                }}
              >
                Arowana
              </h2>
              <div className="line-reveal" style={{ height: "1px", backgroundColor: "#b89b72", marginTop: "1.5rem", opacity: 0.3 }} />
              <p className="fade-in-up" style={{ color: "rgba(245, 240, 225, 0.6)", lineHeight: "1.8", marginBottom: "2rem" }}>
                Arowana is built on a reclaimed ship on the Brahmaputra. Enjoy Indian and local Assamese food indoors or out on deck, with river views and, if you are lucky, Gangetic dolphins. Open to everyone, not only resort guests, with in-room dining for staying guests.
              </p>
              
              <div className="fade-in-up">
                <MagneticButton data-cursor="Book">
                  <a
                    className="button"
                    href={waLink("Hello Arowana, I would like to book a table. Date: , Time: , Number of people: ")}
                    target="_blank"
                    rel="noopener"
                    style={{ display: "inline-block", textDecoration: "none", borderRadius: "50px", padding: "1rem 2.5rem", fontSize: "0.85rem", letterSpacing: "2px", textTransform: "uppercase" }}
                  >
                    Book a Table
                  </a>
                </MagneticButton>
              </div>

              <figure className="fade-in-up arowana-still">
                <img
                  src="/img/restaurant/arowana-kash-flowers.jpg"
                  loading="lazy"
                  decoding="async"
                  alt="Arowana, our ship restaurant, seen across white kash flowers by the Brahmaputra"
                />
              </figure>
            </GSAPSection>

            <GSAPSection style={{ width: "100%", height: "100%" }}>
              <ParallaxLayer speed={0.05} className="wellness-right">
                <div
                  className="glass"
                  style={{
                    border: "1px solid rgba(184, 155, 114, 0.2)",
                    borderRadius: "16px",
                    overflow: "hidden",
                    boxShadow: "0 25px 50px rgba(0,0,0,0.3)",
                  }}
                >
                  <div style={{ aspectRatio: "3 / 2", width: "100%", position: "relative", overflow: "hidden" }}>
                    <img
                      src="/img/rooms/resort-aerial.jpg" loading="lazy" decoding="async"
                      alt="Arowana, our restaurant on a reclaimed ship, beside the villas on the Brahmaputra"
                      style={{ display: "block", width: "100%", height: "100%", aspectRatio: "3 / 2", objectFit: "cover", objectPosition: "50% 50%" }}
                    />
                  </div>
                  <div style={{ padding: "3rem 2.5rem" }}>
                    <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                      {[
                        {
                          time: "Morning",
                          title: "Farm Tour",
                          desc: "Walk through our organic poultry farm, piggery, fisheries and vegetable gardens, where much of Arowana's food comes from."
                        },
                        {
                          time: "Midday",
                          title: "Lunch at Arowana",
                          desc: "Indian and local Assamese food on our reclaimed ship by the river. Keep an eye on the water for Gangetic dolphins."
                        },
                        {
                          time: "Afternoon",
                          title: "Cycling (room guests only)",
                          desc: "Cycle around the grounds and the hillocks. Bicycles are for guests staying at the resort. Children have a playground and board games."
                        },
                        {
                          time: "Evening",
                          title: "Sunset & Barbecue",
                          desc: "Watch the sun go down over the Brahmaputra, then enjoy a barbecue made with produce from our own farms."
                        },
                        {
                          time: "Night",
                          title: "Bonfire Night (room guests only)",
                          desc: "End the day around a bonfire under the stars. The bonfire is for guests staying at the resort."
                        },
                      ].map((item, idx) => (
                        <li
                          key={idx}
                          onClick={() => setModalData({ isOpen: true, title: item.title, message: item.desc, type: "info" })}
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "0.3rem",
                            borderBottom: idx !== 4 ? "1px solid rgba(245, 240, 225, 0.08)" : "none",
                            paddingBottom: idx !== 4 ? "1.2rem" : "0",
                            cursor: "pointer",
                          }}
                          className="rhythm-item"
                        >
                          <span style={{ fontSize: "0.75rem", color: "#b89b72", fontWeight: 600, letterSpacing: "1px" }}>
                            {item.time}
                          </span>
                          <span style={{ fontSize: "1.05rem", color: "#f5f0e1", fontWeight: 400 }}>
                            {item.title}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </ParallaxLayer>
            </GSAPSection>
          </div>

          {/* Arowana photo gallery */}
          <div className="arowana-gallery">
            {[
              { src: "/img/restaurant/arowana-dining-hall.jpg", label: "The dining hall", note: "Bamboo-weave ceilings, wooden arches and river light" },
              { src: "/img/restaurant/arowana-ship.jpg", label: "On the reclaimed ship", note: "Lawn seating and an upper deck by the river" },
              { src: "/img/restaurant/arowana-lounge.jpg", label: "The lounge corner", note: "High tables with views over the Brahmaputra" },
            ].map((p) => (
              <figure key={p.src} className="arowana-photo apple-card">
                <img src={p.src} alt={`Arowana restaurant: ${p.label}`} loading="lazy" />
                <figcaption>
                  <strong>{p.label}</strong>
                  <span>{p.note}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 2rem" }}>
            <RiverDolphin />
          </div>
        </section>

        <Ornament />

        {/* EVENTS SECTION: Party hall, event areas, party menu, WhatsApp enquiry */}
        <EventsSection />

        {/* GUEST REVIEWS: hidden until real reviews are added in lib/reviews.ts */}
        <GuestReviews />

        {/* FOOTER */}
        <footer
          id="contact"
          style={{
            backgroundColor: "#080808",
            padding: "5rem 2rem",
            borderTop: "1px solid rgba(255, 255, 255, 0.03)",
            position: "relative",
            zIndex: 2,
          }}
        >
          {/* Sign-off */}
          <div className="signoff">
            <p>See you by the river.</p>
            <Ornament />
          </div>

          {/* Map */}
          <div className="map-block apple-card">
            <div className="map-info">
              <span style={{ fontSize: "0.75rem", letterSpacing: "4px", color: "#b89b72", fontWeight: 600, textTransform: "uppercase" }}><span className="chapter-n">05</span>Find Us</span>
              <h3 style={{ fontSize: "1.8rem", fontWeight: 300, color: "#f5f0e1", margin: "0.8rem 0 0.6rem", letterSpacing: "1px" }}>Aroohan Serenity Resort</h3>
              <p style={{ color: "rgba(245,240,225,0.65)", lineHeight: 1.7, margin: "0 0 1.4rem", fontSize: "0.92rem" }}>
                Chandrapur Bagicha Road, Guwahati, Assam 781150. On the banks of the Brahmaputra, about 20 km from Guwahati and 30 minutes
                from Pobitora Wildlife Sanctuary.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.7rem" }}>
                <a className="map-btn gold" data-magnetic href={resort.mapsLink} target="_blank" rel="noopener">
                  Get Directions
                </a>
                <a className="map-btn" href={waLink("Hello Aroohan, please share your location and how to reach the resort.")} target="_blank" rel="noopener">
                  Ask on WhatsApp
                </a>
                <a className="map-btn" href={`tel:${resort.phoneIntl}`}>
                  Call {resort.phoneDisplay}
                </a>
              </div>
              <div className="routes">
                <span className="routes-k">Getting here</span>
                {[
                  ["From Guwahati airport", "Lokpriya Gopinath Bordoloi International Airport, Guwahati"],
                  ["From Guwahati railway station", "Guwahati Railway Station, Paltan Bazaar, Guwahati"],
                  ["From Guwahati city", "Guwahati, Assam"],
                ].map(([label, origin]) => (
                  <a
                    key={label}
                    className="route"
                    target="_blank"
                    rel="noopener"
                    href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(
                      `Aroohan Serenity Resort, ${resort.address.line1}, ${resort.address.city}, ${resort.address.state} ${resort.address.pin}`
                    )}&travelmode=driving`}
                  >
                    {label} <span aria-hidden="true">→</span>
                  </a>
                ))}
              </div>
            </div>
            <iframe
              title="Map showing Aroohan Serenity Resort, Chandrapur, Guwahati"
              src={resort.mapsEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="map-frame"
            />
          </div>

          <div
            style={{
              maxWidth: "1200px",
              margin: "0 auto",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              gap: "4rem",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem", maxWidth: "300px" }}>
              <div style={{ display: "flex", alignItems: "center", marginBottom: "0.5rem" }}>
                <img
                  src="/img/logo-gold.png"
                  alt="Aroohan Logo"
                  style={{
                    height: "50px",
                    objectFit: "contain",
                  }}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    const parent = e.currentTarget.parentElement;
                    if (parent) {
                      const fallbackText = document.createElement("h3");
                      fallbackText.innerText = "AROOHAN";
                      fallbackText.style.color = "#f5f0e1";
                      fallbackText.style.letterSpacing = "3px";
                      fallbackText.style.textTransform = "uppercase";
                      fallbackText.style.margin = "0";
                      parent.appendChild(fallbackText);
                    }
                  }}
                />
              </div>
              <p style={{ color: "rgba(245, 240, 225, 0.4)", fontSize: "0.85rem", lineHeight: "1.7", margin: 0 }}>
                Riverside villas, farms and the Arowana restaurant on the banks of the Brahmaputra at Chandrapur, Guwahati.
              </p>
            </div>

            <div style={{ display: "flex", gap: "4rem" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <h4 style={{ color: "#b89b72", fontSize: "0.8rem", letterSpacing: "2px", textTransform: "uppercase", margin: 0 }}>
                  Contact
                </h4>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.85rem", color: "rgba(245, 240, 225, 0.6)" }}>
                  <a href={`tel:${resort.phoneIntl}`} style={{ color: "inherit" }}>
                    Phone: {resort.phoneDisplay}
                  </a>
                  <a href={waLink("Hello Aroohan")} target="_blank" rel="noopener" style={{ color: "inherit" }}>
                    WhatsApp: {resort.phoneDisplay}
                  </a>
                  <a href={`tel:${resort.tollFreeTel}`} style={{ color: "inherit" }}>
                    Toll-free: {resort.tollFreeDisplay}
                  </a>
                  <a href={`mailto:${resort.email}`} style={{ color: "inherit" }}>
                    {resort.email}
                  </a>
                  <a href={resort.instagram} target="_blank" rel="noopener" style={{ color: "inherit" }}>
                    Instagram
                  </a>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <h4 style={{ color: "#b89b72", fontSize: "0.8rem", letterSpacing: "2px", textTransform: "uppercase", margin: 0 }}>
                  Sanctuary
                </h4>
                <div
                  style={{ display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.85rem", color: "rgba(245, 240, 225, 0.6)", cursor: "pointer", textDecoration: "underline" }}
                  onClick={() =>
                    setModalData({
                      isOpen: true,
                      title: "Our Location",
                      message: "Aroohan Serenity Resort\nChandrapur Bagicha Road, Guwahati, Assam 781150\n\nOn the banks of the Brahmaputra, about 20 km from Guwahati and about 30 minutes from Pobitora Wildlife Sanctuary.\n\nSearch \"Aroohan Serenity Resort\" on Google Maps for directions.",
                      type: "info",
                    })
                  }
                >
                  <span>Chandrapur Bagicha Road</span>
                  <span>Guwahati, Assam 781150</span>
                  <a href={resort.mapsLink} target="_blank" rel="noopener" style={{ color: "#b89b72" }} onClick={(e) => e.stopPropagation()}>
                    Get directions
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              maxWidth: "1200px",
              margin: "4rem auto 0 auto",
              paddingTop: "2rem",
              borderTop: "1px solid rgba(245, 240, 225, 0.05)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "0.75rem",
              color: "rgba(245, 240, 225, 0.3)",
            }}
          >
            <span>© {new Date().getFullYear()} Aroohan Serenity Resort. All Rights Reserved.</span>
            <span style={{ display: "flex", gap: "1.2rem" }}>
              <a href="/rooms/hornbill" style={{ color: "inherit" }}>Rooms</a>
              <a href="/policies" style={{ color: "inherit" }}>Policies &amp; privacy</a>
            </span>
          </div>
        </footer>
      </main>


      {/* Phone action bar */}
      <nav className="phone-bar" aria-label="Quick actions">
        <a href={`tel:${resort.phoneIntl}`}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>
          Call
        </a>
        <a href={waLink("Hello Aroohan, I would like to know about rooms and prices.")} target="_blank" rel="noopener">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>
          WhatsApp
        </a>
        <button className="phone-bar-reserve" onClick={triggerReserveModal}>
          Reserve Now
        </button>
      </nav>

      {/* Floating WhatsApp button */}
      <a
        href={waLink("Hello Aroohan, I would like to know about rooms and prices.")}
        target="_blank"
        rel="noopener"
        aria-label="Chat with us on WhatsApp"
        className="wa-float"
      >
        <svg width="26" height="26" viewBox="0 0 24 24" fill="#111" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
        </svg>
      </a>

      {/* Global Interactive Feedback Modal */}
      <FeedbackModal
        isOpen={modalData.isOpen}
        onClose={() => setModalData((prev) => ({ ...prev, isOpen: false }))}
        title={modalData.title}
        message={modalData.message}
        type={modalData.type}
      />

      {/* Dynamic Booking Engine Wizard */}
      <BookingWizard
        isOpen={wizardData.isOpen}
        onClose={() => setWizardData((prev) => ({ ...prev, isOpen: false }))}
        initialCheckIn={wizardData.checkIn}
        initialCheckOut={wizardData.checkOut}
        initialGuests={wizardData.guests}
        initialRoomType={wizardData.roomType}
        initialUnit={wizardData.unit}
      />

      <style jsx global>{`
        .card-hover-effect {
          transition: transform 0.4s cubic-bezier(0.23, 1, 0.32, 1), box-shadow 0.4s cubic-bezier(0.23, 1, 0.32, 1);
        }
        .card-hover-effect:hover {
          transform: translateY(-8px);
          box-shadow: 0 30px 60px rgba(0, 0, 0, 0.5) !important;
        }
        .rhythm-item {
          transition: transform 0.3s ease, opacity 0.3s ease;
        }
        .arowana-gallery {
          max-width: 1200px;
          margin: 5rem auto 0;
          display: grid;
          grid-template-columns: 1fr 1.25fr 1fr;
          gap: 1.4rem;
          align-items: end;
        }
        .arowana-photo {
          position: relative;
          margin: 0;
          border-radius: 18px;
          overflow: hidden;
          border: 1px solid rgba(184, 155, 114, 0.18);
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.4);
        }
        .arowana-photo img {
          width: 100%;
          height: 380px;
          object-fit: cover;
          display: block;
          transition: transform 1.2s cubic-bezier(0.23, 1, 0.32, 1);
        }
        .arowana-photo:nth-child(2) img {
          height: 440px;
        }
        .arowana-photo:hover img {
          transform: scale(1.06);
        }
        .arowana-photo figcaption {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          padding: 2.4rem 1.2rem 1.1rem;
          background: linear-gradient(to top, rgba(10, 10, 10, 0.88), transparent);
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
        }
        .arowana-photo figcaption strong {
          color: #f5f0e1;
          font-weight: 400;
          font-size: 1.05rem;
        }
        .arowana-photo figcaption span {
          color: rgba(245, 240, 225, 0.65);
          font-size: 0.78rem;
        }
        @media (max-width: 860px) {
          .arowana-gallery {
            grid-template-columns: 1fr;
            margin-top: 3rem;
          }
          .arowana-photo img,
          .arowana-photo:nth-child(2) img {
            height: 300px;
          }
        }
        .side-tab {
          position: fixed;
          right: 0;
          top: 50%;
          z-index: 8999;
          transform: translateY(-50%) rotate(180deg);
          writing-mode: vertical-rl;
          padding: 1.1rem 0.6rem;
          border: 1px solid rgba(184, 155, 114, 0.5);
          border-left: 0;
          border-radius: 0 12px 12px 0;
          background: rgba(17, 17, 17, 0.85);
          backdrop-filter: blur(8px);
          color: #b89b72;
          font-size: 0.7rem;
          font-weight: 600;
          letter-spacing: 2px;
          text-transform: uppercase;
          cursor: pointer;
          transition: background 0.3s ease, color 0.3s ease;
        }
        .side-tab:hover {
          background: #b89b72;
          color: #111;
        }
        .map-block {
          max-width: 1200px;
          margin: 0 auto 4rem;
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr);
          gap: 2.5rem;
          align-items: center;
          padding-bottom: 4rem;
          border-bottom: 1px solid rgba(245, 240, 225, 0.05);
        }
        .map-frame {
          width: 100%;
          height: 340px;
          border: 1px solid rgba(184, 155, 114, 0.2);
          border-radius: 18px;
          filter: grayscale(0.35) contrast(1.05);
          background: #151515;
        }
        .map-btn {
          display: inline-flex;
          padding: 0.8rem 1.3rem;
          border-radius: 50px;
          border: 1px solid rgba(245, 240, 225, 0.25);
          color: #f5f0e1;
          font-size: 0.72rem;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          font-weight: 600;
          text-decoration: none;
        }
        .map-btn.gold {
          background: #b89b72;
          border-color: #b89b72;
          color: #111;
        }
        @media (max-width: 860px) {
          .map-block {
            grid-template-columns: minmax(0, 1fr);
          }
          .map-frame {
            height: 260px;
          }
          .side-tab {
            padding: 0.9rem 0.45rem;
            font-size: 0.6rem;
          }
        }
        .phone-bar {
          display: none;
        }
        @media (max-width: 860px) {
          .phone-bar {
            position: fixed;
            left: 10px;
            right: 10px;
            bottom: calc(10px + env(safe-area-inset-bottom));
            z-index: 9001;
            display: grid;
            grid-template-columns: 1fr 1fr 1.4fr;
            gap: 6px;
            padding: 6px;
            border-radius: 18px;
            background: rgba(17, 17, 17, 0.88);
            backdrop-filter: blur(14px);
            -webkit-backdrop-filter: blur(14px);
            border: 1px solid rgba(184, 155, 114, 0.28);
            box-shadow: 0 16px 40px rgba(0, 0, 0, 0.55);
          }
          .phone-bar a,
          .phone-bar button {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            min-height: 48px;
            border-radius: 13px;
            border: 0;
            font-size: 0.78rem;
            font-weight: 600;
            letter-spacing: 0.5px;
            color: #f5f0e1;
            background: rgba(255, 255, 255, 0.05);
            text-decoration: none;
            -webkit-tap-highlight-color: transparent;
          }
          .phone-bar a:active,
          .phone-bar button:active {
            transform: scale(0.96);
          }
          .phone-bar .phone-bar-reserve {
            background: linear-gradient(135deg, #c9ab7e, #a3865d);
            color: #111;
            letter-spacing: 1.5px;
            text-transform: uppercase;
            font-size: 0.72rem;
          }
          .wa-float,
          .side-tab {
            display: none !important;
          }
          footer {
            padding-bottom: 7rem !important;
          }
        }
        .wa-float {
          position: fixed;
          right: 20px;
          bottom: 20px;
          z-index: 9000;
          width: 58px;
          height: 58px;
          border-radius: 50%;
          background: #b89b72;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);
          transition: transform 0.2s ease;
        }
        .wa-float:hover {
          transform: scale(1.08);
        }
        .signoff {
          text-align: center;
          margin: 1rem auto 4rem;
        }
        .signoff p {
          margin: 0;
          font-family: var(--font-display, serif);
          font-style: italic;
          font-weight: 400;
          font-size: clamp(2.2rem, 6vw, 4.6rem);
          color: #f5f0e1;
          letter-spacing: 0.01em;
        }
        .arowana-still {
          margin: 3rem 0 0;
          max-width: 440px;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid rgba(184, 155, 114, 0.2);
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
        }
        .arowana-still img {
          display: block;
          width: 100%;
          aspect-ratio: 1 / 1;
          object-fit: cover;
        }
        .routes {
          margin-top: 1.5rem;
          padding-top: 1.2rem;
          border-top: 1px solid rgba(245, 240, 225, 0.08);
          display: flex;
          flex-direction: column;
          gap: 0.55rem;
        }
        .routes-k {
          font-size: 0.65rem;
          letter-spacing: 3px;
          text-transform: uppercase;
          color: #b89b72;
          font-weight: 600;
          margin-bottom: 0.2rem;
        }
        .route {
          color: rgba(245, 240, 225, 0.78);
          text-decoration: none;
          font-size: 0.88rem;
          transition: color 0.4s ease, padding 0.4s ease;
        }
        .route:hover {
          color: #b89b72;
          padding-left: 4px;
        }
        .exp-head {
          margin: 7rem 0 2.2rem;
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 1.5rem;
          flex-wrap: wrap;
        }
        .exp-kicker {
          font-size: 0.75rem;
          letter-spacing: 4px;
          color: #b89b72;
          font-weight: 600;
          text-transform: uppercase;
        }
        .exp-intro {
          margin: 0;
          font-family: var(--font-display);
          font-style: italic;
          font-size: clamp(1.3rem, 2.4vw, 1.9rem);
          color: rgba(245, 240, 225, 0.85);
        }
        .exp-row {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 1.2rem;
        }
        .pool-row {
          display: grid;
          grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
          gap: 1.2rem;
        }
        .exp-tile {
          position: relative;
          margin: 0;
          height: 440px;
          border-radius: 14px;
          overflow: hidden;
          border: 1px solid rgba(184, 155, 114, 0.14);
          background: #151515;
        }
        .exp-tile img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transform: scale(1.02);
          transition: transform 1.4s cubic-bezier(0.22, 1, 0.36, 1), filter 1.4s ease;
          filter: saturate(0.92);
        }
        .exp-tile:hover img {
          transform: scale(1.08);
          filter: saturate(1);
        }
        .exp-tile::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(8, 8, 8, 0.88) 0%, rgba(8, 8, 8, 0.15) 45%, transparent 70%);
          pointer-events: none;
        }
        .exp-tile figcaption {
          position: absolute;
          left: 1.4rem;
          right: 1.4rem;
          bottom: 1.3rem;
          z-index: 1;
        }
        .site-main .exp-tile h3 {
          margin: 0 0 0.35rem;
          font-size: 1.55rem !important;
          color: #f5f0e1;
        }
        .exp-tile span {
          font-size: 0.82rem;
          line-height: 1.55;
          color: rgba(245, 240, 225, 0.72);
        }
        @media (max-width: 960px) {
          .exp-head {
            margin-top: 4.5rem;
          }
          .exp-row {
            display: flex !important;
            overflow-x: auto;
            scroll-snap-type: x mandatory;
            gap: 0.9rem;
            margin: 0 -2rem;
            padding: 0 2rem 0.5rem;
            scrollbar-width: none;
          }
          .exp-row::-webkit-scrollbar {
            display: none;
          }
          .exp-tile {
            flex: 0 0 74%;
            height: 380px;
            scroll-snap-align: center;
          }
          .pool-row {
            grid-template-columns: 1fr;
            gap: 0.9rem;
          }
          .pool-row .exp-tile {
            height: 300px;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .exp-tile img {
            transition: none;
          }
        }
        .rhythm-item:hover {
          transform: translateX(6px);
          opacity: 0.85;
        }
      `}</style>
    </>
  );
}
