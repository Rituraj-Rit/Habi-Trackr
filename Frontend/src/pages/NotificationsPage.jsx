import { useEffect, useState } from "react";
import { CheckCheck, Bell, Sparkles, Shield, Flame, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { SkeletonRow } from "../components/common/SkeletonLoader";
import BellToggle from "../components/react-bits/BellToggle";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [filter, setFilter] = useState("all");

  const loadNotifications = async () => {
    try {
      const { data } = await api.get("/notifications");
      setNotifications(data);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const visibleNotifications = filter === "unread" ? notifications.filter((n) => !n.isRead) : notifications;

  const markAllRead = async () => {
    try {
      await api.put("/notifications/read-all");
      loadNotifications();
      toast.success("All notifications marked as read");
    } catch {
      toast.error("Could not update notifications");
    }
  };

  const markSingleRead = async (item) => {
    if (item.isRead) return;
    try {
      await api.put(`/notifications/${item._id}/read`);
      loadNotifications();
    } catch {
      // silent
    }
  };

  const handleToggle = (isActive) => {
    setNotificationsEnabled(isActive);
    if (isActive) {
      toast.success("Push & Web notifications activated");
    } else {
      toast("Notifications muted");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", maxWidth: "860px", margin: "0 auto" }}>
      {/* Title & Actions */}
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
            Notification Stream
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px", margin: "4px 0 0" }}>
            Real-time partner cheers, streak milestone alerts, and protocol reminders.
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <div className="saas-segmented">
            {["all", "unread"].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`saas-segmented-btn${filter === tab ? " is-active" : ""}`}
                style={{ textTransform: "capitalize" }}
              >
                {tab === "unread" ? `Unread (${unreadCount})` : "All"}
              </button>
            ))}
          </div>

          <BellToggle
            offLabel="Notify me"
            onLabel="You'll be notified"
            color="var(--text-heading)"
            background="var(--bg-surface)"
            onColor="#193940"
            onBackground="var(--gradient-primary)"
            size="md"
            ringAmplitude={17}
            ringPasses={5}
            count={unreadCount}
            badge={true}
            waves={true}
            clapper={false}
            active={notificationsEnabled}
            onToggle={handleToggle}
          />

          <button
            type="button"
            onClick={markAllRead}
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
              cursor: "pointer",
              transition: "background 0.2s ease",
            }}
          >
            <CheckCheck size={14} color="var(--accent-primary)" />
            <span>Mark all read</span>
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <section
        style={{
          background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
          border: "1px solid var(--border-default)",
          borderRadius: "24px",
          padding: "16px",
          boxShadow: "var(--shadow-card)",
        }}
      >
        {loading ? (
          <div style={{ padding: "16px" }}>
            <SkeletonRow />
            <SkeletonRow />
            <SkeletonRow />
          </div>
        ) : visibleNotifications.length ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {visibleNotifications.map((item) => (
              <div
                key={item._id}
                onClick={() => markSingleRead(item)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  padding: "14px 18px",
                  borderRadius: "16px",
                  background: item.isRead ? "transparent" : "rgba(155, 242, 114, 0.04)",
                  border: item.isRead
                    ? "1px solid rgba(255, 255, 255, 0.04)"
                    : "1px solid rgba(155, 242, 114, 0.25)",
                  cursor: item.isRead ? "default" : "pointer",
                  transition: "all 0.15s ease",
                }}
              >
                <div
                  style={{
                    width: "9px",
                    height: "9px",
                    borderRadius: "50%",
                    background: item.isRead ? "rgba(255, 255, 255, 0.15)" : "var(--accent-primary)",
                    boxShadow: item.isRead ? "none" : "0 0 10px rgba(155, 242, 114, 0.6)",
                    flexShrink: 0,
                  }}
                />

                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: "14px",
                      fontWeight: item.isRead ? 400 : 600,
                      color: item.isRead ? "var(--text-secondary)" : "var(--text-heading)",
                    }}
                  >
                    {item.message}
                  </div>
                  <div style={{ fontSize: "11.5px", color: "var(--text-secondary)", marginTop: "3px" }}>
                    {new Date(item.createdAt).toLocaleString(undefined, {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "60px 24px" }}>
            <div
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "16px",
                background: "rgba(122, 191, 90, 0.15)",
                color: "var(--accent-primary)",
                display: "grid",
                placeItems: "center",
                margin: "0 auto 16px",
                boxShadow: "0 0 25px rgba(155, 242, 114, 0.25)",
              }}
            >
              <Bell size={24} />
            </div>
            <h3 style={{ fontSize: "18px", fontWeight: 700, color: "var(--text-heading)", margin: "0 0 6px" }}>
              All caught up
            </h3>
            <p style={{ fontSize: "14px", color: "var(--text-secondary)", margin: 0 }}>
              No pending notifications. Your streak momentum is clear and steady.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
