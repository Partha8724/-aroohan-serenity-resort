// pages/_app.tsx
import "../styles/globals.css";
import "lenis/dist/lenis.css";
// Self-hosted fonts for the home page (no extra request to Google)
import "@fontsource/rozha-one/latin-400.css";
import "@fontsource/hind/latin-400.css";
import "@fontsource/hind/latin-500.css";
import "@fontsource/hind/latin-600.css";
import type { AppProps } from "next/app";
import { useRouter } from "next/router";
import { ScrollProvider } from "../components/ScrollProvider";

function MyApp({ Component, pageProps }: AppProps) {
  const { pathname } = useRouter();

  // The public home page uses normal browser scrolling so it stays fast on phones.
  if (pathname === "/") {
    return <Component {...pageProps} />;
  }

  return (
    <ScrollProvider>
      <Component {...pageProps} />
    </ScrollProvider>
  );
}

export default MyApp;
