import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let globalLenis = null;

/**
 * Initializes Lenis smooth scrolling and binds it synchronously with GSAP ScrollTrigger.
 * Respects prefers-reduced-motion, touch device responsiveness, and prevents conflicting scroll engines.
 */
export function initLenisGsap() {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) {
    return {
      destroy: () => {},
      lenis: null,
    };
  }

  // Reuse existing or create singleton to avoid duplicate RAF loops
  if (globalLenis) {
    globalLenis.destroy();
    globalLenis = null;
  }

  const lenis = new Lenis({
    duration: 1.05,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.25,
    infinite: false,
  });

  globalLenis = lenis;

  // Synchronize Lenis scroll with ScrollTrigger
  const handleScroll = () => {
    ScrollTrigger.update();
  };
  lenis.on("scroll", handleScroll);

  const gsapTickerCallback = (time) => {
    lenis.raf(time * 1000);
  };

  gsap.ticker.add(gsapTickerCallback);
  // Keep lag smoothing active so dropped frames recover gracefully without stutter
  gsap.ticker.lagSmoothing(500, 33);

  return {
    lenis,
    destroy: () => {
      gsap.ticker.remove(gsapTickerCallback);
      lenis.off("scroll", handleScroll);
      lenis.destroy();
      if (globalLenis === lenis) {
        globalLenis = null;
      }
    },
  };
}
