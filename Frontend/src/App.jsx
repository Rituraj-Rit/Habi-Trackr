import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import ProtectedRoute from "./components/ProtectedRoute";
import SignInLoadingOverlay from "./components/SignInLoadingOverlay";
import PwaStatus from "./components/PwaStatus";
import AppLayout from "./layouts/AppLayout";
import LatticeLoader from "./components/react-bits/LatticeLoader";

const LandingPage = lazy(() => import("./pages/LandingPage"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const HabitsPage = lazy(() => import("./pages/HabitsPage"));
const ExploreHabitsPage = lazy(() => import("./pages/ExploreHabitsPage"));
const HabitDetailsPage = lazy(() => import("./pages/HabitsPage").then((module) => ({ default: module.HabitDetailsPage })));
const HabitFormPage = lazy(() => import("./pages/HabitsPage").then((module) => ({ default: module.HabitFormPage })));
const CalendarPage = lazy(() => import("./pages/CalendarPage"));
const AnalyticsPage = lazy(() => import("./pages/AnalyticsPage"));
const PartnersPage = lazy(() => import("./pages/SocialPages").then((module) => ({ default: module.PartnersPage })));
const FriendsPage = lazy(() => import("./pages/SocialPages").then((module) => ({ default: module.FriendsPage })));
const LeaderboardPage = lazy(() => import("./pages/SocialPages").then((module) => ({ default: module.LeaderboardPage })));
const NotificationsPage = lazy(() => import("./pages/NotificationsPage"));
const ProfilePage = lazy(() => import("./pages/ProfileSettingsPage").then((module) => ({ default: module.ProfilePage })));
const SettingsPage = lazy(() => import("./pages/ProfileSettingsPage").then((module) => ({ default: module.SettingsPage })));

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense
            fallback={
              <div
                style={{
                  minHeight: "100vh",
                  display: "grid",
                  placeItems: "center",
                  background: "var(--bg-canvas)",
                }}
              >
                <LatticeLoader
                  status="working"
                  label="Building your experience"
                  pattern="orbit"
                  grid={3}
                  shape="round"
                  color="#9BF272"
                  glow={false}
                  showTimer
                />
              </div>
            }
          >
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<AuthPage key="login" mode="login" />} />
            <Route path="/register" element={<AuthPage key="register" mode="register" />} />
            <Route path="/forgot-password" element={<AuthPage key="forgot" mode="forgot" />} />
            <Route path="/reset-password" element={<AuthPage key="reset" mode="reset" />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/habits" element={<HabitsPage />} />
                <Route path="/explore" element={<ExploreHabitsPage />} />
                <Route path="/habits/new" element={<HabitFormPage />} />
                <Route path="/habits/:id" element={<HabitDetailsPage />} />
                <Route path="/habits/:id/edit" element={<HabitFormPage />} />
                <Route path="/calendar" element={<CalendarPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/partners" element={<PartnersPage />} />
                <Route path="/friends" element={<FriendsPage />} />
                <Route path="/leaderboard" element={<LeaderboardPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          </Suspense>
          <SignInLoadingOverlay />
          <PwaStatus />
          <Toaster position="top-right" />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
