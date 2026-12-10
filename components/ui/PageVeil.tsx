import { useEffect, useState } from "react";
import { useRouter } from "next/router";

// A soft gold-tinted fade when moving between pages of the site (home, room pages, policies).
export const PageVeil = () => {
  const router = useRouter();
  const [on, setOn] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = (url: string) => {
      if (!reduced && url.split("#")[0] !== router.asPath.split("#")[0]) setOn(true);
    };
    const end = () => setTimeout(() => setOn(false), 60);
    router.events.on("routeChangeStart", start);
    router.events.on("routeChangeComplete", end);
    router.events.on("routeChangeError", end);

    // Plain links to other pages of this site go through the router, so the fade can play
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest?.("a") as HTMLAnchorElement | null;
      if (!a || a.target || a.hasAttribute("download") || !a.href) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (/^\/(api|admin|dashboard)/.test(url.pathname)) return;
      if (url.pathname === location.pathname) return; // same page (e.g. #section links)
      if (!/^\/(rooms\/[a-z0-9-]+|policies)?$/.test(url.pathname)) return;
      e.preventDefault();
      router.push(url.pathname + url.search + url.hash);
    };
    document.addEventListener("click", onClick);
    return () => {
      router.events.off("routeChangeStart", start);
      router.events.off("routeChangeComplete", end);
      router.events.off("routeChangeError", end);
      document.removeEventListener("click", onClick);
    };
  }, [router]);

  return (
    <div className={`veil ${on ? "on" : ""}`} aria-hidden="true">
      <style jsx>{`
        .veil {
          position: fixed;
          inset: 0;
          z-index: 9999;
          pointer-events: none;
          background: radial-gradient(120% 90% at 50% 50%, rgba(28, 24, 18, 0.96), #0b0b0b);
          opacity: 0;
          transition: opacity 0.45s ease;
        }
        .veil::after {
          content: "";
          position: absolute;
          left: 50%;
          top: 50%;
          width: 90px;
          height: 1px;
          transform: translate(-50%, -50%) scaleX(0);
          background: linear-gradient(90deg, transparent, #b89b72, transparent);
          transition: transform 0.6s ease;
        }
        .veil.on {
          opacity: 1;
          pointer-events: auto;
        }
        .veil.on::after {
          transform: translate(-50%, -50%) scaleX(1);
        }
      `}</style>
    </div>
  );
};
