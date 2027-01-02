import Navbar from "./components/Navbar";

import HomePage from "./pages/HomePage";
import SignUpPage from "./pages/SignUpPage";
import LoginPage from "./pages/LoginPage";
import SettingsPage from "./pages/SettingsPage";
import ProfilePage from "./pages/ProfilePage";
import UserProfilePage from "./pages/UserProfilePage";
import GenderOnboardingPage from "./pages/GenderOnboardingPage";

import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "./store/useAuthStore";
import { useThemeStore } from "./store/useThemeStore";
import { useEffect } from "react";

import { Loader } from "lucide-react";
import { Toaster } from "react-hot-toast";
import CallModal from "./components/CallModal";
import LandingPage from "./pages/LandingPage";

const App = () => {
  const { authUser, checkAuth, isCheckingAuth } = useAuthStore();
  const { theme } = useThemeStore();
  const location = useLocation();
  const isEntryRoute = ["/", "/login", "/signup"].includes(location.pathname);
  const isPublicEntry = isEntryRoute && !authUser;

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isCheckingAuth && !authUser && !isEntryRoute)
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader className="size-10 animate-spin" />
      </div>
    );

  return (
    <div data-theme={theme}>
      {!isPublicEntry && <Navbar />}

      <Routes>
        <Route
          path="/"
          element={
            !authUser ? (
              <LandingPage />
            ) : authUser.gender ? (
              <HomePage />
            ) : (
              <GenderOnboardingPage />
            )
          }
        />
        <Route path="/signup" element={!authUser ? <SignUpPage /> : <Navigate to="/" />} />
        <Route path="/login" element={!authUser ? <LoginPage /> : <Navigate to="/" />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/profile" element={authUser ? <ProfilePage /> : <Navigate to="/login" />} />
        <Route
          path="/users/:userId"
          element={authUser ? <UserProfilePage /> : <Navigate to="/login" />}
        />
      </Routes>

      <CallModal />
      <Toaster />
    </div>
  );
};
export default App;
