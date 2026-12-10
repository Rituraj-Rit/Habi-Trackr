import { useRef, useState } from "react";

/**
 * TiltCard: Premium 3D perspective card with dynamic mouse-following radial spotlight.
 */
export default function TiltCard({
  children,
  className = "",
  maxTilt = 12,
  glare = true,
  onClick,
  style = {},
  ...props
}) {
  const cardRef = useRef(null);
  const [styleTransform, setStyleTransform] = useState({
    transform: "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
    transition: "transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1)",
  });
  const [spotlightPos, setSpotlightPos] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMouseMove = (event) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const tiltX = ((y - centerY) / centerY) * -maxTilt;
    const tiltY = ((x - centerX) / centerX) * maxTilt;

    setStyleTransform({
      transform: `perspective(1000px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`,
      transition: "transform 0.1s ease-out",
    });

    setSpotlightPos({
      x: ((x / rect.width) * 100).toFixed(1),
      y: ((y / rect.height) * 100).toFixed(1),
      opacity: 1,
    });
  };

  const handleMouseLeave = () => {
    setStyleTransform({
      transform: "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
      transition: "transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)",
    });
    setSpotlightPos((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      ref={cardRef}
      className={`tilt-card-wrapper ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        ...style,
        ...styleTransform,
        transformStyle: "preserve-3d",
      }}
      {...props}
    >
      {children}
      {glare && (
        <div
          className="tilt-card-spotlight"
          style={{
            background: `radial-gradient(circle 260px at ${spotlightPos.x}% ${spotlightPos.y}%, rgba(155, 242, 114, 0.16), transparent 70%)`,
            opacity: spotlightPos.opacity,
            transition: "opacity 0.3s ease",
          }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
