import { useEffect, useRef } from "react";
import { Flame, Shield, Award } from "lucide-react";

/**
 * Lanyard: 3D interactive HabiTrackr membership badge swinging on a strap.
 * High-performance: directly transforms DOM without triggering React re-renders on RAF.
 * Automatically halts physics simulation when scrolled out of view.
 */
export default function Lanyard({
  user,
  streak = 0,
  score = 0,
  level = "Community Member",
  badge = "Verified",
  className = "",
  style = {},
}) {
  const containerRef = useRef(null);
  const cardRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const card = cardRef.current;
    if (!container || !card) return;

    let animId = null;
    let isVisible = true;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let t = 0;

    const handleMouseMove = (e) => {
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const x = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const y = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      targetX = x * 22;
      targetY = y * 14;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    const loop = () => {
      if (!isVisible) return;
      animId = requestAnimationFrame(loop);
      t += 0.025;

      const naturalSway = Math.sin(t) * 2.5;
      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;
      const rotZ = currentX * -0.5 + naturalSway;

      if (card) {
        card.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0px) rotateX(${(-currentY * 0.7).toFixed(1)}deg) rotateY(${(currentX * 0.7).toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg)`;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (!isVisible) {
              isVisible = true;
              animId = requestAnimationFrame(loop);
            }
          } else {
            isVisible = false;
            if (animId) {
              cancelAnimationFrame(animId);
              animId = null;
            }
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(container);
    animId = requestAnimationFrame(loop);

    return () => {
      observer.disconnect();
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`lanyard-wrapper ${className}`}
      style={{
        position: "relative",
        width: "100%",
        minHeight: "460px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        perspective: "1000px",
        ...style,
      }}
    >
      {/* Lanyard Top Anchor & Clip */}
      <div
        style={{
          width: "44px",
          height: "80px",
          background: "var(--bg-surface-elevated)",
          backdropFilter: "blur(14px)",
          border: "1px solid var(--border-default)",
          borderRadius: "6px",
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          boxShadow: "var(--shadow-card)",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-120px",
            width: "20px",
            height: "120px",
            background: "repeating-linear-gradient(45deg, #193940, #193940 6px, rgba(122, 191, 90, 0.45) 6px, rgba(122, 191, 90, 0.45) 12px)",
            border: "1px solid var(--border-subtle)",
          }}
        />
        <div
          style={{
            marginTop: "auto",
            marginBottom: "8px",
            width: "16px",
            height: "16px",
            borderRadius: "50%",
            border: "2px solid #9BF272",
            boxShadow: "0 0 10px rgba(155, 242, 114, 0.55)",
          }}
        />
      </div>

      {/* Hanging Cord */}
      <div
        style={{
          width: "3px",
          height: "40px",
          background: "linear-gradient(180deg, rgba(155, 242, 114, 0.7), var(--border-subtle))",
        }}
      />

      {/* 3D Member Card (Layered Glass Design) */}
      <div
        ref={cardRef}
        className="glass-card"
        style={{
          width: "min(310px, 100%)",
          minHeight: "420px",
          borderRadius: "24px",
          background: "var(--gradient-teal-glass)",
          backdropFilter: "blur(24px) saturate(150%)",
          WebkitBackdropFilter: "blur(24px) saturate(150%)",
          border: "1px solid var(--accent-lime-border)",
          boxShadow: "var(--shadow-lg)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "26px",
          position: "relative",
          overflow: "hidden",
          transformStyle: "preserve-3d",
          willChange: "transform",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(115deg, transparent 35%, rgba(155, 242, 114, 0.08) 50%, transparent 65%)",
            pointerEvents: "none",
          }}
        />

        {/* Card Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", zIndex: 2 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "8px",
                background: "var(--gradient-primary)",
                color: "#193940",
                display: "grid",
                placeItems: "center",
                fontWeight: 800,
                fontSize: "14px",
                boxShadow: "0 0 12px rgba(155, 242, 114, 0.35)",
              }}
            >
              H
            </span>
            <span style={{ fontSize: "13px", fontWeight: 700, letterSpacing: "0.05em", color: "var(--text-heading)" }}>
              HABITRACKR
            </span>
          </div>

          <span
            className="badge-lime"
            style={{
              padding: "4px 9px",
              borderRadius: "100px",
              fontSize: "10px",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            {badge}
          </span>
        </div>

        {/* Card Center: Avatar & Level */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", margin: "20px 0", zIndex: 2 }}>
          <div
            style={{
              width: "84px",
              height: "84px",
              borderRadius: "50%",
              padding: "3px",
              background: "linear-gradient(135deg, #9BF272, #7ABF5A)",
              marginBottom: "14px",
              boxShadow: "0 0 25px rgba(155, 242, 114, 0.32)",
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: "50%",
                overflow: "hidden",
                background: "#193940",
                display: "grid",
                placeItems: "center",
                color: "#BAC8D9",
                fontWeight: 700,
                fontSize: "24px",
              }}
            >
              {(user?.profilePicture || user?.avatar) ? (
                <img src={user.profilePicture || user.avatar} alt={user?.fullName || "Member"} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                user?.fullName?.charAt(0)?.toUpperCase() || "H"
              )}
            </div>
          </div>

          <h3 style={{ fontSize: "18px", fontWeight: 700, color: "var(--text-heading)", margin: 0, textAlign: "center" }}>
            {user?.fullName || "Community Member"}
          </h3>
          <p style={{ fontSize: "12px", color: "var(--text-secondary)", margin: "4px 0 0" }}>
            @{user?.username || "member"}
          </p>

          <div
            className="badge-green"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              marginTop: "12px",
              padding: "5px 12px",
              borderRadius: "100px",
              fontSize: "11px",
              fontWeight: 600,
            }}
          >
            <Award size={13} />
            <span>{level}</span>
          </div>
        </div>

        {/* Card Footer: Telemetry */}
        <div
          className="glass-panel"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "10px",
            padding: "12px",
            borderRadius: "14px",
            zIndex: 2,
          }}
        >
          <div>
            <div style={{ fontSize: "10px", color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Active Streak
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "4px", color: "var(--accent-primary)", fontWeight: 800, fontSize: "15px", marginTop: "2px" }}>
              <Flame size={14} />
              <span>{streak} Days</span>
            </div>
          </div>

          <div>
            <div style={{ fontSize: "10px", color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Completion Score
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "4px", color: "var(--text-heading)", fontWeight: 600, fontSize: "13px", marginTop: "2px" }}>
              <Shield size={13} color="#7ABF5A" />
              <span>{score} points</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
