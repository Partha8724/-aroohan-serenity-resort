import Head from "next/head";
import Link from "next/link";
import { Ornament } from "../components/ui/Ornament";

// Shown for any address that does not exist on the site.
export default function NotFound() {
  return (
    <>
      <Head>
        <title>Page not found | Aroohan Serenity Resort</title>
        <meta name="robots" content="noindex" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/img/logo-gold.png" />
      </Head>
      <main className="site-main nf">
        <img src="/img/logo-gold.png" alt="Aroohan Serenity Resort" className="logo" />
        <h1>Lost by the river?</h1>
        <p>This page has drifted away. Everything else is right where you left it.</p>
        <Ornament />
        <div className="links">
          <Link href="/" className="gold">Back to the resort</Link>
          <Link href="/rooms/hilltop" className="line">See our rooms</Link>
        </div>
      </main>
      <style jsx>{`
        .nf { min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 2rem; background: radial-gradient(90% 70% at 50% 40%, #1a1712, #0b0b0b); }
        .logo { height: 70px; width: auto; margin-bottom: 2rem; opacity: 0.9; }
        h1 { font-size: clamp(2.4rem, 6vw, 4rem); font-weight: 400; color: #f5f0e1; margin: 0 0 0.8rem; }
        p { color: rgba(245, 240, 225, 0.65); margin: 0; max-width: 420px; line-height: 1.7; }
        .links { display: flex; gap: 0.8rem; flex-wrap: wrap; justify-content: center; }
        .links :global(a) { border-radius: 40px; padding: 0.9rem 1.6rem; font-size: 0.72rem; letter-spacing: 2px; text-transform: uppercase; font-weight: 600; text-decoration: none; }
        .links :global(.gold) { background: #b89b72; color: #111; }
        .links :global(.line) { border: 1px solid rgba(245, 240, 225, 0.3); color: #f5f0e1; }
      `}</style>
    </>
  );
}
