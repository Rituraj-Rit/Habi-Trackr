import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  User,
  Settings as SettingsIcon,
  Shield,
  Award,
  Sparkles,
  Lock,
  Globe,
  Bell,
  Trash2,
  CheckCircle2,
} from "lucide-react";
import { useReverification } from "@clerk/react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import ProfilePictureEditor from "../components/ProfilePictureEditor";
import ThemeToggleButton from "../components/common/ThemeToggleButton";
import Lanyard from "../components/react-bits/Lanyard";

export function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    fullName: "",
    username: "",
    bio: "",
    timezone: "UTC",
  });
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState({ currentStreak: 0, totalCompletions: 0, totalHabits: 0 });

  useEffect(() => {
    api
      .get("/dashboard/stats")
      .then(({ data }) => {
        setStats({
          currentStreak: data.currentStreak || 0,
          totalCompletions: data.totalCompletions ?? data.completedToday ?? 0,
          totalHabits: data.totalHabits || 0,
        });
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      setForm({
        fullName: user.fullName || "",
        username: user.username || "",
        bio: user.bio || "",
        timezone: user.timezone || "UTC",
      });
    }
  }, [user]);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (user?.clerkUser?.updateMetadata) {
        await user.clerkUser.updateMetadata({
          unsafeMetadata: {
            fullName: form.fullName.trim(),
            username: form.username.trim().toLowerCase(),
          },
        });
      }
      await api.put("/users/profile", form);
      await refreshUser();
      toast.success("Profile saved successfully! ✨");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.errors?.[0]?.longMessage ||
          "Could not save profile"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: "1160px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "24px" }}>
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
          Account & Protocol Identity
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "14px", margin: "4px 0 0" }}>
          Configure your public persona, profile picture, and live Digital Membership Card.
        </p>
      </div>

      {/* User Statistics Bento Strip */}
      <div className="saas-bento-3">
        <div className="saas-card" style={{ padding: "16px 20px" }}>
          <div style={{ fontSize: "11px", fontWeight: 650, color: "var(--text-tertiary)", textTransform: "uppercase" }}>Active Streak</div>
          <div style={{ fontSize: "24px", fontWeight: 800, color: "var(--accent-primary)", marginTop: "4px" }}>{stats.currentStreak} days</div>
        </div>
        <div className="saas-card" style={{ padding: "16px 20px" }}>
          <div style={{ fontSize: "11px", fontWeight: 650, color: "var(--text-tertiary)", textTransform: "uppercase" }}>Active Protocols</div>
          <div style={{ fontSize: "24px", fontWeight: 800, color: "var(--text-heading)", marginTop: "4px" }}>{stats.totalHabits}</div>
        </div>
        <div className="saas-card" style={{ padding: "16px 20px" }}>
          <div style={{ fontSize: "11px", fontWeight: 650, color: "var(--text-tertiary)", textTransform: "uppercase" }}>Logged Score</div>
          <div style={{ fontSize: "24px", fontWeight: 800, color: "var(--text-heading)", marginTop: "4px" }}>{stats.totalCompletions}</div>
        </div>
      </div>

      <div className="saas-profile-split">
        <form
          onSubmit={save}
          className="saas-card"
          style={{
            padding: "28px",
          }}
        >
        {/* Profile Card Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
            paddingBottom: "24px",
            marginBottom: "24px",
            borderBottom: "1px solid var(--border-subtle)",
            flexWrap: "wrap",
          }}
        >
          <div>
            <h2 style={{ fontSize: "18px", fontWeight: 700, color: "var(--text-heading)", margin: "0 0 4px" }}>
              {user?.fullName || "HabiTrackr Member"}
            </h2>
            <div style={{ fontSize: "13px", color: "var(--text-secondary)" }}>{user?.email}</div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                marginTop: "8px",
                padding: "3px 8px",
                borderRadius: "100px",
                background: "rgba(155, 242, 114, 0.1)",
                border: "1px solid rgba(155, 242, 114, 0.25)",
                color: "var(--accent-primary)",
                fontSize: "11px",
                fontWeight: 600,
              }}
            >
              <ShieldCheck size={12} />
              <span>Clerk Cryptographic Identity Active</span>
            </div>
          </div>
        </div>

        <ProfilePictureEditor user={user} onUpdated={refreshUser} />

        {/* Form Inputs Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "18px", marginBottom: "18px" }}>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--text-heading)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "8px" }}>
              Full Name
            </label>
            <input
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
              maxLength={100}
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

          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--text-heading)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "8px" }}>
              Username
            </label>
            <input
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              required
              minLength={3}
              maxLength={24}
              pattern="[A-Za-z0-9_]+"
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
        </div>

        <div className="form-grid-responsive" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "18px", marginBottom: "18px" }}>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--text-heading)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "8px" }}>
              Timezone
            </label>
            <input
              value={form.timezone}
              onChange={(e) => setForm({ ...form, timezone: e.target.value })}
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

        </div>

        <div style={{ marginBottom: "24px" }}>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--text-heading)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "8px" }}>
            Mission Statement / Bio
          </label>
          <textarea
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="Share your daily discipline philosophy with accountability allies..."
            maxLength={300}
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

        <button
          type="submit"
          disabled={saving}
          style={{
            padding: "11px 24px",
            borderRadius: "12px",
            background: "var(--gradient-primary)",
            border: 0,
            color: "#193940",
            fontSize: "14px",
            fontWeight: 700,
            cursor: saving ? "not-allowed" : "pointer",
            boxShadow: "0 0 20px rgba(155, 242, 114, 0.35)",
          }}
        >
          {saving ? "Synchronizing..." : "Save Profile Identity"}
        </button>
      </form>

      {/* Digital Membership Card */}
      <section
        className="glass-card"
        style={{
          padding: "32px 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "12px",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <span className="badge-lime" style={{ padding: "4px 10px", borderRadius: "999px", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Digital Membership Card
          </span>
          <h2 style={{ fontSize: "20px", fontWeight: 700, color: "var(--text-heading)", margin: "10px 0 4px" }}>
            Your Live HabiTrackr Credential
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "13.5px", margin: 0 }}>
            Synced dynamically with your profile picture, name, active streak, and protocol completions.
          </p>
        </div>

        <Lanyard
          user={user}
          streak={stats.currentStreak}
          score={stats.totalCompletions}
          level={`${stats.totalHabits} Active Protocols`}
          badge="Verified Member"
        />
      </section>
      </div>
    </div>
  );
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  visible,
  onToggle,
  autoComplete,
  minLength,
}) {
  return (
    <div style={{ marginBottom: "16px" }}>
      <label htmlFor={id} style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--text-heading)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "8px" }}>
        {label}
      </label>
      <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          minLength={minLength}
          required
          style={{
            width: "100%",
            height: "44px",
            background: "var(--bg-input)",
            border: "1px solid var(--border-default)",
            borderRadius: "12px",
            padding: "0 42px 0 14px",
            color: "var(--text-heading)",
            fontSize: "14px",
            outline: "none",
          }}
        />
        <button
          type="button"
          aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
          onClick={onToggle}
          style={{ position: "absolute", right: "12px", border: 0, background: "none", color: "var(--text-secondary)", cursor: "pointer" }}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );
}

