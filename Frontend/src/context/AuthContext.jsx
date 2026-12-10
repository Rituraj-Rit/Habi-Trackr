import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth as useClerkAuth, useClerk, useUser } from "@clerk/react";
import api, { setAuthTokenGetter } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { isLoaded: authLoaded, isSignedIn, getToken } = useClerkAuth();
  const { user: clerkUser, isLoaded: userLoaded } = useUser();
  const { signOut } = useClerk();
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [signInTransition, setSignInTransition] = useState(false);

  const refreshUser = useCallback(async () => {
    setProfileError("");
    try {
      const { data } = await api.get("/users/profile");
      setProfile(data);
      return data;
    } catch (error) {
      setProfileError(error.response?.data?.message || "Could not sync your account with HabiTrackr.");
      throw error;
    }
  }, []);

  useEffect(() => {
    setAuthTokenGetter(getToken);
  }, [getToken]);

  useEffect(() => {
    if (!authLoaded || !userLoaded) return undefined;
    let active = true;

    if (!isSignedIn) {
      setProfile(null);
      setProfileError("");
      setProfileLoading(false);
      return () => { active = false; };
    }

    setProfileLoading(true);
    api.get("/users/profile")
      .then(({ data }) => {
        if (active) {
          setProfile(data);
          setProfileError("");
        }
      })
      .catch((error) => {
        if (active) {
          setProfile(null);
          setProfileError(error.response?.data?.message || "Could not sync your account with HabiTrackr.");
        }
      })
      .finally(() => {
        if (active) setProfileLoading(false);
      });

    return () => { active = false; };
  }, [authLoaded, userLoaded, isSignedIn, clerkUser?.id]);

  const user = useMemo(() => {
    if (!clerkUser) return null;
    return {
      ...profile,
      id: clerkUser.id,
      fullName: profile?.fullName || clerkUser.unsafeMetadata?.fullName || clerkUser.fullName || "HabiTrackr member",
      username: profile?.username || clerkUser.username || "",
      email: clerkUser.primaryEmailAddress?.emailAddress || "",
      avatar: profile?.profilePicture || profile?.avatar || "",
      clerkUser,
    };
  }, [clerkUser, profile]);

  const logout = useCallback(async () => {
    await signOut({ redirectUrl: "/" });
  }, [signOut]);

  const loading = !authLoaded || !userLoaded || (Boolean(isSignedIn) && profileLoading);

  return (
    <AuthContext.Provider value={{ user, loading, profileLoading, profileError, refreshUser, logout, signInTransition, setSignInTransition }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
