import { useEffect, useRef } from "react";

/**
 * FlyingPosters: 3D perspective scroll gallery representing consistency, discipline, focus, growth.
 * High-performance: uses native CSS 3D perspective and hover interactions without constant scroll state thrashing.
 */
export default function FlyingPosters({
  items = [],
  planeWidth = 320,
  planeHeight = 320,
  distortion = 3,
  scrollEase = 0.01,
  cameraFov = 45,
  cameraZ = 20,
  axis = "vertical",
  columns = 1,
  alternate = true,
  wheel = true,
  drag = true,
  className = "",
  style = {},
}) {
  const containerRef = useRef(null);

  return (
    <div
      ref={containerRef}
      className={`flying-posters-container ${className}`}
      style={{
        position: "relative",
        width: "100%",
        perspective: "1200px",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "40px",
        padding: "40px 20px",
        ...style,
      }}
    >
      {items.map((item, index) => {
        const isOdd = index % 2 === 1;
        const dirOffset = alternate ? (isOdd ? 50 : -50) : 0;
        const rotZ = isOdd ? -2.5 : 2.5;

        return (
          <div
            key={item.id || index}
            className="flying-poster-card"
            style={{
              width: planeWidth,
              height: planeHeight,
              borderRadius: "24px",
              overflow: "hidden",
              position: "relative",
              background: "var(--bg-surface)",
              backdropFilter: "var(--glass-blur)",
              border: "1px solid var(--border-default)",
              boxShadow: "var(--shadow-lg)",
              transform: `translate3d(${dirOffset}px, 0px, ${-index * 25}px) rotateZ(${rotZ}deg)`,
              transition: "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s ease",
              flexShrink: 0,
            }}
          >
            <img
              src={item.image}
              alt={item.title || "Gallery Item"}
              loading="lazy"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "grayscale(10%) contrast(110%)",
                transition: "transform 0.6s ease, filter 0.6s ease",
              }}
            />

            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "linear-gradient(180deg, transparent 35%, rgba(13, 32, 36, 0.92) 100%)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                padding: "24px",
              }}
            >
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  color: "#9BF272",
                  marginBottom: "4px",
                }}
              >
                {item.subtitle || `Pillar 0${index + 1}`}
              </span>
              <h4 style={{ fontSize: "20px", fontWeight: 700, color: "#DCE6F2", margin: 0 }}>
                {item.title}
              </h4>
            </div>
          </div>
        );
      })}
    </div>
  );
}
