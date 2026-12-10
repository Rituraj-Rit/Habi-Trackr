import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import gsap from "gsap";
import {
  LayoutDashboard,
  CheckSquare,
  Compass,
  Users,
  Trophy,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LogOut,
  Menu,
  X,
  Plus,
  Calendar,
  BarChart3,
  Search,
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ThemeToggleButton from "../components/common/ThemeToggleButton";
import api from "../services/api";

const navItems = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/habits", icon: CheckSquare, label: "My Habits" },
  { to: "/explore", icon: Compass, label: "Explore Habits" },
  { to: "/partners", icon: Users, label: "Accountability" },
  { to: "/leaderboard", icon: Trophy, label: "Leaderboard" },
  { to: "/calendar", icon: Calendar, label: "Calendar" },
  { to: "/analytics", icon: BarChart3, label: "Analytics" },
  { to: "/notifications", icon: Bell, label: "Notifications" },
  { to: "/profile", icon: User, label: "Profile & Card" },
  { to: "/settings", icon: Settings, label: "Settings" },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const mainRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem("habitrackr-sidebar-collapsed") === "true";
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  useEffect(() => {
    localStorage.setItem("habitrackr-sidebar-collapsed", collapsed);
  }, [collapsed]);

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
    setQuickQuery("");
    setSearchFocused(false);

    if (mainRef.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          mainRef.current,
          { opacity: 0, y: 6 },
          { opacity: 1, y: 0, duration: 0.24, ease: "power2.out", clearProps: "transform" }
        );
      });
      return () => ctx.revert();
    }
  }, [location.pathname]);

  useEffect(() => {
    let active = true;
    api
      .get("/notifications")
      .then(({ data }) => {
        if (active && Array.isArray(data)) {
          setNotifications(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [location.pathname]);

  // Close navbar dropdowns on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    const handleKey = (e) => {
      if (e.key === "Escape") {
        setNotifOpen(false);
        setProfileOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const matchingNav = quickQuery.trim()
    ? navItems.filter((item) => item.label.toLowerCase().includes(quickQuery.trim().toLowerCase()))
    : [];

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.startsWith("/dashboard")) return "Dashboard";
    if (path.startsWith("/habits/new")) return "Create Protocol";
    if (path.startsWith("/habits")) return "My Habits";
    if (path.startsWith("/explore")) return "Explore Blueprints";
    if (path.startsWith("/partners") || path.startsWith("/friends")) return "Accountability Partners";
    if (path.startsWith("/leaderboard")) return "Leaderboard";
    if (path.startsWith("/notifications")) return "Notifications";
    if (path.startsWith("/profile")) return "Profile & Membership";
    if (path.startsWith("/settings")) return "Settings";
    if (path.startsWith("/calendar")) return "Calendar";
    if (path.startsWith("/analytics")) return "Analytics";
    return "Workspace";
  };

  const avatarSrc = user?.profilePicture || user?.avatar;
  const avatarInitial = user?.fullName?.trim()?.charAt(0)?.toUpperCase() || "U";

  return (
    <div className="app-shell">
      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="app-sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Collapsible Glass Sidebar */}
      <aside
        id="app-sidebar"
        aria-label="Main navigation"
        className={`app-sidebar${collapsed ? " is-collapsed" : ""}${mobileOpen ? " is-mobile-open" : ""}`}
      >
        {/* Top Brand + Collapse/Close Controls */}
        <div className="app-sidebar-header">
          <NavLink to="/dashboard" className="brand" onClick={() => setMobileOpen(false)}>
            <span className="brand-icon-box">H</span>
            {!collapsed && <span>HabiTrackr</span>}
          </NavLink>

          <button
            type="button"
            className="app-sidebar-collapse-btn"
            onClick={() => setCollapsed((prev) => !prev)}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>

          <button
            type="button"
            className="app-sidebar-mobile-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X size={16} />
          </button>
        </div>

        {/* Quick Create Protocol CTA */}
        <div className="app-sidebar-cta">
          <NavLink
            to="/habits/new"
            className="btn btn-primary btn-sm"
            style={{ width: "100%", height: "38px", padding: collapsed ? "0" : "0 12px" }}
            title="New Protocol"
            onClick={() => setMobileOpen(false)}
          >
            <Plus size={16} />
            {!collapsed && <span>New Protocol</span>}
          </NavLink>
        </div>

        {/* Scrollable Nav Items */}
        <nav className="app-sidebar-nav">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `app-sidebar-link${isActive ? " is-active" : ""}`}
              title={collapsed ? label : undefined}
            >
              <Icon size={17} style={{ flexShrink: 0 }} />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Bottom Footer */}
        <div className="app-sidebar-footer">
          <ThemeToggleButton className="theme-toggle--mobile" showLabel={!collapsed} />

          <NavLink
            to="/profile"
            className="app-sidebar-user"
            onClick={() => setMobileOpen(false)}
            title={collapsed ? user?.fullName || "Profile" : undefined}
          >
            <span className="app-avatar-circle">
              {avatarSrc ? <img src={avatarSrc} alt="" /> : avatarInitial}
            </span>
            {!collapsed && (
              <div style={{ minWidth: 0, overflow: "hidden" }}>
                <div style={{ fontSize: "13px", fontWeight: 650, color: "var(--text-heading)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {user?.fullName || "Member"}
                </div>
                <div style={{ fontSize: "11px", color: "var(--text-tertiary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  @{user?.username || "profile"}
                </div>
              </div>
            )}
          </NavLink>

          <button
            type="button"
            onClick={handleLogout}
            className="app-sidebar-logout"
            title={collapsed ? "Log Out" : undefined}
          >
            <LogOut size={16} style={{ flexShrink: 0 }} />
            {!collapsed && <span>Log Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area (Navbar + Page Content) */}
      <div className="app-main-column">
        <header className="app-navbar">
          <div className="app-navbar-left">
            <button
              type="button"
              className="mobile-nav-toggle"
              onClick={() => {
                setCollapsed(false);
                setMobileOpen((prev) => !prev);
              }}
              aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileOpen}
              aria-controls="app-sidebar"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>

            <div className="workspace-breadcrumbs">
              <span className="workspace-brand" style={{ color: "var(--text-secondary)" }}>HabiTrackr</span>
              <span className="workspace-breadcrumb-separator" style={{ color: "var(--text-tertiary)" }}>/</span>
              <strong className="workspace-page-title">{getPageTitle()}</strong>
            </div>
          </div>

          <div className="app-navbar-right">
            {/* Quick Jump Search */}
            <div className="topbar-quick-search" style={{ position: "relative" }}>
              <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                <Search size={14} style={{ position: "absolute", left: "11px", color: "var(--text-tertiary)", pointerEvents: "none" }} />
                <input
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && matchingNav[0]) {
                      navigate(matchingNav[0].to);
                      setQuickQuery("");
                    }
                  }}
                  placeholder="Jump to page..."
                  className="saas-input"
                  style={{ height: "36px", width: "180px", paddingLeft: "32px", fontSize: "12.5px", borderRadius: "10px" }}
                />
              </div>

              {searchFocused && matchingNav.length > 0 && (
                <div className="app-navbar-dropdown" style={{ width: "220px", padding: "6px" }}>
                  {matchingNav.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.to}
                        type="button"
                        onMouseDown={() => navigate(item.to)}
                        style={{
                          width: "100%",
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          padding: "8px 10px",
                          borderRadius: "8px",
                          border: 0,
                          background: "transparent",
                          color: "var(--text-heading)",
                          fontSize: "12.5px",
                          fontWeight: 500,
                          textAlign: "left",
                        }}
                      >
                        <Icon size={14} color="#9BF272" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <ThemeToggleButton className="theme-toggle--topbar" />

            {/* Notifications Dropdown */}
            <div ref={notifRef} style={{ position: "relative" }}>
              <button
                type="button"
                className="btn-icon"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                aria-expanded={notifOpen}
                style={{ position: "relative" }}
              >
                <Bell size={16} />
                {unreadCount > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      top: "6px",
                      right: "6px",
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      background: "#9BF272",
                      boxShadow: "0 0 8px rgba(155, 242, 114, 0.85)",
                    }}
                  />
                )}
              </button>

              {notifOpen && (
                <div className="app-navbar-dropdown" style={{ width: "min(310px, calc(100vw - 28px))", padding: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px", paddingBottom: "8px", borderBottom: "1px solid var(--border-subtle)" }}>
                    <strong style={{ fontSize: "13px", color: "var(--text-heading)" }}>Notifications</strong>
                    <span className="badge badge-lime" style={{ fontSize: "10.5px", padding: "2px 8px" }}>
                      {unreadCount} unread
                    </span>
                  </div>

                  {notifications.length > 0 ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px", maxHeight: "220px", overflowY: "auto" }}>
                      {notifications.slice(0, 4).map((n) => (
                        <div
                          key={n._id}
                          style={{
                            padding: "8px 10px",
                            borderRadius: "9px",
                            background: !n.isRead ? "var(--accent-lime-subtle)" : "var(--bg-surface-subtle)",
                            fontSize: "12px",
                            color: "var(--text-heading)",
                            lineHeight: 1.4,
                          }}
                        >
                          {n.message}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ padding: "16px 8px", textAlign: "center", fontSize: "12px", color: "var(--text-secondary)" }}>
                      No notifications yet.
                    </div>
                  )}

                  <NavLink
                    to="/notifications"
                    onClick={() => setNotifOpen(false)}
                    className="btn btn-secondary btn-sm"
                    style={{ width: "100%", marginTop: "10px" }}
                  >
                    Open Notification Center
                  </NavLink>
                </div>
              )}
            </div>

            {/* Quick Create Button */}
            <NavLink
              to="/habits/new"
              className="btn btn-primary btn-sm app-navbar-create-btn"
              title="Create Habit"
            >
              <Plus size={14} />
              <span className="app-navbar-create-label">Create</span>
            </NavLink>

            {/* User Profile Avatar & Dropdown */}
            <div ref={profileRef} style={{ position: "relative" }}>
              <button
                type="button"
                className="app-avatar-btn"
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                aria-label="Account menu"
                aria-expanded={profileOpen}
              >
                <span className="app-avatar-circle">
                  {avatarSrc ? <img src={avatarSrc} alt="" /> : avatarInitial}
                </span>
                <span className="app-avatar-name" style={{ fontSize: "12.5px", fontWeight: 600, maxWidth: "100px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {user?.fullName?.split(" ")[0] || "Account"}
                </span>
                <ChevronDown size={13} className="app-avatar-name" style={{ color: "var(--text-tertiary)" }} />
              </button>

              {profileOpen && (
                <div className="app-navbar-dropdown" style={{ width: "220px", padding: "8px" }}>
                  <div style={{ padding: "8px 10px 10px", borderBottom: "1px solid var(--border-subtle)", marginBottom: "6px" }}>
                    <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--text-heading)" }}>
                      {user?.fullName || "Member"}
                    </div>
                    <div style={{ fontSize: "11.5px", color: "var(--text-tertiary)" }}>
                      @{user?.username || "profile"}
                    </div>
                  </div>

                  <NavLink
                    to="/profile"
                    onClick={() => setProfileOpen(false)}
                    className="app-sidebar-link"
                    style={{ padding: "8px 10px", fontSize: "13px" }}
                  >
                    <User size={14} />
                    <span>Profile & Card</span>
                  </NavLink>

                  <NavLink
                    to="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="app-sidebar-link"
                    style={{ padding: "8px 10px", fontSize: "13px" }}
                  >
                    <Settings size={14} />
                    <span>Settings</span>
                  </NavLink>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="app-sidebar-logout"
                    style={{ width: "100%", marginTop: "4px", padding: "8px 10px", fontSize: "13px" }}
                  >
                    <LogOut size={14} />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main ref={mainRef} className="app-page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