const passwordErrorMessage = (error) => {
  const clerkError = error?.errors?.[0];
  const messages = {
    form_password_incorrect: "The current password is incorrect.",
    form_password_pwned: "Choose a password that has not appeared in a known data breach.",
    form_password_length_too_short: "The new password does not meet the minimum length requirement.",
    form_password_not_strong_enough: "Choose a stronger password meeting Clerk requirements.",
    too_many_requests: "Too many attempts. Please wait a moment and try again.",
    reverification_cancelled: "Password change cancelled.",
  };
  if (clerkError?.code && messages[clerkError.code]) return messages[clerkError.code];
  if (/network error|failed to fetch|fetch failed/i.test(error?.message || "")) {
    return "Could not connect to authentication server. Check your connection.";
  }
  return clerkError?.longMessage || clerkError?.message || error?.message || "Could not update password.";
};

export function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const [privacy, setPrivacy] = useState({
    showHabits: true,
    showStreaks: true,
    allowPartnerRequests: true,
  });
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [visiblePasswords, setVisiblePasswords] = useState({
    current: false,
    next: false,
    confirm: false,
  });
  const [passwordBusy, setPasswordBusy] = useState(false);
  const clerkUser = user?.clerkUser;
  const hasPassword = Boolean(clerkUser?.passwordEnabled);

  const updatePassword = useReverification(
    (reverification, currentUser, params) =>
      reverification?.passwordReset ? currentUser.reload() : currentUser.updatePassword(params),
    { passReverificationResult: true }
  );

  useEffect(() => {
    if (user?.privacy) setPrivacy(user.privacy);
  }, [user]);

  const savePrivacy = async () => {
    try {
      await api.put("/users/privacy", privacy);
      await refreshUser();
      toast.success("Privacy preferences updated! ✨");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save settings");
    }
  };

  const togglePasswordVisibility = (field) => {
    setVisiblePasswords((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const changePassword = async (event) => {
    event.preventDefault();
    if (passwords.next !== passwords.confirm) {
      toast.error("New passwords do not match");
      return;
    }
    if (hasPassword && passwords.current === passwords.next) {
      toast.error("New password must be different from current password");
      return;
    }

    setPasswordBusy(true);
    try {
      const params = hasPassword
        ? { currentPassword: passwords.current, newPassword: passwords.next }
        : { newPassword: passwords.next };
      await updatePassword(clerkUser, params);
      setPasswords({ current: "", next: "", confirm: "" });
      toast.success("Password updated securely! 🔒");
    } catch (error) {
      toast.error(passwordErrorMessage(error));
    } finally {
      setPasswordBusy(false);
    }
  };

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "28px" }}>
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
          Security & Privacy Settings
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "14px", margin: "4px 0 0" }}>
          Manage your encryption keys, alliance visibility, and notification preferences.
        </p>
      </div>

      {/* Theme & Appearance Card */}
      <section
        className="glass-card"
        style={{
          padding: "28px 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div>
          <h2 style={{ fontSize: "17px", fontWeight: 700, color: "var(--text-heading)", margin: "0 0 4px" }}>
            Appearance & Theme
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "13px", margin: 0 }}>
            Switch between Deep Teal Dark Mode and Silver Blue Light Mode. Saved automatically.
          </p>
        </div>
        <ThemeToggleButton showLabel />
      </section>

      {/* Privacy Settings Card */}
      <section
        style={{
          background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
          border: "1px solid var(--border-default)",
          borderRadius: "24px",
          padding: "32px",
          boxShadow: "var(--shadow-card)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "20px" }}>
          <Shield size={18} color="var(--accent-primary)" />
          <h2 style={{ fontSize: "17px", fontWeight: 700, color: "var(--text-heading)", margin: 0 }}>
            Alliance Visibility
          </h2>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {[
            { key: "showHabits", title: "Public Habit Protocols", desc: "Allow accountability allies to view your active protocols." },
            { key: "showStreaks", title: "Global Streak Telemetry", desc: "Display your current velocity on public leaderboards." },
            { key: "allowPartnerRequests", title: "Alliance Invitations", desc: "Accept incoming partner requests from other members." },
          ].map((item) => (
            <div
              key={item.key}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "14px 18px",
                borderRadius: "16px",
                background: "var(--bg-surface)",
                border: "1px solid var(--border-subtle)",
              }}
            >
              <div>
                <div style={{ fontSize: "14.5px", fontWeight: 600, color: "var(--text-heading)" }}>{item.title}</div>
                <div style={{ fontSize: "12.5px", color: "var(--text-secondary)", marginTop: "2px" }}>{item.desc}</div>
              </div>

              <input
                type="checkbox"
                checked={Boolean(privacy[item.key])}
                onChange={(e) => setPrivacy({ ...privacy, [item.key]: e.target.checked })}
                style={{
                  width: "20px",
                  height: "20px",
                  accentColor: "var(--accent-primary)",
                  cursor: "pointer",
                }}
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={savePrivacy}
          style={{
            marginTop: "24px",
            padding: "10px 22px",
            borderRadius: "12px",
            background: "var(--gradient-primary)",
            border: 0,
            color: "#193940",
            fontSize: "13.5px",
            fontWeight: 700,
            cursor: "pointer",
            boxShadow: "0 0 20px rgba(155, 242, 114, 0.35)",
          }}
        >
          Save Privacy Matrix
        </button>
      </section>

      {/* Password & Security Card */}
      <section
        style={{
          background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
          border: "1px solid var(--border-default)",
          borderRadius: "24px",
          padding: "32px",
          boxShadow: "var(--shadow-card)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "20px" }}>
          <KeyRound size={18} color="#7ABF5A" />
          <h2 style={{ fontSize: "17px", fontWeight: 700, color: "var(--text-heading)", margin: 0 }}>
            Authentication Credentials
          </h2>
        </div>

        <form onSubmit={changePassword}>
          {hasPassword && (
            <PasswordField
              id="current-password"
              label="Current Password"
              value={passwords.current}
              onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
              visible={visiblePasswords.current}
              onToggle={() => togglePasswordVisibility("current")}
              autoComplete="current-password"
            />
          )}

          <PasswordField
            id="next-password"
            label="New Security Key"
            value={passwords.next}
            onChange={(e) => setPasswords({ ...passwords, next: e.target.value })}
            visible={visiblePasswords.next}
            onToggle={() => togglePasswordVisibility("next")}
            autoComplete="new-password"
            minLength={8}
          />

          <PasswordField
            id="confirm-password"
            label="Confirm New Security Key"
            value={passwords.confirm}
            onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
            visible={visiblePasswords.confirm}
            onToggle={() => togglePasswordVisibility("confirm")}
            autoComplete="new-password"
            minLength={8}
          />

          <button
            type="submit"
            disabled={passwordBusy}
            style={{
              marginTop: "8px",
              padding: "10px 22px",
              borderRadius: "12px",
              background: "var(--bg-surface-elevated)",
              border: "1px solid var(--border-default)",
              color: "var(--text-heading)",
              fontSize: "13.5px",
              fontWeight: 600,
              cursor: passwordBusy ? "not-allowed" : "pointer",
            }}
          >
            {passwordBusy ? "Encrypting..." : "Update Security Key"}
          </button>
        </form>
      </section>
    </div>
  );
}
