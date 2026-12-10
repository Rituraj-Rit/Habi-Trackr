import { useEffect, useState } from "react";

/**
 * LatticeLoader: Orbiting geometric lattice loader for initial page loading and async transitions
 */
export default function LatticeLoader({
  status = "working",
  label = "Building your experience",
  pattern = "orbit",
  grid = 3,
  shape = "round",
  color = "#9BF272",
  glow = false,
  showTimer = false,
  className = "",
  style = {},
}) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!showTimer) return;
    const interval = setInterval(() => setSeconds((s) => s + 0.1), 100);
    return () => clearInterval(interval);
  }, [showTimer]);

  const nodes = Array.from({ length: grid * grid });

  return (
    <div
      className={`lattice-loader-root ${className}`}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "24px",
        minHeight: "260px",
        ...style,
      }}
    >
      {/* 3x3 Orbiting Lattice Matrix */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${grid}, 1fr)`,
          gap: "12px",
          width: `${grid * 24}px`,
          height: `${grid * 24}px`,
          position: "relative",
          animation: "latticeRotate 6s linear infinite",
        }}
      >
        {nodes.map((_, i) => (
          <div
            key={i}
            style={{
              width: "12px",
              height: "12px",
              borderRadius: shape === "round" ? "50%" : "3px",
              background: i % 2 === 0 ? "#7ABF5A" : color,
              boxShadow: glow ? `0 0 12px ${color}` : "none",
              animation: `latticePulse 1.4s ease-in-out infinite`,
              animationDelay: `${(i % grid) * 0.15 + Math.floor(i / grid) * 0.15}s`,
            }}
          />
        ))}
      </div>

      <div style={{ textAlign: "center" }}>
        <div
          style={{
            color: "var(--text-heading)",
            fontSize: "14px",
            fontWeight: 600,
            letterSpacing: "0.02em",
            fontFamily: "var(--font-sans)",
          }}
        >
          {label}
        </div>

        {showTimer && (
          <div
            style={{
              color: "var(--text-secondary)",
              fontSize: "12px",
              fontFamily: "var(--font-mono)",
              marginTop: "4px",
            }}
          >
            {seconds.toFixed(1)}s
          </div>
        )}
      </div>
    </div>
  );
}
