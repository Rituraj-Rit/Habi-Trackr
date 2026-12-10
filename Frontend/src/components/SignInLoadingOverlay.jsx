import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function SignInLoadingOverlay() {
  const { pathname } = useLocation();
  const { profileLoading, setSignInTransition, signInTransition } = useAuth();
  const dashboardSyncStarted = useRef(false);

  useEffect(() => {
    if (!signInTransition) {
      dashboardSyncStarted.current = false;
      return;
    }

    if (pathname !== "/dashboard") return;
    if (profileLoading) {
      dashboardSyncStarted.current = true;
    } else if (dashboardSyncStarted.current) {
      setSignInTransition(false);
    }
  }, [pathname, profileLoading, setSignInTransition, signInTransition]);

  return (
    <div
      className={`sign-in-loader${signInTransition ? " is-active" : ""}`}
      role={signInTransition ? "status" : undefined}
      aria-live={signInTransition ? "polite" : undefined}
      aria-hidden={!signInTransition}
    >
      <div className="sign-in-loader__content">
        <div className="sign-in-loader__brand" aria-label="HabiTrackr">
          <span className="sign-in-loader__brand-mark">H</span>
          <span>HabiTrackr</span>
        </div>

        <div className="sign-in-loader__visual" aria-hidden="true">
          <span className="sign-in-loader__ring sign-in-loader__ring--outer" />
          <span className="sign-in-loader__ring sign-in-loader__ring--inner" />
          <span className="sign-in-loader__orbit-dot" />
          <span className="sign-in-loader__core">H</span>
        </div>

        <p className="sign-in-loader__title">Signing you in...</p>
        <p className="sign-in-loader__subtitle">Preparing your dashboard</p>
        <span className="sign-in-loader__progress" aria-hidden="true">
          <span />
        </span>
      </div>
    </div>
  );
}