import { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let activeLenis = null;
let pauseCount = 0;

export function pauseSmoothScroll() {
  pauseCount += 1;
  activeLenis?.stop();
}

export function resumeSmoothScroll() {
  pauseCount = Math.max(0, pauseCount - 1);
  if (pauseCount === 0) {
    activeLenis?.start();
  }
}

export function scrollToPosition(targetY, options = {}) {
  const y = Math.max(0, targetY);
  if (activeLenis) {
    activeLenis.scrollTo(y, {
      duration: 0.65,
      lock: true,
      ...options,
    });
  } else {
    window.scrollTo({ top: y, behavior: "smooth" });
  }
}

export function useSmoothScroll(disabled = false) {
  const lenisRef = useRef(null);

  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true });

    if (disabled || typeof window === "undefined") {
      return undefined;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;
    activeLenis = lenis;
    if (pauseCount > 0) lenis.stop();

    lenis.on("scroll", ScrollTrigger.update);

    const onTick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    // Smoothly route internal hash links through Lenis.
    const onAnchorClick = (event) => {
      if (pauseCount > 0) return;
      const link = event.target.closest?.('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.querySelector(hash);
      if (!target) return;
      event.preventDefault();
      // Land a few px inside #apps so ScrollTrigger sits cleanly on EatBinary instead of Assemble.
      const offset = hash === "#apps" ? 4 : 0;
      lenis.scrollTo(target, { offset });
    };
    document.addEventListener("click", onAnchorClick);

    return () => {
      document.removeEventListener("click", onAnchorClick);
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
      if (activeLenis === lenis) activeLenis = null;
    };
  }, [disabled]);

  return lenisRef;
}

export default useSmoothScroll;
