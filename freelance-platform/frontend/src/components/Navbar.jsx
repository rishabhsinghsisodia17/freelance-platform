import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_LINKS = [
  { to: "/dashboard",   label: "Swipe Feed" },
  { to: "/leads",       label: "Lead Board" },
  { to: "/saved-leads", label: "Saved" },
  { to: "/profile",     label: "Profile" },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();

  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <nav style={{
      position: "sticky", top: 0, zIndex: 100,
      background: "var(--nav-bg)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      borderBottom: "1px solid var(--border)",
      padding: "0 28px", height: 60,
      display: "flex", alignItems: "center", gap: 8,
      transition: "background 0.25s, border-color 0.25s",
    }}>

      {/* Brand */}
      <Link to="/" style={{
        fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 20,
        background: "linear-gradient(135deg, var(--accent) 0%, var(--accent2) 100%)",
        WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
        textDecoration: "none", marginRight: 24, flexShrink: 0,
      }}>
        LeadHunt
      </Link>

      {/* Nav links */}
      {user && NAV_LINKS.map(({ to, label }) => {
        const active = location.pathname === to;
        return (
          <Link key={to} to={to} style={{
            fontSize: 13, fontWeight: 500, textDecoration: "none", padding: "6px 12px",
            borderRadius: 8, transition: "all 0.15s",
            color:      active ? "var(--text-heading)" : "var(--text)",
            background: active ? "rgba(124,108,252,0.12)" : "transparent",
          }}
            onMouseEnter={e => { if (!active) e.currentTarget.style.color = "var(--text-heading)"; }}
            onMouseLeave={e => { if (!active) e.currentTarget.style.color = "var(--text)"; }}
          >
            {label}
          </Link>
        );
      })}

      {/* Right */}
      <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12 }}>
        {user ? (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {user.picture && (
                <img src={user.picture} alt={user.name} style={{
                  width: 30, height: 30, borderRadius: "50%",
                  border: "2px solid rgba(124,108,252,0.4)",
                }} />
              )}
              <span style={{ fontSize: 13, color: "var(--text)" }}>
                {user.name?.split(" ")[0]}
              </span>
            </div>
            <button onClick={handleLogout} style={{
              background: "transparent",
              border: "1px solid var(--border)",
              borderRadius: 8, padding: "5px 12px", fontSize: 12,
              color: "var(--text)", cursor: "pointer", transition: "all 0.15s",
              fontFamily: "DM Sans, sans-serif",
            }}
              onMouseEnter={e => {
                e.currentTarget.style.color = "var(--red)";
                e.currentTarget.style.borderColor = "var(--red-border)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.color = "var(--text)";
                e.currentTarget.style.borderColor = "var(--border)";
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <Link to="/login" className="btn-primary" style={{ padding: "8px 18px", fontSize: 13 }}>
            Sign in
          </Link>
        )}
      </div>
    </nav>
  );
}
