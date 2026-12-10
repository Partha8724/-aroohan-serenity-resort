import Head from "next/head";
import Link from "next/link";
import { POLICY, inr } from "../lib/roomCatalog";
import { resort } from "../lib/resort";

// Booking, cancellation and privacy policies. Facts come from lib/roomCatalog.ts (POLICY) and lib/resort.ts.
export default function Policies() {
  return (
    <>
      <Head>
        <title>{`Policies | ${resort.name}`}</title>
        <meta name="description" content={`Booking, cancellation and privacy policies of ${resort.name}, Guwahati.`} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/img/logo-gold.png" />
      </Head>
      <main className="site-main pol">
        <Link href="/" className="back">← {resort.name}</Link>
        <h1>Policies</h1>

        <h2>Booking</h2>
        <ul>
          <li>Check-in from {POLICY.checkIn}; check-out by {POLICY.checkOut}.</li>
          <li>All room rates are per night and include GST and breakfast.</li>
          <li>{POLICY.advance} The resort confirms every booking and shares payment details.</li>
          <li>A booking request made on this website holds the room for a few hours while the resort confirms it. If it is not confirmed in that time, the hold ends and the room becomes available again.</li>
          <li>Extra bed: {inr(POLICY.extraBed)} per night. Children up to {POLICY.childMaxAge} years stay free; guests aged {POLICY.childMaxAge + 1} and over count as adults.</li>
        </ul>

        <h2>Cancellation</h2>
        <ul>
          <li>{POLICY.cancellation}</li>
          <li>To cancel or change a booking, call {resort.phoneDisplay} or message us on WhatsApp with your booking reference.</li>
        </ul>

        <h2>Privacy</h2>
        <ul>
          <li>When you send a booking request or enquiry, we keep the details you give us (name, mobile number, email, dates, number of guests and your notes) so we can reply and manage your stay.</li>
          <li>We use these details only for your booking and enquiry and to keep our booking records. We do not sell them or share them for marketing.</li>
          <li>Your request also opens in WhatsApp; messages you send there are handled by WhatsApp under its own privacy policy.</li>
          <li>To see, correct or delete your details, email {resort.email} or call {resort.phoneDisplay}.</li>
        </ul>

        <h2>Contact</h2>
        <p>
          {resort.name}, {resort.address.line1}, {resort.address.city}, {resort.address.state} {resort.address.pin}
          <br />
          <a href={`tel:${resort.phoneIntl}`}>{resort.phoneDisplay}</a> · <a href={`mailto:${resort.email}`}>{resort.email}</a>
        </p>
      </main>
      <style jsx>{`
        .pol { max-width: 760px; margin: 0 auto; padding: 4rem 1.5rem 6rem; color: rgba(245, 240, 225, 0.8); line-height: 1.75; }
        .pol :global(.back) { color: #b89b72; text-decoration: none; font-size: 0.8rem; letter-spacing: 1px; }
        h1 { font-size: clamp(2.4rem, 5vw, 3.4rem); font-weight: 400; color: #f5f0e1; margin: 2rem 0 1rem; }
        h2 { font-size: 1.6rem; font-weight: 500; color: #f5f0e1; margin: 2.4rem 0 0.6rem; }
        ul { padding-left: 1.1rem; display: flex; flex-direction: column; gap: 0.5rem; }
        a { color: #b89b72; }
      `}</style>
    </>
  );
}
