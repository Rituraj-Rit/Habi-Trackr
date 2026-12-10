import { useEffect, useState } from "react";
import {
  Search,
  UserPlus,
  Trophy,
  Flame,
  Send,
  Check,
  X,
  Users,
  Sparkles,
  Shield,
  Award,
  Crown,
  CheckCircle2,
} from "lucide-react";
import toast from "react-hot-toast";
import confetti from "canvas-confetti";
import api from "../services/api";
import { SkeletonCard } from "../components/common/SkeletonLoader";

export function PartnersPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [data, setData] = useState({ partners: [], incoming: [], outgoing: [] });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const { data: resData } = await api.get("/partners");
      setData(resData);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load partners");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const search = async (event) => {
    event.preventDefault();
    if (!query.trim()) return;
    try {
      const { data: searchResults } = await api.get("/partners/search", {
        params: { username: query.trim() },
      });
      setResults(searchResults);
      if (searchResults.length === 0) {
        toast("No member found with that username", { icon: "🔍" });
      }
    } catch {
      setResults([]);
    }
  };

  const request = async (id) => {
    try {
      await api.post(`/partners/request/${id}`);
      toast.success("Accountability partnership invite dispatched! ✨");
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not send request");
    }
  };

  const respond = async (id, status) => {
    try {
      await api.put(`/partners/request/${id}`, { status });
      if (status === "accepted") {
        confetti({ particleCount: 45, spread: 65, colors: ["#9BF272", "#7ABF5A"] });
        toast.success("Partnership confirmed! 🔥");
      } else {
        toast("Request dismissed");
      }
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not respond");
    }
  };

  const encourage = async (partner) => {
    try {
      await api.post(`/partners/${partner._id}/encourage`, {
        messageType: "You're Doing Amazing!",
      });
      confetti({ particleCount: 35, spread: 55, colors: ["#9BF272", "#7ABF5A"] });
      toast.success(`Encouragement dispatched to ${partner.fullName}! 🔥`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not send encouragement");
    }
  };

  if (loading) {
    return (
      <div className="partners-loading-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Title & Description */}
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
          Accountability Alliances
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "14px", margin: "4px 0 0" }}>
          Pair with verified members to inspect daily routines and eliminate procrastination.
        </p>
      </div>

      {/* Member Search Bar */}
      <form
        onSubmit={search}
        style={{
          background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
          border: "1px solid var(--border-default)",
          borderRadius: "18px",
          padding: "16px 20px",
          display: "flex",
          gap: "12px",
          maxWidth: "560px",
        }}
      >
        <div style={{ position: "relative", flex: 1, display: "flex", alignItems: "center" }}>
          <Search
            size={16}
            style={{ position: "absolute", left: "14px", color: "var(--text-secondary)", pointerEvents: "none" }}
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search member by username..."
            style={{
              width: "100%",
              height: "42px",
              background: "var(--bg-input)",
              border: "1px solid var(--border-default)",
              borderRadius: "10px",
              padding: "0 14px 0 42px",
              color: "var(--text-heading)",
              fontSize: "14px",
              outline: "none",
            }}
          />
        </div>

        <button
          type="submit"
          style={{
            padding: "0 18px",
            borderRadius: "10px",
            background: "var(--gradient-primary)",
            border: 0,
            color: "#193940",
            fontWeight: 700,
            fontSize: "13px",
            cursor: "pointer",
            flexShrink: 0,
            boxShadow: "0 0 15px rgba(155, 242, 114, 0.35)",
          }}
        >
          Find Ally
        </button>
      </form>

      {/* Search Results */}
      {results.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <div style={{ fontSize: "12px", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 700 }}>
            Matching Members
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 280px), 1fr))", gap: "14px" }}>
            {results.map((person) => (
              <div
                key={person._id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "14px 18px",
                  borderRadius: "16px",
                  background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
                  border: "1px solid var(--border-default)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "50%",
                      background: "var(--gradient-primary)",
                      display: "grid",
                      placeItems: "center",
                      color: "#193940",
                      fontWeight: 700,
                      fontSize: "15px",
                    }}
                  >
                    {person.avatar ? (
                      <img src={person.avatar} alt="" style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
                    ) : (
                      person.fullName?.charAt(0) || "U"
                    )}
                  </div>

                  <div>
                    <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-heading)" }}>{person.fullName}</div>
                    <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>@{person.username}</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => request(person._id)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "6px 12px",
                    borderRadius: "8px",
                    background: "rgba(122, 191, 90, 0.15)",
                    border: "1px solid rgba(155, 242, 114, 0.35)",
                    color: "var(--accent-primary)",
                    fontSize: "12px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  <UserPlus size={13} />
                  <span>Invite</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Partners Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
          gap: "24px",
        }}
      >
        {/* ACTIVE ALLIES */}
        <section
          style={{
            background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
            border: "1px solid var(--border-default)",
            borderRadius: "24px",
            padding: "26px",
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
              <Users size={16} color="var(--accent-primary)" />
              <h2 style={{ fontSize: "17px", fontWeight: 700, color: "var(--text-heading)", margin: 0 }}>
                Active Allies
              </h2>
            </div>

            <span
              style={{
                padding: "3px 8px",
                borderRadius: "100px",
                background: "rgba(122, 191, 90, 0.15)",
                color: "var(--accent-primary)",
                fontSize: "11px",
                fontWeight: 700,
              }}
            >
              {data.partners.length} allies
            </span>
          </div>

          {data.partners.length ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {data.partners.map((partner) => (
                <div
                  key={partner._id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "14px 16px",
                    borderRadius: "16px",
                    background: "var(--bg-surface)",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div
                      style={{
                        width: "38px",
                        height: "38px",
                        borderRadius: "50%",
                        background: "var(--gradient-primary)",
                        display: "grid",
                        placeItems: "center",
                        color: "#193940",
                        fontWeight: 700,
                        fontSize: "15px",
                        flexShrink: 0,
                      }}
                    >
                    {(partner.profilePicture || partner.avatar) ? (
                      <img src={partner.profilePicture || partner.avatar} alt="" style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
                    ) : (
                      partner.fullName?.charAt(0) || "U"
                    )}
                  </div>

                  <div>
                    <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-heading)" }}>
                      {partner.fullName}
                    </div>
                    <div style={{ fontSize: "12px", color: "var(--accent-primary)", marginTop: "2px" }}>
                      {partner.completionRate || 0}% adherence today
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => encourage(partner)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "7px 14px",
                    borderRadius: "10px",
                    background: "var(--accent-lime-subtle)",
                    border: "1px solid var(--accent-lime-border)",
                    color: "var(--accent-primary)",
                    fontSize: "12px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                    <Flame size={13} />
                    <span>Cheer</span>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "40px 16px", color: "var(--text-secondary)", fontSize: "13.5px" }}>
              No active accountability allies yet. Search members above to initiate a streak partnership.
            </div>
          )}
        </section>

        {/* INCOMING INVITES */}
        <section
          style={{
            background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
            border: "1px solid var(--border-default)",
            borderRadius: "24px",
            padding: "26px",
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
              <Shield size={16} color="#7ABF5A" />
              <h2 style={{ fontSize: "17px", fontWeight: 700, color: "var(--text-heading)", margin: 0 }}>
                Pending Invitations
              </h2>
            </div>

            <span
              style={{
                padding: "3px 8px",
                borderRadius: "100px",
                background: "var(--bg-surface)",
                color: "var(--text-secondary)",
                fontSize: "11px",
                fontWeight: 600,
              }}
            >
              {data.incoming.length} pending
            </span>
          </div>

          {data.incoming.length ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {data.incoming.map((req) => (
                <div
                  key={req._id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "14px 16px",
                    borderRadius: "16px",
                    background: "var(--bg-surface)",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div
                      style={{
                        width: "38px",
                        height: "38px",
                        borderRadius: "50%",
                        background: "var(--bg-surface-elevated)",
                        display: "grid",
                        placeItems: "center",
                        color: "var(--text-heading)",
                        fontWeight: 700,
                        fontSize: "15px",
                        flexShrink: 0,
                      }}
                    >
                      {req.sender?.fullName?.charAt(0) || "U"}
                    </div>

                    <div>
                      <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-heading)" }}>
                        {req.sender?.fullName}
                      </div>
                      <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                        @{req.sender?.username}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      type="button"
                      onClick={() => respond(req._id, "accepted")}
                      style={{
                        padding: "6px 12px",
                        borderRadius: "8px",
                        background: "var(--accent-primary)",
                        border: 0,
                        color: "#193940",
                        fontSize: "12px",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => respond(req._id, "rejected")}
                      style={{
                        padding: "6px 10px",
                        borderRadius: "8px",
                        background: "var(--bg-surface)",
                        border: 0,
                        color: "var(--text-secondary)",
                        cursor: "pointer",
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "40px 16px", color: "var(--text-secondary)", fontSize: "13.5px" }}>
              No pending partner invitations at this time.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export function FriendsPage() {
  return <PartnersPage />;
}

export function LeaderboardPage() {
  const [rows, setRows] = useState([]);
  const [scope, setScope] = useState("global");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/leaderboard/${scope}`, { params: { limit: 10 } })
      .then(({ data }) => setRows((data.data || []).slice(0, 10)))
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [scope]);

  const top3 = rows.slice(0, 3);
  const remainingRows = rows.slice(3);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
      {/* Title & Scope Switcher */}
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
            Global Arena Leaderboard
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px", margin: "4px 0 0" }}>
            Weekly adherence and velocity rankings across the entire HabiTrackr ecosystem.
          </p>
        </div>

        {/* Scope Tabs */}
        <div
          style={{
            display: "flex",
            background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
            border: "1px solid var(--border-default)",
            padding: "4px",
            borderRadius: "12px",
          }}
        >
          <button
            type="button"
            onClick={() => setScope("global")}
            style={{
              padding: "6px 14px",
              borderRadius: "8px",
              border: 0,
              background: scope === "global" ? "var(--gradient-primary)" : "transparent",
              color: scope === "global" ? "#193940" : "var(--text-secondary)",
              fontSize: "12.5px",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
          >
            Global Arena
          </button>
          <button
            type="button"
            onClick={() => setScope("friends")}
            style={{
              padding: "6px 14px",
              borderRadius: "8px",
              border: 0,
              background: scope === "friends" ? "var(--gradient-primary)" : "transparent",
              color: scope === "friends" ? "#193940" : "var(--text-secondary)",
              fontSize: "12.5px",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
          >
            Alliances Circle
          </button>
        </div>
      </div>

      {/* 3D PODIUM FOR TOP 3 */}
      {top3.length > 0 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
            gap: "20px",
            alignItems: "flex-end",
          }}
        >
          {/* RANK 2: SILVER */}
          {top3[1] && (
            <div
              style={{
                background: "var(--bg-surface)",
                border: "1px solid rgba(200, 200, 200, 0.2)",
                borderRadius: "22px",
                padding: "24px",
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                position: "relative",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: "14px",
                  right: "14px",
                  fontSize: "12px",
                  fontWeight: 800,
                  color: "#BAC8D9",
                }}
              >
                #2
              </div>

              <div
                style={{
                  width: "64px",
                  height: "64px",
                  borderRadius: "50%",
                  padding: "3px",
                  background: "linear-gradient(135deg, #BAC8D9, #7ABF5A)",
                  marginBottom: "12px",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: "50%",
                    overflow: "hidden",
                    background: "var(--bg-surface-elevated)",
                    display: "grid",
                    placeItems: "center",
                    fontWeight: 700,
                    color: "var(--text-heading)",
                  }}
                >
                  {(top3[1].user?.profilePicture || top3[1].user?.avatar) ? (
                    <img src={top3[1].user.profilePicture || top3[1].user.avatar} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    top3[1].user?.fullName?.charAt(0) || "2"
                  )}
                </div>
              </div>

              <h3 style={{ fontSize: "16px", fontWeight: 700, color: "var(--text-heading)", margin: 0 }}>
                {top3[1].user?.fullName || "Ally"}
              </h3>
              <p style={{ fontSize: "12px", color: "var(--text-secondary)", margin: "2px 0 14px" }}>
                @{top3[1].user?.username || "member"}
              </p>

              <div style={{ fontSize: "22px", fontWeight: 800, color: "#BAC8D9" }}>
                {top3[1].weeklyScore || 0} <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>pts</span>
              </div>
            </div>
          )}

          {/* RANK 1: GOLD CHAMPION */}
          {top3[0] && (
            <div
              style={{
                background: "var(--gradient-teal-glass)",
                border: "1px solid rgba(155, 242, 114, 0.4)",
                borderRadius: "26px",
                padding: "32px 24px",
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                position: "relative",
                boxShadow: "var(--shadow-lg)",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: "-14px",
                  background: "var(--gradient-primary)",
                  color: "#193940",
                  padding: "4px 12px",
                  borderRadius: "100px",
                  fontSize: "11px",
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                <Crown size={13} />
                <span>CHAMPION #1</span>
              </div>

              <div
                style={{
                  width: "76px",
                  height: "76px",
                  borderRadius: "50%",
                  padding: "3px",
                  background: "var(--gradient-primary)",
                  margin: "8px 0 12px",
                  boxShadow: "0 0 25px rgba(155, 242, 114, 0.4)",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: "50%",
                    overflow: "hidden",
                    background: "var(--bg-surface-elevated)",
                    display: "grid",
                    placeItems: "center",
                    fontWeight: 800,
                    fontSize: "22px",
                    color: "var(--text-heading)",
                  }}
                >
                  {(top3[0].user?.profilePicture || top3[0].user?.avatar) ? (
                    <img src={top3[0].user.profilePicture || top3[0].user.avatar} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    top3[0].user?.fullName?.charAt(0) || "1"
                  )}
                </div>
              </div>

              <h3 style={{ fontSize: "18px", fontWeight: 700, color: "var(--text-heading)", margin: 0 }}>
                {top3[0].user?.fullName || "Grand Champion"}
              </h3>
              <p style={{ fontSize: "12px", color: "var(--text-secondary)", margin: "2px 0 14px" }}>
                @{top3[0].user?.username || "champion"}
              </p>

              <div style={{ fontSize: "28px", fontWeight: 800, color: "var(--accent-primary)" }}>
                {top3[0].weeklyScore || 0} <span style={{ fontSize: "13px", color: "var(--text-secondary)" }}>pts</span>
              </div>
            </div>
          )}

          {/* RANK 3: BRONZE */}
          {top3[2] && (
            <div
              style={{
                background: "var(--bg-surface)",
                border: "1px solid rgba(205, 127, 50, 0.25)",
                borderRadius: "22px",
                padding: "24px",
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                position: "relative",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: "14px",
                  right: "14px",
                  fontSize: "12px",
                  fontWeight: 800,
                  color: "#7ABF5A",
                }}
              >
                #3
              </div>

              <div
                style={{
                  width: "64px",
                  height: "64px",
                  borderRadius: "50%",
                  padding: "3px",
                  background: "linear-gradient(135deg, #7ABF5A, #193940)",
                  marginBottom: "12px",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: "50%",
                    overflow: "hidden",
                    background: "var(--bg-surface-elevated)",
                    display: "grid",
                    placeItems: "center",
                    fontWeight: 700,
                    color: "var(--text-heading)",
                  }}
                >
                  {(top3[2].user?.profilePicture || top3[2].user?.avatar) ? (
                    <img src={top3[2].user.profilePicture || top3[2].user.avatar} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    top3[2].user?.fullName?.charAt(0) || "3"
                  )}
                </div>
              </div>

              <h3 style={{ fontSize: "16px", fontWeight: 700, color: "var(--text-heading)", margin: 0 }}>
                {top3[2].user?.fullName || "Ally"}
              </h3>
              <p style={{ fontSize: "12px", color: "var(--text-secondary)", margin: "2px 0 14px" }}>
                @{top3[2].user?.username || "member"}
              </p>

              <div style={{ fontSize: "22px", fontWeight: 800, color: "#7ABF5A" }}>
                {top3[2].weeklyScore || 0} <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>pts</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* FULL LEADERBOARD TABLE */}
      <section
        style={{
          background: "var(--bg-surface)", backdropFilter: "var(--glass-blur)", WebkitBackdropFilter: "var(--glass-blur)",
          border: "1px solid var(--border-default)",
          borderRadius: "24px",
          padding: "24px",
          boxShadow: "var(--shadow-card)",
        }}
      >
        <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-secondary)", marginBottom: "16px" }}>
          Arena Rosters
        </div>

        {loading ? (
          <SkeletonCard />
        ) : rows.length ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {rows.map((row) => (
              <div
                key={row.user?._id || row.rank}
                style={{
                  display: "grid",
                  gridTemplateColumns: "40px 42px 1fr 140px 120px",
                  alignItems: "center",
                  gap: "14px",
                  padding: "12px 16px",
                  borderRadius: "14px",
                  background: row.rank === 1 ? "var(--accent-lime-subtle)" : row.rank <= 3 ? "var(--bg-surface-elevated)" : "transparent",
                  border: row.rank === 1 ? "1px solid var(--accent-lime-border)" : row.rank <= 3 ? "1px solid var(--border-subtle)" : "1px solid transparent",
                  transition: "background 0.15s ease",
                }}
                className="leaderboard-row"
              >
                <span
                  style={{
                    fontFamily: "var(--font-mono, monospace)",
                    fontWeight: 800,
                    fontSize: "14px",
                    color:
                      row.rank === 1
                        ? "#9BF272"
                        : row.rank === 2
                        ? "#BAC8D9"
                        : row.rank === 3
                        ? "#7ABF5A"
                        : "var(--text-secondary)",
                  }}
                >
                  #{row.rank}
                </span>

                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    background: "var(--bg-surface-elevated)",
                    display: "grid",
                    placeItems: "center",
                    fontWeight: 700,
                    color: "var(--text-heading)",
                  }}
                >
                  {(row.user?.profilePicture || row.user?.avatar) ? (
                    <img src={row.user.profilePicture || row.user.avatar} alt="" style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
                  ) : (
                    row.user?.fullName?.charAt(0) || "U"
                  )}
                </div>

                <div>
                  <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-heading)" }}>
                    {row.user?.fullName || "Member"}
                  </div>
                  <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                    @{row.user?.username || "user"}
                  </div>
                </div>

                <div style={{ fontSize: "13.5px", fontWeight: 700, color: "var(--accent-primary)" }}>
                  {row.weeklyScore} completions
                </div>

                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    color: "#9BF272",
                    fontSize: "12.5px",
                    fontWeight: 700,
                  }}
                >
                  <Flame size={13} />
                  <span>{row.currentStreak}d streak</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "40px", color: "var(--text-secondary)", fontSize: "14px" }}>
            Leaderboard records will update as members complete habits this week.
          </div>
        )}
      </section>
    </div>
  );
}
