import { useEffect, useState } from "react";
import { Check, Flame, Trophy, Award, Sparkles } from "lucide-react";

/**
 * AnimatedList: Displays live-style social habit activities with animated staggered reveals.
 */
export default function AnimatedList({
  items = [],
  className = "",
  style = {},
  onItemClick,
}) {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    if (!items.length) return;
    setVisibleCount(1);
    const interval = setInterval(() => {
      setVisibleCount((prev) => (prev < items.length ? prev + 1 : prev));
    }, 400);

    return () => clearInterval(interval);
  }, [items.length]);

  return (
    <div
      className={`animated-list-container ${className}`}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        ...style,
      }}
    >
      {items.slice(0, visibleCount).map((item, index) => (
        <div
          key={item.id || index}
          onClick={() => onItemClick && onItemClick(item)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            padding: "14px 18px",
            borderRadius: "14px",
            background: "var(--bg-surface)",
            backdropFilter: "var(--glass-blur)",
            WebkitBackdropFilter: "var(--glass-blur)",
            border: "1px solid var(--border-default)",
            boxShadow: "var(--shadow-card)",
            cursor: onItemClick ? "pointer" : "default",
            transform: "translateY(0)",
            opacity: 1,
            animation: "slideInUp 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
            transition: "border-color 0.15s ease, transform 0.15s ease",
          }}
          className="animated-list-item"
        >
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              background: item.type === "streak" ? "var(--accent-lime-subtle)" : "var(--accent-green-subtle)",
              color: item.type === "streak" ? "var(--accent-primary)" : "#7ABF5A",
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
            }}
          >
            {item.type === "streak" ? <Flame size={18} /> : <Check size={18} />}
          </div>

          <div className="animated-list-message" style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-heading)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              <strong>{item.userName}</strong> {item.action} <span style={{ color: "var(--accent-primary)" }}>{item.target}</span>
            </div>
            <div style={{ fontSize: "12px", color: "var(--text-tertiary)", marginTop: "2px" }}>
              {item.time || "Just now"}
            </div>
          </div>

          {item.badge && (
            <span
              className="animated-list-badge badge-lime"
              style={{
                fontSize: "11px",
                fontWeight: 700,
                padding: "3px 8px",
                borderRadius: "999px",
              }}
            >
              {item.badge}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
