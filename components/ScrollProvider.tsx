import { useEffect } from "react";
import { useRouter } from "next/router";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// Apple-like smooth scrolling on the public website.
// - Mouse wheel / trackpad: the page follows closely and settles softly (lerp), rather than gliding on for seconds.
// - Phones and tablets keep their own native touch scrolling and momentum, which is already the smoothest.
// - Links to sections (#suites, #arowana…) glide there, stopping just below the menu bar.
// - Pop-ups, menus and any element marked data-lenis-prevent scroll normally inside.
// - Off in the admin panel and guest dashboard, and for anyone who asks their device for reduced motion.
export const ScrollProvider = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const enabled = !/^\/(admin|dashboard)/.test(router.pathname);

  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 1,
      syncTouch: false,
      anchors: { duration: 1.4, easing: (t: number) => 1 - Math.pow(1 - t, 4) },
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      autoRaf: false,
      prevent: (node: HTMLElement) => !!node?.closest?.("[data-lenis-prevent], [role='dialog'], [aria-modal='true']"),
    });
    (window as any).lenis = lenis;

    // Keep GSAP scroll effects and the thin progress bar at the top in step with the smooth scroll
    const onScroll = (e: any) => {
      ScrollTrigger.update();
      const bar = document.getElementById("scroll-progress");
      if (bar && typeof e.progress === "number") bar.style.width = `${e.progress * 100}%`;
    };
    lenis.on("scroll", onScroll);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Recalculate scroll effects once fonts and images have settled the page height
    const refresh = () => {
      lenis.resize();
      ScrollTrigger.refresh();
    };
    window.addEventListener("load", refresh);
    const late = setTimeout(refresh, 2500);

    return () => {
      clearTimeout(late);
      window.removeEventListener("load", refresh);
      gsap.ticker.remove(tick);
      lenis.destroy();
      if ((window as any).lenis === lenis) delete (window as any).lenis;
    };
  }, [enabled]);

  // Scroll to the top on page changes (home <-> room pages <-> policies), unless the link has a #section
  useEffect(() => {
    const onDone = (url: string) => {
      if (url.includes("#")) return;
      const l = (window as any).lenis;
      if (l) l.scrollTo(0, { immediate: true, force: true });
      else window.scrollTo(0, 0);
    };
    router.events.on("routeChangeComplete", onDone);
    return () => router.events.off("routeChangeComplete", onDone);
  }, [router]);

  return <>{children}</>;
};
