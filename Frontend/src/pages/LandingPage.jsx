import { useEffect, useRef, useState, lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Flame,
  Users,
  Trophy,
  BarChart3,
  Bell,
  Sparkles,
  CheckCircle2,
  Shield,
  Zap,
  Target,
  Menu,
  X,
  Check,
} from "lucide-react";
import TextType from "../components/react-bits/TextType";
import Lanyard from "../components/react-bits/Lanyard";
import AnimatedList from "../components/react-bits/AnimatedList";
import CircularProgressRing from "../components/common/CircularProgressRing";
import WeeklyActivityMatrix from "../components/common/WeeklyActivityMatrix";
import ThemeToggleButton from "../components/common/ThemeToggleButton";
import { useTheme } from "../context/ThemeContext";
import { initLenisGsap } from "../utils/initLenisGsap";
import api from "../services/api";

const Ferrofluid = lazy(() => import("../components/react-bits/Ferrofluid"));

gsap.registerPlugin(ScrollTrigger);

export default function LandingPage() {
  const { theme } = useTheme();
  const landingRef = useRef(null);
  const [leaderboardRows, setLeaderboardRows] = useState([]);
  const [leaderboardStatus, setLeaderboardStatus] = useState("loading");
  const leaderboardFetcherRef = useRef(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(() => window.matchMedia("(max-width: 900px)").matches);
  const [reduceMotion, setReduceMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const compactQuery = window.matchMedia("(max-width: 900px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreferences = () => {
      setIsCompact(compactQuery.matches);
      setReduceMotion(motionQuery.matches);
    };
    compactQuery.addEventListener("change", updatePreferences);
    motionQuery.addEventListener("change", updatePreferences);
    return () => {
      compactQuery.removeEventListener("change", updatePreferences);
      motionQuery.removeEventListener("change", updatePreferences);
    };
  }, []);

  useEffect(() => {
    let active = true;
    let requestId = 0;

    const loadLeaderboard = async (showLoading = false) => {
      const currentRequestId = ++requestId;
      if (showLoading) setLeaderboardStatus("loading");

      try {
        const { data } = await api.get("/leaderboard/global", { params: { limit: 10 } });
        if (!active || currentRequestId !== requestId) return;

        const rows = Array.isArray(data.data)
          ? data.data.slice(0, 10).map((row, index) => ({
              ...row,
              rank: index + 1,
              user: {
                ...row.user,
                avatar: row.user?.avatar || row.user?.profilePicture || "",
              },
            }))
          : [];

        setLeaderboardRows(rows);
        setLeaderboardStatus(rows.length ? "ready" : "empty");
      } catch (error) {
        if (!active || currentRequestId !== requestId || error.code === "ERR_CANCELED") return;
        setLeaderboardRows([]);
        setLeaderboardStatus("error");
      }
    };

    leaderboardFetcherRef.current = loadLeaderboard;
    void loadLeaderboard();

    const refreshVisibleLeaderboard = () => {
      if (document.visibilityState === "visible") void loadLeaderboard();
    };
    const refreshInterval = window.setInterval(refreshVisibleLeaderboard, 60_000);
    window.addEventListener("focus", refreshVisibleLeaderboard);

    return () => {
      active = false;
      requestId += 1;
      window.clearInterval(refreshInterval);
      window.removeEventListener("focus", refreshVisibleLeaderboard);
      leaderboardFetcherRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!isCompact && !reduceMotion) {
      const id = window.requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => window.cancelAnimationFrame(id);
    }
  }, [leaderboardStatus, isCompact, reduceMotion]);

  useEffect(() => {
    const destroy = !isCompact && !reduceMotion ? initLenisGsap().destroy : () => {};
    const ctx = gsap.context(() => {
      if (reduceMotion) return;

      gsap.from(".hero-stagger", {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: "power3.out",
      });

      gsap.utils.toArray(".landing-reveal-section").forEach((section) => {
        gsap.from(section, {
          y: 28,
          opacity: 0,
          duration: 0.75,
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 86%",
            once: true,
          },
        });
      });
    }, landingRef);

    return () => {
      ctx.revert();
      destroy();
    };
  }, [isCompact, reduceMotion]);

  const topPerformer = leaderboardRows[0] || null;

  const features = [
    {
      icon: Target,
      title: "Daily Protocol Engine",
      description: "Structure habits with cue times, categories, and frictionless one-tap completion.",
      metric: "Daily Cadence",
    },
    {
      icon: Flame,
      title: "Streak Velocity",
      description: "Automatic streak calculations and milestone tracking that reward consistency.",
      metric: "Live Multipliers",
    },
    {
      icon: Users,
      title: "Accountability Partners",
      description: "Pair with trusted allies to verify daily progress and exchange instant cheers.",
      metric: "Mutual Sync",
    },
    {
      icon: Trophy,
      title: "Global Arena",
      description: "Compete on weekly leaderboards across global and circle-specific rankings.",
      metric: "Top 10 Live",
    },
    {
      icon: BarChart3,
      title: "Performance Telemetry",
      description: "Visualize weekly completions, monthly trajectories, and category distribution.",
      metric: "Real-Time Charts",
    },
    {
      icon: Bell,
      title: "Smart Nudges",
      description: "Stay aligned with partner cheers, streak alerts, and daily check-in reminders.",
      metric: "Instant Stream",
    },
  ];

  const steps = [
    {
      num: "01",
      title: "Design your daily protocols",
      desc: "Create custom habits or adopt curated blueprints with target frequencies and reminder cues.",
    },
    {
      num: "02",
      title: "Log & build streak momentum",
      desc: "Complete habits in one click, watch your daily ring close, and track 7-day consistency.",
    },
    {
      num: "03",
      title: "Stay accountable together",
      desc: "Connect with accountability partners, send cheers, and climb the weekly leaderboard.",
    },
  ];

  const liveActivityFeed = [
    { userName: "Alex Rivera", action: "completed", target: "Morning Deep Work", time: "2m ago", badge: "14d Streak" },
    { userName: "Maya Lin", action: "reached a milestone", target: "30-Day Consistency", time: "6m ago", type: "streak", badge: "Milestone" },
    { userName: "Jordan Vance", action: "cheered partner on", target: "Zone-2 Conditioning", time: "14m ago", badge: "Ally Cheer" },
    { userName: "Sienna Park", action: "completed", target: "Evening Digital Sunset", time: "22m ago", badge: "Verified" },
  ];

  return (
    <div
      ref={landingRef}
      className="landing-page"
      style={{ position: "relative", minHeight: "100vh", color: "var(--text-primary)" }}
    >
      {/* Floating SaaS Navigation */}
      <header
        style={{
          position: "fixed",
          top: "14px",
          left: "50%",
          transform: "translateX(-50%)",
          width: "min(1200px, calc(100% - 28px))",
          zIndex: 50,
        }}
      >
        <nav
          className="landing-nav saas-card"
          style={{
            height: "62px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 20px",
            borderRadius: "16px",
            background: "var(--bg-surface-glass)",
          }}
        >
          <Link to="/" className="brand">
            <span className="brand-icon-box">H</span>
            <span>HabiTrackr</span>
          </Link>

          <div className="landing-nav-links" style={{ display: "flex", alignItems: "center", gap: "28px" }}>
            <a href="#preview" style={{ fontSize: "13.5px", fontWeight: 500, color: "var(--text-secondary)" }}>Product</a>
            <a href="#features" style={{ fontSize: "13.5px", fontWeight: 500, color: "var(--text-secondary)" }}>Features</a>
            <a href="#how-it-works" style={{ fontSize: "13.5px", fontWeight: 500, color: "var(--text-secondary)" }}>How it Works</a>
            <a href="#community" style={{ fontSize: "13.5px", fontWeight: 500, color: "var(--text-secondary)" }}>Community</a>
          </div>

          <div className="landing-nav-actions" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <ThemeToggleButton className="theme-toggle--landing" />
            <Link to="/login" className="btn btn-subtle btn-sm">Sign In</Link>
            <Link to="/register" className="btn btn-primary btn-sm">
              <span>Get Started</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <button
            type="button"
            className="landing-mobile-toggle"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>

          {mobileMenuOpen && (
            <div className="landing-mobile-menu">
              <a href="#preview" onClick={() => setMobileMenuOpen(false)}>Product</a>
              <a href="#features" onClick={() => setMobileMenuOpen(false)}>Features</a>
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>How it Works</a>
              <a href="#community" onClick={() => setMobileMenuOpen(false)}>Community</a>
              <div style={{ padding: "6px 0" }}>
                <ThemeToggleButton showLabel />
              </div>
              <Link to="/login" onClick={() => setMobileMenuOpen(false)}>Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm" style={{ marginTop: "6px" }} onClick={() => setMobileMenuOpen(false)}>
                Get Started
              </Link>
            </div>
          )}
        </nav>
      </header>

      {/* 1. HERO SECTION */}
      <section
        style={{
          position: "relative",
          padding: "132px 24px 72px",
          overflow: "hidden",
        }}
      >
        {/* Subtle Ambient 3D Ferrofluid Backdrop (Desktop & Motion-enabled only) */}
        {!isCompact && !reduceMotion && (
          <Suspense fallback={null}>
            <div style={{ position: "absolute", inset: 0, opacity: theme === "light" ? 0.14 : 0.34, pointerEvents: "none" }}>
              <Ferrofluid
                spikeHeight={0.9}
                sharpness={2.2}
                tilt={45}
                mouseInteraction={true}
                clickPulse={false}
                brightness={0.9}
                scale={1.5}
                speed={0.35}
                lightMode={theme === "light"}
              />
            </div>
          </Suspense>
        )}

        <div style={{ maxWidth: "1120px", margin: "0 auto", position: "relative", zIndex: 2, textAlign: "center" }}>
          <div className="hero-stagger badge badge-lime" style={{ marginBottom: "20px", padding: "6px 14px" }}>
            <Sparkles size={13} />
            <span>Social Habit Operating System</span>
          </div>

          <h1
            className="hero-stagger"
            style={{
              fontSize: "clamp(36px, 5.4vw, 64px)",
              fontWeight: 800,
              lineHeight: 1.06,
              letterSpacing: "-0.035em",
              color: "var(--text-heading)",
              maxWidth: "820px",
              margin: "0 auto 18px",
            }}
          >
            Build daily habits with{" "}
            <span style={{ color: "var(--accent-primary)" }}>measurable momentum.</span>
          </h1>

          <div
            className="hero-stagger"
            style={{
              fontSize: "clamp(16px, 2vw, 20px)",
              color: "var(--text-secondary)",
              maxWidth: "620px",
              margin: "0 auto 30px",
              lineHeight: 1.55,
              minHeight: "32px",
            }}
          >
            <TextType
              texts={[
                "Track daily protocols with zero friction.",
                "Stay consistent with accountability partners.",
                "Turn small wins into unbreakable streaks.",
              ]}
              typingSpeed={55}
              deletingSpeed={30}
              pauseDelay={2200}
            />
          </div>

          <div
            className="hero-stagger"
            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "12px", flexWrap: "wrap" }}
          >
            <Link to="/register" className="btn btn-primary btn-lg">
              <span>Start Free Workspace</span>
              <ArrowRight size={16} />
            </Link>
            <a href="#how-it-works" className="btn btn-secondary btn-lg">
              <span>How It Works</span>
            </a>
          </div>

          {/* 2. PRODUCT PREVIEW / BENTO MOCKUP */}
          <div id="preview" className="hero-stagger" style={{ marginTop: "54px", textAlign: "left" }}>
            <div
              className="saas-card"
              style={{
                padding: "22px",
                background: "var(--gradient-teal-glass)",
                boxShadow: "var(--shadow-lg)",
              }}
            >
              {/* Mockup Window Chrome */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingBottom: "16px",
                  marginBottom: "18px",
                  borderBottom: "1px solid var(--border-subtle)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "var(--border-default)" }} />
                  <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "var(--border-default)" }} />
                  <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#9BF272" }} />
                  <span style={{ fontSize: "12px", color: "var(--text-tertiary)", marginLeft: "8px", fontFamily: "var(--font-mono)" }}>
                    app.habitrackr.io/dashboard
                  </span>
                </div>
                <span className="badge badge-green">Live Telemetry</span>
              </div>

              {/* Mockup Bento Content */}
              <div className="saas-bento-3">
                {/* Preview Card 1: Daily Ring */}
                <div className="saas-panel" style={{ padding: "18px", display: "flex", alignItems: "center", gap: "16px" }}>
                  <CircularProgressRing percentage={80} completed={4} total={5} size={82} strokeWidth={8} />
                  <div>
                    <div style={{ fontSize: "11.5px", color: "var(--text-tertiary)", fontWeight: 650, textTransform: "uppercase" }}>
                      Today's Execution
                    </div>
                    <div style={{ fontSize: "20px", fontWeight: 800, color: "var(--text-heading)", marginTop: "2px" }}>
                      4 of 5 Done
                    </div>
                    <div style={{ fontSize: "12px", color: "var(--accent-primary)", fontWeight: 600, marginTop: "4px" }}>
                      +14d Active Streak
                    </div>
                  </div>
                </div>

                {/* Preview Card 2: Weekly Cadence */}
                <div className="saas-panel" style={{ padding: "18px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "12px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: "12px", fontWeight: 650, color: "var(--text-secondary)" }}>Weekly Cadence</span>
                    <span className="badge badge-lime">94% Rate</span>
                  </div>
                  <WeeklyActivityMatrix days={[true, true, true, true, true, false, false]} />
                </div>

                {/* Preview Card 3: Protocol Checklist */}
                <div className="saas-panel" style={{ padding: "18px", display: "flex", flexDirection: "column", gap: "8px" }}>
                  <div style={{ fontSize: "12px", fontWeight: 650, color: "var(--text-secondary)", marginBottom: "2px" }}>
                    Active Protocols
                  </div>
                  {[
                    { title: "Morning Deep Work", done: true },
                    { title: "Zone-2 Conditioning", done: true },
                    { title: "20-Page Reading", done: false },
                  ].map((item) => (
                    <div
                      key={item.title}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        fontSize: "12.5px",
                        color: item.done ? "var(--text-secondary)" : "var(--text-heading)",
                      }}
                    >
                      <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span
                          style={{
                            width: "16px",
                            height: "16px",
                            borderRadius: "5px",
                            background: item.done ? "#9BF272" : "transparent",
                            border: item.done ? "1px solid #7ABF5A" : "1px solid var(--border-default)",
                            display: "grid",
                            placeItems: "center",
                            color: "#193940",
                          }}
                        >
                          {item.done && <Check size={11} strokeWidth={3} />}
                        </span>
                        <span style={{ textDecoration: item.done ? "line-through" : "none" }}>{item.title}</span>
                      </span>
                      <span style={{ fontSize: "11px", color: "var(--accent-primary)", fontWeight: 600 }}>
                        {item.done ? "Logged" : "Pending"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURES BENTO GRID */}
      <section
        id="features"
        className="landing-reveal-section"
        style={{ maxWidth: "1120px", margin: "0 auto", padding: "72px 24px" }}
      >
        <div style={{ maxWidth: "600px", marginBottom: "36px" }}>
          <span className="section-label">Capabilities</span>
          <h2 style={{ fontSize: "clamp(26px, 3.6vw, 38px)", marginBottom: "10px" }}>
            Everything required for lasting consistency.
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "15.5px", lineHeight: 1.6, margin: 0 }}>
            Designed to replace fragmented spreadsheets and noisy timers with one focused habit workspace.
          </p>
        </div>

        <div className="saas-bento-3">
          {features.map(({ icon: Icon, title, description, metric }) => (
            <article key={title} className="saas-card saas-card-interactive" style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "14px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span
                  style={{
                    width: "38px",
                    height: "38px",
                    borderRadius: "10px",
                    background: "var(--accent-lime-subtle)",
                    border: "1px solid var(--accent-lime-border)",
                    color: "var(--accent-primary)",
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <Icon size={18} />
                </span>
                <span className="badge badge-neutral">{metric}</span>
              </div>
              <div>
                <h3 style={{ fontSize: "16.5px", marginBottom: "6px" }}>{title}</h3>
                <p style={{ fontSize: "13.5px", color: "var(--text-secondary)", lineHeight: 1.55, margin: 0 }}>
                  {description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. HOW IT WORKS */}
      <section
        id="how-it-works"
        className="landing-reveal-section"
        style={{ maxWidth: "1120px", margin: "0 auto", padding: "64px 24px" }}
      >
        <div className="saas-card" style={{ padding: "36px 28px" }}>
          <div style={{ textAlign: "center", maxWidth: "560px", margin: "0 auto 36px" }}>
            <span className="section-label">Workflow</span>
            <h2 style={{ fontSize: "clamp(24px, 3.2vw, 34px)" }}>Three steps to automatic discipline</h2>
          </div>

          <div className="saas-bento-3">
            {steps.map((step) => (
              <div key={step.num} className="saas-panel" style={{ padding: "22px" }}>
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "13px",
                    fontWeight: 700,
                    color: "var(--accent-primary)",
                    marginBottom: "10px",
                  }}
                >
                  STEP {step.num}
                </div>
                <h3 style={{ fontSize: "16px", marginBottom: "8px" }}>{step.title}</h3>
                <p style={{ fontSize: "13.5px", color: "var(--text-secondary)", lineHeight: 1.55, margin: 0 }}>
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. COMMUNITY, ACCOUNTABILITY & DIGITAL MEMBERSHIP CARD */}
      <section
        id="community"
        className="landing-reveal-section"
        style={{ maxWidth: "1120px", margin: "0 auto", padding: "72px 24px" }}
      >
        <div className="saas-profile-split" style={{ alignItems: "center", marginBottom: "56px" }}>
          <div>
            <span className="section-label">Accountability Network</span>
            <h2 style={{ fontSize: "clamp(26px, 3.5vw, 38px)", marginBottom: "14px" }}>
              Witnessed progress builds unbreakable streaks.
            </h2>
            <p style={{ color: "var(--text-secondary)", fontSize: "15px", lineHeight: 1.65, marginBottom: "24px" }}>
              Pair with accountability partners, celebrate completed protocols in real time, and earn your dynamic HabiTrackr credential as you climb the weekly rankings.
            </p>
            <AnimatedList items={liveActivityFeed} />
          </div>

          <div style={{ display: "flex", justifyContent: "center" }}>
            {topPerformer && !isCompact && !reduceMotion ? (
              <Lanyard
                user={topPerformer.user}
                streak={topPerformer.currentStreak}
                score={topPerformer.weeklyScore}
                level={`Global Rank #${topPerformer.rank}`}
                badge="Top Performer"
              />
            ) : (
              <div className="saas-card" style={{ padding: "28px", width: "min(100%, 340px)", textAlign: "center" }}>
                <span className="badge badge-lime" style={{ marginBottom: "14px" }}>Digital Membership</span>
                <div
                  style={{
                    width: "72px",
                    height: "72px",
                    borderRadius: "50%",
                    margin: "0 auto 12px",
                    padding: "3px",
                    background: "var(--gradient-primary)",
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      borderRadius: "50%",
                      overflow: "hidden",
                      background: "#193940",
                      color: "#BAC8D9",
                      display: "grid",
                      placeItems: "center",
                      fontWeight: 800,
                      fontSize: "22px",
                    }}
                  >
                    {topPerformer?.user?.avatar ? (
                      <img src={topPerformer.user.avatar} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      topPerformer?.user?.fullName?.charAt(0) || "H"
                    )}
                  </div>
                </div>
                <h3 style={{ fontSize: "18px", marginBottom: "4px" }}>
                  {topPerformer?.user?.fullName || "Top Community Member"}
                </h3>
                <p style={{ fontSize: "12.5px", color: "var(--text-secondary)", margin: "0 0 16px" }}>
                  @{topPerformer?.user?.username || "member"} · Rank #{topPerformer?.rank || 1}
                </p>
                <div className="saas-panel" style={{ padding: "12px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                  <div>
                    <div style={{ fontSize: "10.5px", color: "var(--text-tertiary)" }}>STREAK</div>
                    <div style={{ fontSize: "15px", fontWeight: 700, color: "var(--accent-primary)" }}>
                      {topPerformer?.currentStreak || 0}d
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: "10.5px", color: "var(--text-tertiary)" }}>WEEKLY</div>
                    <div style={{ fontSize: "15px", fontWeight: 700, color: "var(--text-heading)" }}>
                      {topPerformer?.weeklyScore || 0} pts
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Live Leaderboard Preview */}
        <div className="saas-card" style={{ padding: "24px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", marginBottom: "18px" }}>
            <div>
              <h3 style={{ fontSize: "18px" }}>Weekly Global Leaderboard</h3>
              <p style={{ fontSize: "13px", color: "var(--text-secondary)", margin: "3px 0 0" }}>
                Live top performers ranked by weekly completions.
              </p>
            </div>
            <Link to="/register" className="btn btn-secondary btn-sm">
              Join the Arena
            </Link>
          </div>

          {leaderboardStatus === "loading" ? (
            <div style={{ padding: "32px", textAlign: "center", color: "var(--text-secondary)", fontSize: "13.5px" }}>
              Loading live leaderboard...
            </div>
          ) : leaderboardStatus === "error" ? (
            <div style={{ padding: "32px", textAlign: "center", color: "var(--text-secondary)", fontSize: "13.5px" }}>
              Leaderboard temporarily unavailable.{" "}
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => leaderboardFetcherRef.current?.(true)}>
                Retry
              </button>
            </div>
          ) : leaderboardStatus === "empty" ? (
            <div style={{ padding: "32px", textAlign: "center", color: "var(--text-secondary)", fontSize: "13.5px" }}>
              No ranked members yet this week.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {leaderboardRows.slice(0, 10).map((row) => (
                <div
                  key={row.user?._id || row.rank}
                  className="landing-leaderboard-row"
                  style={{
                    display: "grid",
                    gridTemplateColumns: "40px 38px 1fr 130px 110px",
                    alignItems: "center",
                    gap: "12px",
                    padding: "11px 14px",
                    borderRadius: "12px",
                    background: row.rank === 1 ? "var(--accent-lime-subtle)" : "var(--bg-surface-subtle)",
                    border: row.rank === 1 ? "1px solid var(--accent-lime-border)" : "1px solid var(--border-subtle)",
                  }}
                >
                  <span style={{ fontFamily: "var(--font-mono)", fontWeight: 800, fontSize: "13.5px", color: row.rank === 1 ? "var(--accent-primary)" : "var(--text-secondary)" }}>
                    #{row.rank}
                  </span>

                  <div
                    style={{
                      width: "34px",
                      height: "34px",
                      borderRadius: "50%",
                      overflow: "hidden",
                      background: "var(--gradient-primary)",
                      color: "#193940",
                      display: "grid",
                      placeItems: "center",
                      fontWeight: 700,
                      fontSize: "13px",
                    }}
                  >
                    {row.user?.avatar ? (
                      <img src={row.user.avatar} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      row.user?.fullName?.charAt(0) || "U"
                    )}
                  </div>

                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: "13.5px", fontWeight: 650, color: "var(--text-heading)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {row.user?.fullName || "Member"}
                    </div>
                    <div style={{ fontSize: "11.5px", color: "var(--text-tertiary)" }}>
                      @{row.user?.username || "member"}
                    </div>
                  </div>

                  <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-heading)" }}>
                    {row.weeklyScore} completed
                  </div>

                  <div style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "12.5px", fontWeight: 700, color: "var(--accent-primary)" }}>
                    <Flame size={13} />
                    <span>{row.currentStreak}d</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. CTA SECTION */}
      <section className="landing-reveal-section" style={{ maxWidth: "1120px", margin: "0 auto", padding: "32px 24px 88px" }}>
        <div
          className="saas-card"
          style={{
            padding: "56px 28px",
            textAlign: "center",
            background: "var(--gradient-teal-glass)",
          }}
        >
          <span className="section-label">Ready to start</span>
          <h2 style={{ fontSize: "clamp(26px, 3.8vw, 42px)", maxWidth: "620px", margin: "0 auto 12px" }}>
            Turn daily discipline into your default operating system.
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "15.5px", maxWidth: "520px", margin: "0 auto 28px" }}>
            Create your free HabiTrackr workspace in seconds and start building measurable streaks today.
          </p>
          <Link to="/register" className="btn btn-primary btn-lg">
            <span>Create Free Account</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* 7. PROFESSIONAL SAAS FOOTER */}
      <footer style={{ borderTop: "1px solid var(--border-subtle)", padding: "40px 24px" }}>
        <div
          style={{
            maxWidth: "1120px",
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "20px",
            fontSize: "13px",
            color: "var(--text-secondary)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span className="brand-icon-box" style={{ width: "26px", height: "26px", fontSize: "13px" }}>H</span>
            <strong style={{ color: "var(--text-heading)" }}>HabiTrackr</strong>
            <span>· Social Habit Operating System</span>
          </div>

          <div style={{ display: "flex", gap: "22px", flexWrap: "wrap" }}>
            <a href="#preview">Product</a>
            <a href="#features">Features</a>
            <a href="#how-it-works">Workflow</a>
            <a href="#community">Community</a>
            <Link to="/login">Sign In</Link>
            <Link to="/register">Sign Up</Link>
          </div>

          <div style={{ color: "var(--text-tertiary)" }}>© 2026 HabiTrackr</div>
        </div>
      </footer>
    </div>
  );
}
