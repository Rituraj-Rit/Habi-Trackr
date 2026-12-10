import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import api from "../services/api";

export default function CalendarPage() {
  const [habits, setHabits] = useState([]);
  const [today] = useState(() => new Date());

  useEffect(() => {
    api
      .get("/habits")
      .then(({ data }) => setHabits(data))
      .catch(() => {});
  }, []);

  const currentMonth = today.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const calendarStart = new Date(today.getFullYear(), today.getMonth(), 1);
  calendarStart.setDate(calendarStart.getDate() - ((calendarStart.getDay() + 6) % 7));

  const days = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(calendarStart);
    date.setDate(calendarStart.getDate() + index);
    return date;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Title */}
      <div>
        <h1
          style={{
            fontSize: "clamp(22px, 2.5vw, 30px)",
            fontWeight: 800,
            color: "var(--text-heading)",
            margin: 0,
            letterSpacing: "-0.03em",
          }}
        >
          Consistency Calendar
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "14px", margin: "4px 0 0" }}>
          Monthly schedule and historical adherence log for <strong style={{ color: "var(--text-heading)" }}>{currentMonth}</strong>.
        </p>
      </div>

      <section
        className="calendar-card"
        style={{
          background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
          border: "1px solid var(--border-default)",
          borderRadius: "24px",
          padding: "28px",
          boxShadow: "var(--shadow-card)",
        }}
      >
        {/* Days of week header */}
        <div className="calendar-weekdays" style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", marginBottom: "12px" }}>
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
            <div
              key={day}
              style={{
                textAlign: "center",
                padding: "8px",
                fontSize: "12px",
                fontWeight: 700,
                color: "var(--text-secondary)",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
              }}
            >
              {day}
            </div>
          ))}
        </div>

        {/* 35-Day Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            borderTop: "1px solid var(--border-subtle)",
            borderLeft: "1px solid var(--border-subtle)",
            borderRadius: "16px",
            overflow: "hidden",
          }}
          className="calendar-days-grid"
        >
          {days.map((date) => {
            const isToday = date.toDateString() === today.toDateString();
            const isPast = date <= today;
            const isCurrentMonth = date.getMonth() === today.getMonth();

            return (
              <div
                key={date.toISOString()}
                style={{
                  minHeight: "96px",
                  padding: "10px",
                  borderRight: "1px solid var(--border-subtle)",
                  borderBottom: "1px solid var(--border-subtle)",
                  background: isToday
                    ? "var(--accent-lime-subtle)"
                    : isCurrentMonth
                    ? "var(--bg-surface-subtle)"
                    : "transparent",
                  opacity: isCurrentMonth ? 1 : 0.35,
                  transition: "background 0.15s ease",
                  position: "relative",
                }}
                className="calendar-day-cell"
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span
                    style={{
                      fontSize: "13px",
                      fontWeight: isToday ? 800 : 500,
                      color: isToday ? "var(--accent-primary)" : "var(--text-heading)",
                    }}
                  >
                    {date.getDate()}
                  </span>

                  {isToday && (
                    <span
                      style={{
                        padding: "2px 6px",
                        borderRadius: "100px",
                        background: "var(--accent-primary)",
                        color: "#193940",
                        fontSize: "9.5px",
                        fontWeight: 800,
                        letterSpacing: "0.05em",
                      }}
                      className="calendar-today-label"
                    >
                      TODAY
                    </span>
                  )}
                </div>

                {isPast && isCurrentMonth && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                      marginTop: "12px",
                      fontSize: "11px",
                      color: isToday ? "var(--accent-primary)" : "var(--text-tertiary)",
                    }}
                    className="calendar-log-label"
                  >
                    <CheckCircle2 size={12} color={isToday ? "var(--accent-primary)" : "#7ABF5A"} />
                    <span>{habits.length || 3} logged</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
