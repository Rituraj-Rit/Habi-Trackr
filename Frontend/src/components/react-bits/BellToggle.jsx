import { useState } from "react";
import { Bell } from "lucide-react";

/**
 * BellToggle: Interactive animated notification toggle control with audio waves and count badge
 */
export default function BellToggle({
  offLabel = "Notify me",
  onLabel = "You'll be notified",
  color = "var(--text-heading)",
  background = "var(--bg-surface)",
  onColor = "#193940",
  onBackground = "linear-gradient(135deg, #9BF272, #7ABF5A)",
  size = "md",
  ringAmplitude = 17,
  ringPasses = 5,
  count = 0,
  badge = true,
  waves = true,
  clapper = false,
  active = false,
  onToggle,
  className = "",
  style = {},
}) {
  const [isOn, setIsOn] = useState(active);
  const [isRinging, setIsRinging] = useState(false);

  const handleClick = () => {
    setIsRinging(true);
    setTimeout(() => setIsRinging(false), 800);
    const next = !isOn;
    setIsOn(next);
    if (onToggle) onToggle(next);
  };

  const isCurrentOn = active !== undefined ? active : isOn;

  return (
    <button
      type="button"
      className={`bell-toggle-btn ${className}`}
      onClick={handleClick}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "10px",
        padding: size === "sm" ? "6px 12px" : "8px 16px",
        borderRadius: "999px",
        border: "1px solid var(--border-default)",
        background: isCurrentOn ? onBackground : background,
        backdropFilter: "blur(12px)",
        color: isCurrentOn ? onColor : color,
        fontWeight: 600,
        fontSize: size === "sm" ? "12px" : "13.5px",
        cursor: "pointer",
        position: "relative",
        transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
        boxShadow: isCurrentOn ? "0 0 18px rgba(155, 242, 114, 0.35)" : "none",
        ...style,
      }}
    >
      {/* Animated Bell Icon with ringing animation */}
      <span
        style={{
          display: "inline-block",
          transformOrigin: "top center",
          animation: isRinging ? `bellRing 0.7s ease` : "none",
        }}
      >
        <Bell size={size === "sm" ? 15 : 17} />
      </span>

      <span>{isCurrentOn ? onLabel : offLabel}</span>

      {/* Unread Count Badge */}
      {badge && count > 0 && (
        <span
          style={{
            background: "#9BF272",
            color: "#193940",
            fontSize: "11px",
            fontWeight: 800,
            padding: "1px 6px",
            borderRadius: "999px",
            boxShadow: "0 0 10px rgba(155, 242, 114, 0.55)",
          }}
        >
          {count}
        </span>
      )}

      {/* Waves pulse on ring */}
      {waves && isRinging && (
        <span
          style={{
            position: "absolute",
            inset: -4,
            borderRadius: "inherit",
            border: "2px solid #9BF272",
            animation: "pulseRing 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards",
            pointerEvents: "none",
          }}
        />
      )}
    </button>
  );
}
