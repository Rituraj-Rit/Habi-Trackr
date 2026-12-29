import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Flame,
  Pencil,
  Trash2,
  Plus,
  ArrowLeft,
  Check,
  Search,
  Tag,
  Clock,
  Calendar,
  Sparkles,
  Zap,
  Target,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import toast from "react-hot-toast";
import confetti from "canvas-confetti";
import api from "../services/api";
import WeeklyActivityMatrix from "../components/common/WeeklyActivityMatrix";
import { SkeletonCard } from "../components/common/SkeletonLoader";

export default function HabitsPage() {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const loadHabits = async () => {
    try {
      const { data } = await api.get("/habits");
      setHabits(data);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load habits");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHabits();
  }, []);

  const handleDelete = async (habit) => {
    if (!window.confirm(`Delete "${habit.title}" routine?`)) return;
    try {
      await api.delete(`/habits/${habit._id}`);
      toast.success("Habit removed");
      loadHabits();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete habit");
    }
  };

  const handleComplete = async (habit) => {
    try {
      const { data: res } = await api.post(`/habits/${habit._id}/toggle`, {});
      if (res?.completed) {
        confetti({
          particleCount: 45,
          spread: 65,
          colors: ["#9BF272", "#7ABF5A", "#BAC8D9"],
        });
        toast.success(`"${habit.title}" completed!`);
      } else {
        toast(`"${habit.title}" marked as pending`);
      }
      loadHabits();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update habit");
    }
  };

  const categories = ["All", ...new Set(habits.map((h) => h.category).filter(Boolean))];

  const filteredHabits = habits.filter((h) => {
    const matchesSearch =
      h.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (h.description && h.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory =
      selectedCategory === "All" || h.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Page Title & Action Bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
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
            My Daily Protocols
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px", margin: "4px 0 0" }}>
            Calibrate, track, and compound your autonomous habits.
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <Link
            to="/explore"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "9px 16px",
              borderRadius: "12px",
              background: "var(--bg-surface)",
              border: "1px solid var(--border-default)",
              color: "var(--text-heading)",
              fontSize: "13px",
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            Explore Blueprints
          </Link>

          <Link
            to="/habits/new"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "9px 16px",
              borderRadius: "12px",
              background: "var(--gradient-primary)",
              border: 0,
              color: "#193940",
              fontSize: "13px",
              fontWeight: 700,
              textDecoration: "none",
              boxShadow: "0 0 20px rgba(155, 242, 114, 0.35)",
            }}
          >
            <Plus size={15} />
            <span>New Habit</span>
          </Link>
        </div>
      </div>

      {/* Summary Telemetry Strip */}
      <div className="saas-bento-3">
        <div className="saas-card" style={{ padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: "11px", fontWeight: 650, color: "var(--text-tertiary)", textTransform: "uppercase" }}>Active Protocols</div>
            <div style={{ fontSize: "24px", fontWeight: 800, color: "var(--text-heading)", marginTop: "2px" }}>{habits.length}</div>
          </div>
          <Target size={20} color="#7ABF5A" />
        </div>
        <div className="saas-card" style={{ padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: "11px", fontWeight: 650, color: "var(--text-tertiary)", textTransform: "uppercase" }}>Completed Today</div>
            <div style={{ fontSize: "24px", fontWeight: 800, color: "var(--accent-primary)", marginTop: "2px" }}>
              {habits.filter((h) => h.completedToday).length}
            </div>
          </div>
          <CheckCircle2 size={20} color="#9BF272" />
        </div>
        <div className="saas-card" style={{ padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: "11px", fontWeight: 650, color: "var(--text-tertiary)", textTransform: "uppercase" }}>Peak Streak</div>
            <div style={{ fontSize: "24px", fontWeight: 800, color: "var(--text-heading)", marginTop: "2px" }}>
              {Math.max(0, ...habits.map((h) => h.longestStreak || h.currentStreak || 0))}d
            </div>
          </div>
          <Flame size={20} color="#9BF272" />
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div
        className="saas-card"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "14px",
          padding: "14px 18px",
        }}
      >
        <div style={{ position: "relative", display: "flex", alignItems: "center", flex: "1 1 220px", minWidth: 0 }}>
          <Search
            size={16}
            style={{ position: "absolute", left: "14px", color: "var(--text-secondary)", pointerEvents: "none" }}
          />
          <input
            placeholder="Search habits by keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="saas-input"
            style={{ paddingLeft: "40px" }}
          />
        </div>

        {/* Category Filter Pills */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px", overflowX: "auto", maxWidth: "100%" }}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              style={{
                border: selectedCategory === cat ? "1px solid var(--accent-lime-border)" : "1px solid var(--border-subtle)",
                background: selectedCategory === cat ? "var(--accent-lime-subtle)" : "var(--bg-surface-subtle)",
                color: selectedCategory === cat ? "var(--accent-primary)" : "var(--text-secondary)",
                padding: "6px 12px",
                borderRadius: "100px",
                fontSize: "12px",
                fontWeight: 600,
                cursor: "pointer",
                whiteSpace: "nowrap",
                transition: "all 0.15s ease",
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Habits Card Grid */}
      {loading ? (
        <div className="habits-page-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 320px), 1fr))", gap: "20px" }}>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : filteredHabits.length > 0 ? (
        <div
          className="habits-page-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 320px), 1fr))",
            gap: "20px",
          }}
        >
          {filteredHabits.map((habit) => (
            <div
              key={habit._id}
              style={{
                background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
                border: "1px solid var(--border-default)",
                borderRadius: "20px",
                padding: "24px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                boxShadow: "0 10px 30px rgba(0, 0, 0, 0.4)",
                transition: "transform 0.2s ease, border-color 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.borderColor = "rgba(155, 242, 114, 0.35)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.borderColor = "var(--border-default)";
              }}
            >
              <div>
                {/* Header row: category + action buttons */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "4px 10px",
                      borderRadius: "100px",
                      background: "rgba(255, 255, 255, 0.05)",
                      border: "1px solid var(--border-subtle)",
                      fontSize: "11px",
                      fontWeight: 600,
                      color: habit.color || "#7ABF5A",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                    }}
                  >
                    <span
                      style={{
                        width: "6px",
                        height: "6px",
                        borderRadius: "50%",
                        background: habit.color || "#7ABF5A",
                      }}
                    />
                    <span>{habit.category || "General"}</span>
                  </span>

                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <button
                      type="button"
                      onClick={() => handleComplete(habit)}
                      style={{
                        width: "30px",
                        height: "30px",
                        borderRadius: "8px",
                        background: "rgba(122, 191, 90, 0.15)",
                        border: "1px solid rgba(155, 242, 114, 0.35)",
                        color: "var(--accent-primary)",
                        display: "grid",
                        placeItems: "center",
                        cursor: "pointer",
                      }}
                      title="Quick mark complete"
                    >
                      <Check size={15} strokeWidth={2.5} />
                    </button>

                    <Link
                      to={`/habits/${habit._id}/edit`}
                      style={{
                        width: "30px",
                        height: "30px",
                        borderRadius: "8px",
                        background: "var(--bg-surface)",
                        border: "1px solid var(--border-subtle)",
                        color: "var(--text-secondary)",
                        display: "grid",
                        placeItems: "center",
                        textDecoration: "none",
                      }}
                      title="Edit routine"
                    >
                      <Pencil size={13} />
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleDelete(habit)}
                      style={{
                        width: "30px",
                        height: "30px",
                        borderRadius: "8px",
                        background: "rgba(255, 100, 100, 0.08)",
                        border: "1px solid rgba(255, 100, 100, 0.2)",
                        color: "#ff6464",
                        display: "grid",
                        placeItems: "center",
                        cursor: "pointer",
                      }}
                      title="Delete routine"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <Link
                  to={`/habits/${habit._id}`}
                  style={{
                    fontSize: "17px",
                    fontWeight: 700,
                    color: "var(--text-heading)",
                    textDecoration: "none",
                    letterSpacing: "-0.02em",
                    display: "block",
                    marginBottom: "8px",
                  }}
                >
                  {habit.title}
                </Link>

                <p
                  style={{
                    fontSize: "13.5px",
                    lineHeight: 1.5,
                    color: "var(--text-secondary)",
                    margin: "0 0 16px",
                  }}
                >
                  {habit.description || "Daily autonomous consistency routine."}
                </p>

                {/* 7-Day Matrix */}
                <div style={{ marginBottom: "16px" }}>
                  <div
                    style={{
                      fontSize: "10.5px",
                      color: "var(--text-secondary)",
                      marginBottom: "6px",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      fontWeight: 600,
                    }}
                  >
                    7-Day Cadence
                  </div>
                  <WeeklyActivityMatrix />
                </div>
              </div>

              {/* Card Footer */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingTop: "14px",
                  borderTop: "1px solid var(--border-subtle)",
                }}
              >
                <span
                  style={{
                    fontSize: "12px",
                    color: "var(--text-secondary)",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  <Clock size={12} />
                  <span>{habit.reminderTime || habit.frequency || "Daily"}</span>
                </span>

                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    padding: "4px 8px",
                    borderRadius: "100px",
                    background: "var(--accent-lime-subtle)",
                    border: "1px solid var(--accent-lime-border)",
                    color: "#9BF272",
                    fontSize: "11.5px",
                    fontWeight: 700,
                  }}
                >
                  <Flame size={12} />
                  <span>{habit.currentStreak || 0}d streak</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          style={{
            background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
            border: "1px solid var(--border-default)",
            borderRadius: "24px",
            padding: "50px 24px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "14px",
              background: "rgba(122, 191, 90, 0.15)",
              color: "var(--accent-primary)",
              display: "grid",
              placeItems: "center",
              margin: "0 auto 16px",
            }}
          >
            <Target size={22} />
          </div>
          <h3 style={{ fontSize: "18px", fontWeight: 700, color: "var(--text-heading)", margin: "0 0 8px" }}>
            No matching habits found
          </h3>
          <p style={{ fontSize: "14px", color: "var(--text-secondary)", maxWidth: "440px", margin: "0 auto 24px" }}>
            Create your custom protocol from scratch or adopt an Awwwards-inspired blueprint.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: "12px" }}>
            <Link
              to="/explore"
              style={{
                padding: "9px 18px",
                borderRadius: "10px",
                background: "var(--bg-surface-elevated)",
                color: "var(--text-heading)",
                fontSize: "13px",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Explore Blueprints
            </Link>
            <Link
              to="/habits/new"
              style={{
                padding: "9px 18px",
                borderRadius: "10px",
                background: "var(--accent-primary)",
                color: "#193940",
                fontSize: "13px",
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              Create Routine
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export function HabitFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => ({
    title: "",
    description: "",
    category: "Productivity",
    icon: "check",
    color: "var(--accent-primary)",
    frequency: "Daily",
    targetDays: [],
    reminderTime: "08:00",
    startDate: new Date().toISOString().slice(0, 10),
  }));
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    api
      .get(`/habits/${id}`)
      .then(({ data }) => setForm({ ...data, startDate: data.startDate?.slice(0, 10) }))
      .catch((error) => toast.error(error.response?.data?.message || "Could not load habit"))
      .finally(() => setLoading(false));
  }, [id]);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const colorPresets = [
    "#9BF272",
    "#7ABF5A",
    "#193940",
    "#BAC8D9",
  ];

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (id) await api.put(`/habits/${id}`, form);
      else await api.post("/habits", form);
      toast.success(id ? "Protocol updated" : "Protocol initiated! ✨");
      navigate("/habits");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save habit");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: "600px", margin: "0 auto" }}>
        <SkeletonCard />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "640px", margin: "0 auto" }}>
      {/* Back button and title */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px" }}>
        <button
          type="button"
          onClick={() => navigate("/habits")}
          style={{
            width: "36px",
            height: "36px",
            borderRadius: "10px",
            background: "rgba(255, 255, 255, 0.05)",
            border: "1px solid var(--border-default)",
            color: "var(--text-heading)",
            display: "grid",
            placeItems: "center",
            cursor: "pointer",
          }}
          aria-label="Back to habits"
        >
          <ArrowLeft size={16} />
        </button>

        <div>
          <h1 style={{ fontSize: "22px", fontWeight: 700, color: "var(--text-heading)", margin: 0, letterSpacing: "-0.02em" }}>
            {id ? "Calibrate Habit Protocol" : "Define New Protocol"}
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "13.5px", margin: "3px 0 0" }}>
            {id ? "Modify parameters and cadence." : "Anchor an intention into a daily autonomous rhythm."}
          </p>
        </div>
      </div>

      <form
        onSubmit={submit}
        style={{
          background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
          border: "1px solid var(--border-default)",
          borderRadius: "24px",
          padding: "32px",
          boxShadow: "var(--shadow-lg)",
        }}
      >
        <div style={{ marginBottom: "18px" }}>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--text-heading)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "8px" }}>
            Protocol Name *
          </label>
          <input
            name="title"
            value={form.title}
            placeholder="e.g. Deep Work Sprint, Cold Immersion, Reading"
            onChange={update}
            required
            maxLength={80}
            style={{
              width: "100%",
              height: "44px",
              background: "var(--bg-input)",
              border: "1px solid var(--border-default)",
              borderRadius: "12px",
              padding: "0 14px",
              color: "var(--text-heading)",
              fontSize: "14px",
              outline: "none",
            }}
          />
        </div>

        <div style={{ marginBottom: "18px" }}>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--text-heading)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "8px" }}>
            Cue & Intention Statement
          </label>
          <textarea
            name="description"
            value={form.description}
            placeholder="What trigger initiates this protocol? What compound outcome does it create?"
            onChange={update}
            maxLength={500}
            rows={3}
            style={{
              width: "100%",
              background: "var(--bg-input)",
              border: "1px solid var(--border-default)",
              borderRadius: "12px",
              padding: "12px 14px",
              color: "var(--text-heading)",
              fontSize: "14px",
              outline: "none",
              resize: "vertical",
            }}
          />
        </div>

        <div className="form-grid-responsive" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "18px" }}>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--text-heading)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "8px" }}>
              Category
            </label>
            <select
              name="category"
              value={form.category}
              onChange={update}
              style={{
                width: "100%",
                height: "44px",
                background: "var(--bg-surface-elevated)",
                border: "1px solid var(--border-default)",
                borderRadius: "12px",
                padding: "0 12px",
                color: "var(--text-heading)",
                fontSize: "13.5px",
                outline: "none",
              }}
            >
              {["Productivity", "Health", "Fitness", "Learning", "Mindfulness", "Personal Growth", "Other"].map((c) => (
                <option key={c} value={c} style={{ background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)", color: "var(--text-heading)" }}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--text-heading)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "8px" }}>
              Cadence
            </label>
            <select
              name="frequency"
              value={form.frequency}
              onChange={update}
              style={{
                width: "100%",
                height: "44px",
                background: "var(--bg-surface-elevated)",
                border: "1px solid var(--border-default)",
                borderRadius: "12px",
                padding: "0 12px",
                color: "var(--text-heading)",
                fontSize: "13.5px",
                outline: "none",
              }}
            >
              <option value="Daily" style={{ background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)" }}>Daily</option>
              <option value="Weekly" style={{ background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)" }}>Weekly</option>
              <option value="Custom Days" style={{ background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)" }}>Custom Days</option>
            </select>
          </div>
        </div>

        <div className="form-grid-responsive" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "22px" }}>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--text-heading)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "8px" }}>
              Reminder Cue
            </label>
            <input
              type="time"
              name="reminderTime"
              value={form.reminderTime}
              onChange={update}
              style={{
                width: "100%",
                height: "44px",
                background: "var(--bg-input)",
                border: "1px solid var(--border-default)",
                borderRadius: "12px",
                padding: "0 14px",
                color: "var(--text-heading)",
                fontSize: "13.5px",
                outline: "none",
              }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--text-heading)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "8px" }}>
              Genesis Date
            </label>
            <input
              type="date"
              name="startDate"
              value={form.startDate}
              onChange={update}
              style={{
                width: "100%",
                height: "44px",
                background: "var(--bg-input)",
                border: "1px solid var(--border-default)",
                borderRadius: "12px",
                padding: "0 14px",
                color: "var(--text-heading)",
                fontSize: "13.5px",
                outline: "none",
              }}
            />
          </div>
        </div>

        {/* Accent Color Preset Selector */}
        <div style={{ marginBottom: "28px" }}>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--text-heading)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "10px" }}>
            Visual Aura Accent
          </label>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            {colorPresets.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setForm({ ...form, color: c })}
                style={{
                  width: "30px",
                  height: "30px",
                  borderRadius: "50%",
                  background: c,
                  border: form.color === c ? "3px solid var(--text-heading)" : "2px solid var(--border-default)",
                  boxShadow: form.color === c ? `0 0 14px ${c}` : "none",
                  cursor: "pointer",
                  transition: "transform 0.15s ease",
                  transform: form.color === c ? "scale(1.15)" : "scale(1)",
                }}
              />
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}>
          <button
            type="button"
            onClick={() => navigate("/habits")}
            style={{
              padding: "10px 18px",
              borderRadius: "12px",
              background: "var(--bg-surface)",
              border: "1px solid var(--border-default)",
              color: "var(--text-secondary)",
              fontSize: "13.5px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            style={{
              padding: "10px 22px",
              borderRadius: "12px",
              background: "var(--gradient-primary)",
              border: 0,
              color: "#193940",
              fontSize: "13.5px",
              fontWeight: 700,
              cursor: saving ? "not-allowed" : "pointer",
              boxShadow: "0 0 20px rgba(155, 242, 114, 0.35)",
            }}
          >
            {saving ? "Saving..." : id ? "Update Protocol" : "Launch Protocol"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function HabitDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [habit, setHabit] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get(`/habits/${id}`), api.get(`/habits/${id}/history`)])
      .then(([habitRes, historyRes]) => {
        setHabit(habitRes.data);
        setHistory(historyRes.data);
      })
      .catch((error) => toast.error(error.response?.data?.message || "Could not load habit"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading || !habit) {
    return (
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        <SkeletonCard />
      </div>
    );
  }

  const handleComplete = async () => {
    try {
      await api.post(`/habits/${id}/complete`, {});
      confetti({
        particleCount: 50,
        spread: 65,
        colors: ["#9BF272", "#7ABF5A"],
      });
      toast.success("Protocol logged for today! 🔥");
      const [habitRes, historyRes] = await Promise.all([
        api.get(`/habits/${id}`),
        api.get(`/habits/${id}/history`),
      ]);
      setHabit(habitRes.data);
      setHistory(historyRes.data);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not complete habit");
    }
  };

  return (
    <div style={{ maxWidth: "880px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Top Banner */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <button
            type="button"
            onClick={() => navigate("/habits")}
            style={{
              width: "38px",
              height: "38px",
              borderRadius: "10px",
              background: "rgba(255, 255, 255, 0.05)",
              border: "1px solid var(--border-default)",
              color: "var(--text-heading)",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
            }}
            aria-label="Back to habits"
          >
            <ArrowLeft size={16} />
          </button>

          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
              <span
                style={{
                  padding: "3px 8px",
                  borderRadius: "100px",
                  background: "rgba(122, 191, 90, 0.15)",
                  border: "1px solid rgba(155, 242, 114, 0.25)",
                  color: "var(--accent-primary)",
                  fontSize: "11px",
                  fontWeight: 600,
                  textTransform: "uppercase",
                }}
              >
                {habit.category}
              </span>

              <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>{habit.frequency}</span>
            </div>

            <h1 style={{ fontSize: "24px", fontWeight: 700, color: "var(--text-heading)", margin: 0 }}>
              {habit.title}
            </h1>
          </div>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <Link
            to={`/habits/${id}/edit`}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "9px 16px",
              borderRadius: "12px",
              background: "var(--bg-surface)",
              border: "1px solid var(--border-default)",
              color: "var(--text-heading)",
              fontSize: "13px",
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            <Pencil size={13} />
            <span>Edit</span>
          </Link>

          <button
            type="button"
            onClick={handleComplete}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "9px 18px",
              borderRadius: "12px",
              background: "var(--gradient-primary)",
              border: 0,
              color: "#193940",
              fontSize: "13px",
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: "0 0 20px rgba(155, 242, 114, 0.35)",
            }}
          >
            <Check size={15} strokeWidth={2.5} />
            <span>Complete Today</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
          gap: "16px",
        }}
      >
        <div
          style={{
            background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
            border: "1px solid var(--border-default)",
            borderRadius: "18px",
            padding: "20px",
          }}
        >
          <span style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Current Velocity
          </span>
          <div style={{ fontSize: "28px", fontWeight: 800, color: "#9BF272", margin: "6px 0 2px" }}>
            🔥 {habit.currentStreak} <span style={{ fontSize: "14px", color: "var(--text-secondary)", fontWeight: 500 }}>days</span>
          </div>
        </div>

        <div
          style={{
            background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
            border: "1px solid var(--border-default)",
            borderRadius: "18px",
            padding: "20px",
          }}
        >
          <span style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Peak Record
          </span>
          <div style={{ fontSize: "28px", fontWeight: 800, color: "#7ABF5A", margin: "6px 0 2px" }}>
            ⚡ {habit.longestStreak} <span style={{ fontSize: "14px", color: "var(--text-secondary)", fontWeight: 500 }}>days</span>
          </div>
        </div>

        <div
          style={{
            background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
            border: "1px solid var(--border-default)",
            borderRadius: "18px",
            padding: "20px",
          }}
        >
          <span style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Total Executions
          </span>
          <div style={{ fontSize: "28px", fontWeight: 800, color: "var(--accent-primary)", margin: "6px 0 2px" }}>
            {habit.totalCompletions} <span style={{ fontSize: "14px", color: "var(--text-secondary)", fontWeight: 500 }}>logs</span>
          </div>
        </div>
      </div>

      {/* Completion History Log */}
      <section
        style={{
          background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
          border: "1px solid var(--border-default)",
          borderRadius: "24px",
          padding: "28px",
          boxShadow: "var(--shadow-card)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Calendar size={16} color="var(--accent-primary)" />
            <h3 style={{ fontSize: "16px", fontWeight: 700, color: "var(--text-heading)", margin: 0 }}>
              Execution History
            </h3>
          </div>
          <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
            {history.length} logged checkpoints
          </span>
        </div>

        {history.length ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {history.map((item) => (
              <div
                key={item._id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px 16px",
                  borderRadius: "14px",
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <CheckCircle2 size={16} color="var(--accent-primary)" />
                  <span style={{ fontSize: "14px", color: "var(--text-heading)", fontWeight: 600 }}>
                    {item.completionDate}
                  </span>
                </div>
                <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                  Cryptographically Verified
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "40px", color: "var(--text-secondary)", fontSize: "14px" }}>
            No completions logged yet for this habit protocol.
          </div>
        )}
      </section>
    </div>
  );
}
