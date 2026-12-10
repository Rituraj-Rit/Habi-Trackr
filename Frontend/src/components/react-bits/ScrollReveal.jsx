import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * ScrollReveal: Scrubbed word-by-word blur and opacity reveal using GSAP ScrollTrigger
 */
export default function ScrollReveal({
  children,
  mode = "scrub",
  splitBy = "words",
  effect = "fade",
  stagger = 0.05,
  duration = 0.8,
  baseOpacity = 0.1,
  enableBlur = true,
  blurStrength = 4,
  className = "",
  style = {},
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const words = container.querySelectorAll(".scroll-reveal-token");
    if (!words.length) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        {
          opacity: baseOpacity,
          filter: enableBlur ? `blur(${blurStrength}px)` : "none",
          y: 8,
        },
        {
          opacity: 1,
          filter: "blur(0px)",
          y: 0,
          stagger: stagger,
          duration: duration,
          ease: "power2.out",
          scrollTrigger: {
            trigger: container,
            start: "top 82%",
            end: "bottom 60%",
            scrub: mode === "scrub" ? 0.75 : false,
          },
        }
      );
    });

    return () => ctx.revert();
  }, [baseOpacity, enableBlur, blurStrength, stagger, duration, mode]);

  const text = typeof children === "string" ? children : "";
  const tokens = splitBy === "words" ? text.split(/\s+/) : text.split("");

  return (
    <div
      ref={containerRef}
      className={`scroll-reveal-container ${className}`}
      style={{ display: "inline", ...style }}
    >
      {tokens.map((token, index) => (
        <span
          key={index}
          className="scroll-reveal-token"
          style={{
            display: "inline-block",
            marginRight: splitBy === "words" ? "0.28em" : "0",
            willChange: "opacity, filter, transform",
          }}
        >
          {token}
        </span>
      ))}
    </div>
  );
}
