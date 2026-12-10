/**
 * WeeklyActivityMatrix: 7-day visual pill row showing Mon-Sun activity
 */
export default function WeeklyActivityMatrix({ days = [] }) {
  const dayLabels = ["M", "T", "W", "T", "F", "S", "S"];
  const todayIndex = (new Date().getDay() + 6) % 7; // Monday = 0

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
      {dayLabels.map((label, index) => {
        const isToday = index === todayIndex;
        // If days data provided, use it; else indicate past days with subtle active state
        const isCompleted = days[index] !== undefined ? days[index] : index < todayIndex;

        return (
          <div
            key={index}
            title={`${label}: ${isCompleted ? "Completed" : isToday ? "Today" : "Scheduled"}`}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "4px",
            }}
          >
            <div
              style={{
                width: "22px",
                height: "22px",
                borderRadius: "6px",
                display: "grid",
                placeItems: "center",
                fontSize: "10px",
                fontWeight: 600,
                color: isCompleted
                  ? "#193940"
                  : isToday
                  ? "var(--text-heading)"
                  : "var(--text-tertiary)",
                backgroundColor: isCompleted
                  ? "#9BF272"
                  : isToday
                  ? "var(--accent-green-subtle)"
                  : "var(--bg-surface)",
                border: isToday
                  ? "1.5px solid #9BF272"
                  : isCompleted
                  ? "1px solid #7ABF5A"
                  : "1px solid var(--border-subtle)",
                transition: "all 0.15s ease",
              }}
            >
              {isCompleted ? "✓" : label}
            </div>
          </div>
        );
      })}
    </div>
  );
}
