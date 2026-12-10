import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute() {
  const { user, loading, profileError, refreshUser } = useAuth();
  if (loading) return <div className="loading-page">Loading HabiTrackr...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (profileError) {
    return (
      <div className="loading-page">
        <div>
          <p>{profileError}</p>
          <button className="button secondary" onClick={() => refreshUser().catch(() => {})}>Retry account sync</button>
        </div>
      </div>
    );
  }
  return <Outlet />;
}
