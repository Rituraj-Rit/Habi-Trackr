import { useRef } from "react";

/**
 * DecayCard: 3D interactive card with perspective tilt, displacement distortion on hover,
 * and cinematic lighting.
 * High-performance: updates hardware-accelerated transforms directly without React re-renders.
 */
export default function DecayCard({
  image,
  title,
  description,
  tag,
  metric,
  accent = "#9BF272",
  className = "",
  style = {},
}) {
  const cardRef = useRef(null);
  const glareRef = useRef(null);
  const imageRef = useRef(null);

  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotX = ((y - centerY) / centerY) * -10;
    const rotY = ((x - centerX) / centerX) * 10;

    card.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`;

    if (glareRef.current) {
      const gx = ((x / rect.width) * 100).toFixed(1);
      const gy = ((y / rect.height) * 100).toFixed(1);
      glareRef.current.style.background = `radial-gradient(circle at ${gx}% ${gy}%, rgba(155, 242, 114, 0.28) 0%, transparent 60%)`;
      glareRef.current.style.opacity = "1";
    }

    if (imageRef.current) {
      imageRef.current.style.transform = `scale(1.06) translate3d(${(rotY * 0.8).toFixed(1)}px, ${(rotX * 0.8).toFixed(1)}px, 0)`;
    }
  };

  const handleMouseEnter = () => {
    if (cardRef.current) {
      cardRef.current.style.transition = "transform 0.08s ease-out";
      cardRef.current.style.borderColor = "var(--border-hover)";
      cardRef.current.style.boxShadow = "var(--shadow-lg)";
    }
  };

  const handleMouseLeave = () => {
    if (cardRef.current) {
      cardRef.current.style.transition = "transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)";
      cardRef.current.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
      cardRef.current.style.borderColor = "var(--border-default)";
      cardRef.current.style.boxShadow = "var(--shadow-card)";
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = "0";
    }
    if (imageRef.current) {
      imageRef.current.style.transform = "scale(1)";
    }
  };

  return (
    <div
      ref={cardRef}
      className={`decay-card-outer ${className}`}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        transformStyle: "preserve-3d",
        position: "relative",
        borderRadius: "20px",
        overflow: "hidden",
        background: "var(--bg-surface)",
        backdropFilter: "var(--glass-blur)",
        WebkitBackdropFilter: "var(--glass-blur)",
        border: "1px solid var(--border-default)",
        boxShadow: "var(--shadow-card)",
        minHeight: "360px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        padding: "24px",
        cursor: "pointer",
        willChange: "transform",
        ...style,
      }}
    >
      {/* Background Image with subtle distortion / zoom on hover */}
      <div
        ref={imageRef}
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url(${image})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          filter: "grayscale(20%) contrast(115%) brightness(0.65)",
          transition: "transform 0.4s ease-out",
          transformOrigin: "center center",
          willChange: "transform",
        }}
      />

      {/* Radial Glare */}
      <div
        ref={glareRef}
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0,
          transition: "opacity 0.25s ease",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Dark Vignette Overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(8, 13, 32, 0.1) 0%, rgba(8, 13, 32, 0.95) 85%)",
          zIndex: 2,
        }}
      />

      {/* Content */}
      <div style={{ position: "relative", zIndex: 3 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
          {tag && (
            <span
              style={{
                fontSize: "11px",
                fontWeight: 700,
                color: accent || "#9BF272",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                padding: "4px 8px",
                borderRadius: "6px",
                background: "rgba(255, 218, 85, 0.15)",
                border: "1px solid rgba(255, 218, 85, 0.3)",
              }}
            >
              {tag}
            </span>
          )}

          {metric && (
            <span
              style={{
                fontSize: "12px",
                fontWeight: 700,
                color: "#DCE6F2",
              }}
            >
              {metric}
            </span>
          )}
        </div>

        <h3
          style={{
            fontSize: "20px",
            fontWeight: 700,
            color: "#DCE6F2",
            letterSpacing: "-0.02em",
            margin: "0 0 6px",
          }}
        >
          {title}
        </h3>

        <p
          style={{
            fontSize: "13.5px",
            lineHeight: 1.5,
            color: "rgba(255, 253, 232, 0.70)",
            margin: 0,
          }}
        >
          {description}
        </p>
      </div>
    </div>
  );
}
