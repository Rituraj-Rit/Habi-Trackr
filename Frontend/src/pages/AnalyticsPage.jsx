import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { BarChart2, TrendingUp, Zap, Award, Target, Flame } from "lucide-react";
import api from "../services/api";
import { SkeletonCard } from "../components/common/SkeletonLoader";

function CustomChartTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div
        style={{
          background: "var(--bg-surface-elevated)",
          border: "1px solid rgba(255, 255, 255, 0.15)",
          borderRadius: "10px",
          padding: "8px 12px",
          boxShadow: "0 10px 25px rgba(0, 0, 0, 0.6)",
          fontSize: "12px",
        }}
      >
        <div style={{ color: "var(--text-secondary)", marginBottom: "3px", fontWeight: 600 }}>
          {label}
        </div>
        <div style={{ fontWeight: 700, color: "var(--accent-primary)" }}>
          {payload[0].name || "Logged"}: {payload[0].value}
        </div>
      </div>
    );
  }
  return null;
}

export default function AnalyticsPage() {
  const [weekly, setWeekly] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/analytics/weekly"),
      api.get("/analytics/monthly"),
      api.get("/analytics/overview"),
    ])
      .then(([w, m, o]) => {
        setWeekly(w.data);
        setMonthly(m.data);
        setOverview(o.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const pieData = overview
    ? Object.entries(overview.categoryCounts).map(([name, value]) => ({ name, value }))
    : [];
  const palette = ["#9BF272", "#7ABF5A", "#BAC8D9", "#193940", "rgba(155, 242, 114, 0.65)", "rgba(122, 191, 90, 0.65)"];

  if (loading) {
    return (
      <div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginBottom: "20px" }}>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
        <SkeletonCard />
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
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
          Performance Telemetry
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "14px", margin: "4px 0 0" }}>
          Longitudinal adherence tracking, category distributions, and compound streak analytics.
        </p>
      </div>

      {/* Metrics Row */}
      {overview && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "18px",
          }}
        >
          <div
            style={{
              background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
              border: "1px solid var(--border-default)",
              borderRadius: "20px",
              padding: "22px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px" }}>
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "8px",
                  background: "rgba(122, 191, 90, 0.15)",
                  color: "var(--accent-primary)",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <Target size={15} />
              </div>
              <span style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Total Executed
              </span>
            </div>
            <div style={{ fontSize: "30px", fontWeight: 800, color: "var(--text-heading)" }}>
              {overview.totalCompletions}
            </div>
            <div style={{ fontSize: "12px", color: "var(--accent-primary)", marginTop: "4px" }}>
              Lifetime completed routines
            </div>
          </div>

          <div
            style={{
              background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
              border: "1px solid var(--border-default)",
              borderRadius: "20px",
              padding: "22px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px" }}>
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "8px",
                  background: "var(--accent-lime-subtle)",
                  color: "#9BF272",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <Flame size={15} />
              </div>
              <span style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Highest Streak
              </span>
            </div>
            <div style={{ fontSize: "30px", fontWeight: 800, color: "var(--text-heading)" }}>
              {overview.bestStreak} <span style={{ fontSize: "14px", color: "var(--text-secondary)", fontWeight: 500 }}>days</span>
            </div>
            <div style={{ fontSize: "12px", color: "#9BF272", marginTop: "4px" }}>
              Personal benchmark
            </div>
          </div>

          <div
            style={{
              background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
              border: "1px solid var(--border-default)",
              borderRadius: "20px",
              padding: "22px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px" }}>
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "8px",
                  background: "var(--accent-green-subtle)",
                  color: "#7ABF5A",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <TrendingUp size={15} />
              </div>
              <span style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Adherence Rate
              </span>
            </div>
            <div style={{ fontSize: "30px", fontWeight: 800, color: "var(--text-heading)" }}>
              {overview.averageCompletionRate}%
            </div>
            <div style={{ fontSize: "12px", color: "#7ABF5A", marginTop: "4px" }}>
              Mean consistency factor
            </div>
          </div>

          <div
            style={{
              background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
              border: "1px solid var(--border-default)",
              borderRadius: "20px",
              padding: "22px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px" }}>
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "8px",
                  background: "rgba(56, 189, 248, 0.12)",
                  color: "#7ABF5A",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <Award size={15} />
              </div>
              <span style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Active Protocols
              </span>
            </div>
            <div style={{ fontSize: "30px", fontWeight: 800, color: "var(--text-heading)" }}>
              {overview.activeHabitsCount}
            </div>
            <div style={{ fontSize: "12px", color: "#7ABF5A", marginTop: "4px" }}>
              Running simultaneously
            </div>
          </div>
        </div>
      )}

      {/* Chart 1: 7-Day Completion Velocity */}
      <section
        style={{
          background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
          border: "1px solid var(--border-default)",
          borderRadius: "24px",
          padding: "28px",
          boxShadow: "var(--shadow-card)",
        }}
      >
        <h2 style={{ fontSize: "17px", fontWeight: 700, color: "var(--text-heading)", margin: "0 0 6px" }}>
          7-Day Completion Velocity
        </h2>
        <p style={{ fontSize: "13px", color: "var(--text-secondary)", margin: "0 0 24px" }}>
          Daily completed protocols across the trailing seven days.
        </p>

        <div style={{ height: "260px", width: "100%" }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weekly}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" />
              <XAxis dataKey="day" stroke="var(--text-secondary)" fontSize={12} tickLine={false} />
              <YAxis stroke="var(--text-secondary)" fontSize={12} tickLine={false} allowDecimals={false} />
              <Tooltip content={<CustomChartTooltip />} />
              <Bar dataKey="completions" fill="#9BF272" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Charts 2 & 3 Grid: Monthly Curve + Category Distribution */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: "24px" }}>
        {/* Monthly Curve */}
        <section
          style={{
            background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
            border: "1px solid var(--border-default)",
            borderRadius: "24px",
            padding: "28px",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <h2 style={{ fontSize: "17px", fontWeight: 700, color: "var(--text-heading)", margin: "0 0 6px" }}>
            Monthly Execution Arc
          </h2>
          <p style={{ fontSize: "13px", color: "var(--text-secondary)", margin: "0 0 24px" }}>
            Trailing 4-week compounding progress.
          </p>

          <div style={{ height: "220px", width: "100%" }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" />
                <XAxis dataKey="week" stroke="var(--text-secondary)" fontSize={12} tickLine={false} />
                <YAxis stroke="var(--text-secondary)" fontSize={12} tickLine={false} allowDecimals={false} />
                <Tooltip content={<CustomChartTooltip />} />
                <Line
                  type="monotone"
                  dataKey="completions"
                  stroke="#7ABF5A"
                  strokeWidth={3}
                  dot={{ fill: "#7ABF5A", r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Category Distribution */}
        <section
          style={{
            background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
            border: "1px solid var(--border-default)",
            borderRadius: "24px",
            padding: "28px",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <h2 style={{ fontSize: "17px", fontWeight: 700, color: "var(--text-heading)", margin: "0 0 6px" }}>
            Category Distribution
          </h2>
          <p style={{ fontSize: "13px", color: "var(--text-secondary)", margin: "0 0 24px" }}>
            Habits allocated across personal domains.
          </p>

          <div style={{ height: "220px", width: "100%" }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={palette[index % palette.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
