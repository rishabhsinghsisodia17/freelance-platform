import { Routes, Route } from "react-router-dom";
import { useEffect, useState } from "react";

import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import SavedLeads from "./pages/SavedLeads";
import LeadBoard from "./pages/LeadBoard";
import Login from "./pages/Login";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./routes/ProtectedRoute";

function ThemeToggle({ dark, onToggle }) {
  return (
    <button
      onClick={onToggle}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      style={{
        position: "fixed", bottom: 24, right: 24, zIndex: 999,
        width: 44, height: 44, borderRadius: "50%",
        background: "var(--surface)",
        border: "1px solid var(--border)",
        cursor: "pointer", fontSize: 20,
        display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
        transition: "all 0.2s",
      }}
      onMouseEnter={e => e.currentTarget.style.transform = "scale(1.1)"}
      onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
    >
      {dark ? "☀️" : "🌙"}
    </button>
  );
}

function App() {
  const [dark, setDark] = useState(() => {
    const stored = localStorage.getItem("theme");
    return stored ? stored === "dark" : true; // default dark
  });

  // Apply/remove .dark class on <html> — all CSS vars respond automatically
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const toggleTheme = () => {
    setDark(d => {
      const next = !d;
      localStorage.setItem("theme", next ? "dark" : "light");
      return next;
    });
  };

  return (
    <>
      <Navbar dark={dark} />
      <Routes>
        <Route path="/"            element={<Home />} />
        <Route path="/login"       element={<Login />} />
        <Route path="/dashboard"   element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/leads"       element={<ProtectedRoute><LeadBoard /></ProtectedRoute>} />
        <Route path="/profile"     element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/saved-leads" element={<ProtectedRoute><SavedLeads /></ProtectedRoute>} />
      </Routes>
      <ThemeToggle dark={dark} onToggle={toggleTheme} />
    </>
  );
}

export default App;
