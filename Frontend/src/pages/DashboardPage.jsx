import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Check,
  Flame,
  Target,
  TrendingUp,
  Plus,
  Clock,
  Sparkles,
  Users,
  Compass,
  Trophy,
  Award,
  Bell,
  CheckCircle2,
  ArrowUpRight,
} from "lucide-react";
import confetti from "canvas-confetti";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import CircularProgressRing from "../components/common/CircularProgressRing";
import WeeklyActivityMatrix from "../components/common/WeeklyActivityMatrix";
import { SkeletonCard, SkeletonRow } from "../components/common/SkeletonLoader";

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [activity, setActivity] = useState(null);
  const [weeklyChart, setWeeklyChart] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [togglingIds, setTogglingIds] = useState({});

  const loadDashboard = async () => {
    try {
      const [statsRes, activityRes, weeklyRes, leaderboardRes, notifRes] = await Promise.all([
        api.get("/dashboard/stats"),
        api.get("/dashboard/activity"),
        api.get("/analytics/weekly").catch(() => ({ data: [] })),
        api.get("/leaderboard/global", { params: { limit: 3 } }).catch(() => ({ data: { data: [] } })),
        api.get("/notifications").catch(() => ({ data: [] })),
      ]);
      setData(statsRes.data);
      setActivity(activityRes.data);
      setWeeklyChart(Array.isArray(weeklyRes.data) ? weeklyRes.data : []);
      setLeaderboard(leaderboardRes.data?.data?.slice(0, 3) || []);
      setNotifications(Array.isArray(notifRes.data) ? notifRes.data.slice(0, 3) : []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDashboard();
  }, []);

  const handleToggleHabit = async (habit) => {
    if (togglingIds[habit._id]) return;
    setTogglingIds((prev) => ({ ...prev, [habit._id]: true }));
    try {
      const { data: res } = await api.post(`/habits/${habit._id}/toggle`, {});
      if (res?.completed) {
        confetti({
          particleCount: 45,
          spread: 60,
          origin: { y: 0.7 },
          colors: ["#9BF272", "#7ABF5A", "#BAC8D9", "#193940"],
        });
        toast.success(`Completed "${habit.title}"`);
      } else {
        toast(`Marked "${habit.title}" as pending`);
      }
      await loadDashboard();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update habit status");
    } finally {
      setTogglingIds((prev) => ({ ...prev, [habit._id]: false }));
    }
  };

  const handleCheer = async (partnerId, partnerName) => {
    try {
      await api.post(`/partners/${partnerId}/encourage`, {
        messageType: "You're Doing Amazing!",
      });
      confetti({ particleCount: 25, spread: 45, colors: ["#9BF272", "#7ABF5A"] });
      toast.success(`Cheer sent to ${partnerName || "partner"}`);
    } catch {
      toast.error("Could not send cheer");
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div className="saas-bento-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
        <SkeletonRow />
        <SkeletonRow />
        <SkeletonRow />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="saas-card" style={{ padding: "48px 24px", textAlign: "center", maxWidth: "460px", margin: "40px auto" }}>
        <h3 style={{ fontSize: "18px", marginBottom: "8px" }}>Dashboard telemetry unavailable</h3>
        <p style={{ fontSize: "13.5px", color: "var(--text-secondary)", margin: "0 0 20px" }}>
          Ensure the backend connection is active and try again.
        </p>
        <button type="button" onClick={loadDashboard} className="btn btn-primary btn-sm">
          Retry Connection
        </button>
      </div>
    );
  }

  const completionPercentage =
    data.totalHabits > 0 ? Math.round((data.completedToday / data.totalHabits) * 100) : 0;

  const todayFormatted = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  const habitsList = data.habits || [];
  const filteredHabits = habitsList.filter((habit) => {
    if (filter === "completed") return habit.completedToday;
    if (filter === "pending") return !habit.completedToday;
    return true;
  });

  const longestStreak = data.longestStreak || data.bestStreak || data.currentStreak || 0;
  const maxWeeklyVal = Math.max(1, ...weeklyChart.map((d) => d.completions || 0));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
      {/* 1. PERSONALIZED WELCOME HEADER */}
      <section
        className="saas-card"
        style={{
          padding: "24px 28px",
          background: "var(--gradient-teal-glass)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "18px",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", flexWrap: "wrap" }}>
            <span className="badge badge-neutral">{todayFormatted}</span>
            {data.currentStreak > 0 && (
              <span className="badge badge-lime">
                <Flame size={12} />
                <span>{data.currentStreak}d Streak Active</span>
              </span>
            )}
          </div>
          <h1 style={{ fontSize: "clamp(22px, 2.4vw, 28px)", letterSpacing: "-0.03em", marginBottom: "4px" }}>
            Welcome back, {user?.fullName?.split(" ")[0] || "Member"}
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "13.5px", margin: 0 }}>
            {completionPercentage === 100 && data.totalHabits > 0
              ? "All daily protocols completed. Excellent consistency today."
              : `${data.completedToday} of ${data.totalHabits} daily protocols logged today.`}
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <Link to="/explore" className="btn btn-secondary btn-sm">
            <Compass size={14} />
            <span>Explore Blueprints</span>
          </Link>
          <Link to="/habits/new" className="btn btn-primary btn-sm">
            <Plus size={14} />
            <span>New Habit</span>
          </Link>
        </div>
      </section>

      {/* 2. BENTO KPI STRIP */}
      <section className="saas-bento-4">
        {/* Daily Progress */}
        <div className="saas-card" style={{ padding: "20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-secondary)", fontSize: "11.5px", fontWeight: 650, textTransform: "uppercase" }}>
              <Target size={14} color="#9BF272" />
              <span>Daily Progress</span>
            </div>
            <div style={{ fontSize: "28px", fontWeight: 800, color: "var(--text-heading)", marginTop: "6px", letterSpacing: "-0.03em" }}>
              {completionPercentage}%
            </div>
            <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "2px" }}>
              {data.completedToday}/{data.totalHabits} completed
            </div>
          </div>
          <CircularProgressRing percentage={completionPercentage} completed={data.completedToday} total={data.totalHabits} size={68} strokeWidth={6} />
        </div>

        {/* Current Streak */}
        <div className="saas-card" style={{ padding: "20px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-secondary)", fontSize: "11.5px", fontWeight: 650, textTransform: "uppercase" }}>
              <Flame size={14} color="#9BF272" />
              <span>Current Streak</span>
            </span>
            <span className="badge badge-lime">Live</span>
          </div>
          <div style={{ fontSize: "28px", fontWeight: 800, color: "var(--text-heading)", marginTop: "8px", letterSpacing: "-0.03em" }}>
            {data.currentStreak || 0} <span style={{ fontSize: "13px", fontWeight: 500, color: "var(--text-secondary)" }}>days</span>
          </div>
          <div style={{ fontSize: "12px", color: "var(--accent-primary)", marginTop: "4px", display: "flex", alignItems: "center", gap: "4px" }}>
            <Sparkles size={12} />
            <span>Momentum active</span>
          </div>
        </div>

        {/* Longest Streak */}
        <div className="saas-card" style={{ padding: "20px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-secondary)", fontSize: "11.5px", fontWeight: 650, textTransform: "uppercase" }}>
              <Award size={14} color="#7ABF5A" />
              <span>Longest Streak</span>
            </span>
            <span className="badge badge-green">Record</span>
          </div>
          <div style={{ fontSize: "28px", fontWeight: 800, color: "var(--text-heading)", marginTop: "8px", letterSpacing: "-0.03em" }}>
            {longestStreak} <span style={{ fontSize: "13px", fontWeight: 500, color: "var(--text-secondary)" }}>days</span>
          </div>
          <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "4px" }}>
            Personal consistency peak
          </div>
        </div>

        {/* Productivity & Weekly Matrix */}
        <div className="saas-card" style={{ padding: "20px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "10px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-secondary)", fontSize: "11.5px", fontWeight: 650, textTransform: "uppercase" }}>
            <TrendingUp size={14} color="#7ABF5A" />
            <span>Weekly Cadence</span>
          </div>
          <WeeklyActivityMatrix />
          <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
            Mon–Sun adherence matrix
          </div>
        </div>
      </section>

      {/* 3. ASYMMETRIC MAIN WORKSPACE */}
      <div className="saas-dashboard-split">
        {/* LEFT: TODAY'S HABITS + WEEKLY ACTIVITY BAR CHART */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* Today's Habits */}
          <section className="saas-card" style={{ padding: "24px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px",
                marginBottom: "18px",
                paddingBottom: "14px",
                borderBottom: "1px solid var(--border-subtle)",
              }}
            >
              <div>
                <h2 style={{ fontSize: "17px" }}>Today's Habits</h2>
                <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                  {filteredHabits.length} {filteredHabits.length === 1 ? "protocol" : "protocols"} shown
                </span>
              </div>

              <div className="saas-segmented">
                {["all", "pending", "completed"].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`saas-segmented-btn${filter === tab ? " is-active" : ""}`}
                    style={{ textTransform: "capitalize" }}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {filteredHabits.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {filteredHabits.map((habit) => {
                  const isCompleted = Boolean(habit.completedToday);
                  return (
                    <div
                      key={habit._id}
                      className="saas-panel"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "14px",
                        padding: "13px 16px",
                        borderColor: isCompleted ? "var(--accent-green-border)" : "var(--border-subtle)",
                        background: isCompleted ? "var(--accent-green-subtle)" : "var(--bg-surface-subtle)",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
                        <button
                          type="button"
                          onClick={() => handleToggleHabit(habit)}
                          disabled={Boolean(togglingIds[habit._id])}
                          aria-label={isCompleted ? `Mark ${habit.title} as pending` : `Complete ${habit.title}`}
                          aria-pressed={isCompleted}
                          style={{
                            width: "28px",
                            height: "28px",
                            borderRadius: "8px",
                            border: isCompleted ? "none" : "1.5px solid var(--border-default)",
                            background: isCompleted ? "var(--gradient-primary)" : "var(--bg-input)",
                            color: "#193940",
                            display: "grid",
                            placeItems: "center",
                            flexShrink: 0,
                            cursor: togglingIds[habit._id] ? "wait" : "pointer",
                            opacity: togglingIds[habit._id] ? 0.6 : 1,
                            transition: "transform 140ms ease, opacity 140ms ease",
                          }}
                        >
                          {isCompleted && <Check size={15} strokeWidth={3} />}
                        </button>

                        <div style={{ minWidth: 0 }}>
                          <Link
                            to={`/habits/${habit._id}`}
                            style={{
                              fontSize: "14.5px",
                              fontWeight: 650,
                              color: isCompleted ? "var(--text-secondary)" : "var(--text-heading)",
                              textDecoration: isCompleted ? "line-through" : "none",
                              display: "block",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {habit.title}
                          </Link>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "2px", fontSize: "11.5px", color: "var(--text-tertiary)" }}>
                            <span>{habit.category || "General"}</span>
                            {habit.reminderTime && (
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "3px" }}>
                                <Clock size={11} />
                                {habit.reminderTime}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <span className="badge badge-lime" style={{ flexShrink: 0 }}>
                        <Flame size={12} />
                        <span>{habit.currentStreak || 0}d</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="saas-panel" style={{ padding: "32px 16px", textAlign: "center" }}>
                <p style={{ color: "var(--text-secondary)", fontSize: "13.5px", margin: "0 0 14px" }}>
                  {filter === "pending" ? "Every habit for today is complete." : "No habits match this filter."}
                </p>
                <Link to="/habits/new" className="btn btn-primary btn-sm">
                  <Plus size={14} />
                  <span>Create Habit</span>
                </Link>
              </div>
            )}
          </section>

          {/* Weekly Activity Visualization */}
          <section className="saas-card" style={{ padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
              <div>
                <h2 style={{ fontSize: "17px" }}>Weekly Activity</h2>
                <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                  Completions across the last 7 days
                </span>
              </div>
              <Link to="/analytics" className="btn btn-subtle btn-sm" style={{ color: "var(--accent-primary)" }}>
                <span>Full Analytics</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>

            {weeklyChart.length > 0 ? (
              <div style={{ display: "grid", gridTemplateColumns: `repeat(${weeklyChart.length}, minmax(0, 1fr))`, gap: "10px", alignItems: "end", height: "130px", paddingTop: "16px" }}>
                {weeklyChart.map((d) => {
                  const pct = Math.max(10, Math.round(((d.completions || 0) / maxWeeklyVal) * 100));
                  return (
                    <div key={d.day} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", height: "100%", justifyContent: "flex-end" }}>
                      <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-secondary)" }}>
                        {d.completions || 0}
                      </span>
                      <div
                        style={{
                          width: "100%",
                          maxWidth: "36px",
                          height: `${pct}%`,
                          borderRadius: "8px 8px 4px 4px",
                          background: (d.completions || 0) > 0 ? "var(--gradient-primary)" : "var(--bg-surface-subtle)",
                          border: "1px solid var(--border-subtle)",
                          transition: "height 0.4s ease",
                        }}
                      />
                      <span style={{ fontSize: "11px", color: "var(--text-tertiary)", fontWeight: 600 }}>
                        {d.day}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ padding: "20px", textAlign: "center", color: "var(--text-secondary)", fontSize: "13px" }}>
                Complete habits to populate your 7-day activity chart.
              </div>
            )}
          </section>
        </div>

        {/* RIGHT RAIL: LEADERBOARD PREVIEW + PARTNER ACTIVITY + RECENT NOTIFICATIONS */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* Leaderboard Preview */}
          <section className="saas-card" style={{ padding: "22px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Trophy size={16} color="#9BF272" />
                <h3 style={{ fontSize: "15.5px" }}>Leaderboard Preview</h3>
              </div>
              <Link to="/leaderboard" style={{ fontSize: "12px", color: "var(--accent-primary)", fontWeight: 600 }}>
                Full Board →
              </Link>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {leaderboard.length > 0 ? (
                leaderboard.map((item, idx) => (
                  <div
                    key={item._id || idx}
                    className="saas-panel"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "10px 12px",
                      background: idx === 0 ? "var(--accent-lime-subtle)" : "var(--bg-surface-subtle)",
                      borderColor: idx === 0 ? "var(--accent-lime-border)" : "var(--border-subtle)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                      <span
                        style={{
                          width: "22px",
                          height: "22px",
                          borderRadius: "50%",
                          background: idx === 0 ? "var(--gradient-primary)" : "var(--bg-surface-elevated)",
                          color: idx === 0 ? "#193940" : "var(--text-heading)",
                          fontWeight: 800,
                          fontSize: "11px",
                          display: "grid",
                          placeItems: "center",
                          flexShrink: 0,
                        }}
                      >
                        {idx + 1}
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: "13px", fontWeight: 650, color: "var(--text-heading)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {item.user?.fullName || "Member"}
                        </div>
                        <div style={{ fontSize: "11px", color: "var(--text-tertiary)" }}>
                          @{item.user?.username || "member"}
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <div style={{ fontSize: "12.5px", fontWeight: 700, color: "var(--accent-primary)" }}>
                        {item.weeklyScore || 0} pts
                      </div>
                      <div style={{ fontSize: "10.5px", color: "var(--text-tertiary)" }}>
                        {item.currentStreak || 0}d
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: "center", padding: "14px", color: "var(--text-secondary)", fontSize: "12.5px" }}>
                  No leaderboard rankings yet this week.
                </div>
              )}
            </div>
          </section>

          {/* Accountability Partner Activity */}
          <section className="saas-card" style={{ padding: "22px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Users size={16} color="#7ABF5A" />
                <h3 style={{ fontSize: "15.5px" }}>Partner Activity</h3>
              </div>
              <Link to="/partners" style={{ fontSize: "12px", color: "#7ABF5A", fontWeight: 600 }}>
                Manage →
              </Link>
            </div>

            {activity?.completions?.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {activity.completions.slice(0, 3).map((item) => (
                  <div
                    key={item._id}
                    className="saas-panel"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "10px",
                      padding: "10px 12px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                      <div
                        style={{
                          width: "28px",
                          height: "28px",
                          borderRadius: "8px",
                          background: "var(--accent-green-subtle)",
                          color: "var(--accent-primary)",
                          display: "grid",
                          placeItems: "center",
                          flexShrink: 0,
                        }}
                      >
                        <CheckCircle2 size={14} />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-heading)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {item.habit?.title || "Daily protocol"}
                        </div>
                        <div style={{ fontSize: "11px", color: "var(--text-tertiary)" }}>
                          {item.user?.fullName || "Partner"} completed
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCheer(item.user?._id || item._id, item.user?.fullName)}
                      className="btn btn-secondary btn-sm"
                      style={{ minHeight: "28px", padding: "0 10px", fontSize: "11.5px" }}
                    >
                      Cheer
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "16px 8px", color: "var(--text-secondary)", fontSize: "12.5px" }}>
                No partner activity logged yet today.
              </div>
            )}
          </section>

          {/* Recent Notifications */}
          <section className="saas-card" style={{ padding: "22px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Bell size={16} color="#9BF272" />
                <h3 style={{ fontSize: "15.5px" }}>Recent Notifications</h3>
              </div>
              <Link to="/notifications" style={{ fontSize: "12px", color: "var(--accent-primary)", fontWeight: 600 }}>
                View All →
              </Link>
            </div>

            {notifications.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {notifications.map((n) => (
                  <div
                    key={n._id}
                    className="saas-panel"
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "10px",
                      padding: "10px 12px",
                      borderColor: !n.isRead ? "var(--accent-lime-border)" : "var(--border-subtle)",
                    }}
                  >
                    <span
                      style={{
                        width: "8px",
                        height: "8px",
                        borderRadius: "50%",
                        marginTop: "5px",
                        background: !n.isRead ? "#9BF272" : "var(--border-default)",
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "12.5px", color: "var(--text-heading)", lineHeight: 1.4 }}>
                        {n.message}
                      </div>
                      <div style={{ fontSize: "11px", color: "var(--text-tertiary)", marginTop: "2px" }}>
                        {new Date(n.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "14px", color: "var(--text-secondary)", fontSize: "12.5px" }}>
                You're all caught up.
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
