import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

// Import Pages
import Landing from "./pages/Landing"; 
import Scanner from "./pages/Scanner";
import AnalysisResult from "./pages/AnalysisResult"; 
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";

export default function App() {
  const isAuthed = !!localStorage.getItem("leafify_token");

  const Protected = ({ children }) => {
    return isAuthed ? children : <Navigate to="/signin" replace />;
  };

  const RedirectHome = () => {
    return isAuthed ? <Navigate to="/dashboard" replace /> : <Navigate to="/signin" replace />;
  };

  return (
    <Router>
      {/* Main Container:
        Ensures the app takes up the full screen height 
      */}
      <main className="h-screen w-full bg-slate-50">
        <Routes>
          {/* 1. Start at Scanner Directly */}
          <Route path="/" element={<Scanner />} />

          {/* Auth */}
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* 2. Scanner Page (Explicit) */}
          <Route path="/scanner" element={<Scanner />} />

          {/* 3. Result Page */}
          <Route path="/result" element={<AnalysisResult />} />

          {/* 4. Dashboard */}
          <Route path="/dashboard" element={<Dashboard />} />

          {/* Keep existing Landing for direct link, not the default */}
          <Route path="/landing" element={<Landing />} />
        </Routes>
      </main>
    </Router>
  );
}