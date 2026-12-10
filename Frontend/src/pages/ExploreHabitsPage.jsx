import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Sparkles, Tag, Clock, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";

const curatedHabits = [
  {
    title: "Deep Work Sprint",
    description: "90 minutes of distraction-free, focused cognitive execution on high-leverage outcomes.",
    category: "Productivity",
    color: "var(--accent-primary)",
    frequency: "Daily",
    reminderTime: "09:00",
  },
  {
    title: "Hydration & Electrolytes",
    description: "Drink 2.5 liters of filtered water with mineral salts to optimize brain performance and cellular hydration.",
    category: "Health",
    color: "#7ABF5A",
    frequency: "Daily",
    reminderTime: "08:00",
  },
  {
    title: "Morning Sunlight & Movement",
    description: "15 minutes of outdoor sunlight within 30 minutes of waking to anchor circadian rhythm and dopamine.",
    category: "Health",
    color: "#9BF272",
    frequency: "Daily",
    reminderTime: "07:30",
  },
  {
    title: "20-Page Reading Protocol",
    description: "Read non-fiction, philosophy, or domain-specific research to compound mental models daily.",
    category: "Learning",
    color: "#7ABF5A",
    frequency: "Daily",
    reminderTime: "21:00",
  },
  {
    title: "Resistance Conditioning",
    description: "45 minutes of strength training, calisthenics, or progressive overload workouts.",
    category: "Fitness",
    color: "#7ABF5A",
    frequency: "Daily",
    reminderTime: "17:30",
  },
  {
    title: "Evening Digital Sunset",
    description: "Turn off screens and overhead lighting 60 minutes before bed to elevate deep REM sleep recovery.",
    category: "Mindfulness",
    color: "#BAC8D9",
    frequency: "Daily",
    reminderTime: "22:00",
  },
];

export default function ExploreHabitsPage() {
  const navigate = useNavigate();
  const [adding, setAdding] = useState({});

  const adoptHabit = async (habit) => {
    setAdding((prev) => ({ ...prev, [habit.title]: true }));
    try {
      await api.post("/habits", {
        title: habit.title,
        description: habit.description,
        category: habit.category,
        color: habit.color,
        frequency: habit.frequency,
        reminderTime: habit.reminderTime,
        icon: "check",
        startDate: new Date().toISOString().slice(0, 10),
      });
      toast.success(`"${habit.title}" adopted to your routines! ✨`);
      navigate("/habits");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not add habit");
    } finally {
      setAdding((prev) => ({ ...prev, [habit.title]: false }));
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
      {/* Title */}
      <div>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            padding: "4px 10px",
            borderRadius: "100px",
            background: "rgba(122, 191, 90, 0.15)",
            border: "1px solid rgba(155, 242, 114, 0.25)",
            color: "var(--accent-primary)",
            fontSize: "11px",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            marginBottom: "8px",
          }}
        >
          <Sparkles size={12} />
          <span>Curated Blueprints</span>
        </div>

        <h1
          style={{
            fontSize: "clamp(22px, 2.5vw, 30px)",
            fontWeight: 800,
            color: "var(--text-heading)",
            margin: 0,
            letterSpacing: "-0.03em",
          }}
        >
          Explore Habit Blueprints
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "14px", margin: "4px 0 0" }}>
          Battle-tested routines designed by high performers. Adopt them into your tracker with one click.
        </p>
      </div>

      {/* Grid of Blueprints */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 320px), 1fr))",
          gap: "24px",
        }}
      >
        {curatedHabits.map((habit) => (
          <div
            key={habit.title}
            style={{
              background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
              border: "1px solid var(--border-default)",
              borderRadius: "24px",
              padding: "26px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              boxShadow: "var(--shadow-card)",
              transition: "transform 0.2s ease, border-color 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-3px)";
              e.currentTarget.style.borderColor = "rgba(155, 242, 114, 0.35)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.borderColor = "var(--border-default)";
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "12px",
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "3px 9px",
                    borderRadius: "100px",
                    background: "rgba(255, 255, 255, 0.05)",
                    border: "1px solid var(--border-subtle)",
                    color: habit.color,
                    fontSize: "11px",
                    fontWeight: 600,
                    textTransform: "uppercase",
                  }}
                >
                  <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: habit.color }} />
                  <span>{habit.category}</span>
                </span>

                <span style={{ fontSize: "12px", color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: "4px" }}>
                  <Clock size={12} />
                  <span>{habit.reminderTime}</span>
                </span>
              </div>

              <h3 style={{ fontSize: "18px", fontWeight: 700, color: "var(--text-heading)", margin: "0 0 8px", letterSpacing: "-0.02em" }}>
                {habit.title}
              </h3>

              <p style={{ fontSize: "13.5px", color: "var(--text-secondary)", lineHeight: 1.5, margin: "0 0 20px" }}>
                {habit.description}
              </p>
            </div>

            <button
              type="button"
              disabled={adding[habit.title]}
              onClick={() => adoptHabit(habit)}
              style={{
                width: "100%",
                height: "42px",
                borderRadius: "12px",
                background: "var(--gradient-primary)",
                border: 0,
                color: "#193940",
                fontWeight: 700,
                fontSize: "13px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
                cursor: adding[habit.title] ? "not-allowed" : "pointer",
                boxShadow: "0 0 15px rgba(155, 242, 114, 0.25)",
              }}
            >
              <Plus size={15} />
              <span>{adding[habit.title] ? "Adopting..." : "Adopt Blueprint"}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
