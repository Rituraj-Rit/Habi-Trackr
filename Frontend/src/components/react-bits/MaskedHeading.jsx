import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * MaskedHeading: Clip-path masked reveal heading with gradient fill and smooth scroll trigger
 */
export default function MaskedHeading({
  children,
  as: Tag = "h2",
  className = "",
  style = {},
}) {
  const headingRef = useRef(null);

  useEffect(() => {
    const el = headingRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        {
          clipPath: "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)",
          y: 40,
          opacity: 0,
        },
        {
          clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
          y: 0,
          opacity: 1,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
            toggleActions: "play none none none",
          },
        }
      );
    });

    return () => ctx.revert();
  }, []);

  return (
    <Tag
      ref={headingRef}
      className={`masked-heading ${className}`}
      style={{
        display: "block",
        willChange: "clip-path, transform, opacity",
        ...style,
      }}
    >
      {children}
    </Tag>
  );
}
