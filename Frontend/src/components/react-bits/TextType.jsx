import { useEffect, useState } from "react";

/**
 * TextType: High-end typewriter text animation cycling through headlines
 */
export default function TextType({
  texts = ["Build consistency.", "Break your limits.", "Become unstoppable."],
  typingSpeed = 70,
  deletingSpeed = 40,
  pauseDelay = 1800,
  className = "",
  style = {},
}) {
  const [currentTextIndex, setCurrentTextIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const fullText = texts[currentTextIndex];
    let timeout;

    if (!isDeleting) {
      if (displayedText.length < fullText.length) {
        timeout = setTimeout(() => {
          setDisplayedText(fullText.slice(0, displayedText.length + 1));
        }, typingSpeed);
      } else {
        timeout = setTimeout(() => {
          setIsDeleting(true);
        }, pauseDelay);
      }
    } else {
      if (displayedText.length > 0) {
        timeout = setTimeout(() => {
          setDisplayedText(fullText.slice(0, displayedText.length - 1));
        }, deletingSpeed);
      } else {
        setIsDeleting(false);
        setCurrentTextIndex((prev) => (prev + 1) % texts.length);
      }
    }

    return () => clearTimeout(timeout);
  }, [displayedText, isDeleting, currentTextIndex, texts, typingSpeed, deletingSpeed, pauseDelay]);

  const text = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? texts[0] : displayedText;

  return (
    <span className={`text-type-wrapper ${className}`} style={{ display: "inline-block", ...style }}>
      <span>{text}</span>
      <span
        style={{
          display: "inline-block",
          width: "2px",
          height: "1em",
          verticalAlign: "middle",
          marginLeft: "3px",
          backgroundColor: "#9BF272",
          animation: "blink 0.9s infinite",
        }}
      />
    </span>
  );
}
