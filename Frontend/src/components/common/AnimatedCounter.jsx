import { useEffect, useRef, useState } from "react";

export default function AnimatedCounter({ value, duration = 1.6, suffix = "" }) {
  const [displayValue, setDisplayValue] = useState(0);
  const elementRef = useRef(null);
  const hasAnimated = useRef(false);

  // Parse numeric part
  const numericMatch = String(value).match(/\d+/);
  const targetNumber = numericMatch ? parseInt(numericMatch[0], 10) : 0;
  const originalSuffix = String(value).replace(/\d+/, "") || suffix;

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          let startTime = null;

          const step = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
            // Ease out cubic
            const easeProgress = 1 - Math.pow(1 - progress, 3);
            setDisplayValue(Math.floor(easeProgress * targetNumber));

            if (progress < 1) {
              requestAnimationFrame(step);
            } else {
              setDisplayValue(targetNumber);
            }
          };

          requestAnimationFrame(step);
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [targetNumber, duration]);

  return (
    <span ref={elementRef} className="animated-counter-value">
      {displayValue}
      {originalSuffix}
    </span>
  );
}
