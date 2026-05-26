import { GoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSuccess = async (credentialResponse) => {
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/auth/google`,
        { token: credentialResponse.credential }
      );
      login(response.data.user, response.data.token);
      navigate("/dashboard");
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      padding: 24, position: "relative",
    }}>

      {/* Glow */}
      <div className="glow-orb" style={{
        width: 500, height: 500, top: "50%", left: "50%",
        transform: "translate(-50%, -50%)",
        background: "radial-gradient(circle, rgba(124,108,252,0.12) 0%, transparent 70%)"
      }} />

      <div className="animate-fade-up" style={{
        position: "relative", zIndex: 1,
        width: "100%", maxWidth: 400, textAlign: "center",
      }}>

        {/* Logo */}
        <div style={{ marginBottom: 48 }}>
          <div style={{
            fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 32,
            background: "linear-gradient(135deg, #fff 0%, var(--accent2) 100%)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            marginBottom: 8,
          }}>LeadHunt</div>
          <p style={{ color: "var(--text)", fontSize: 14 }}>
            Your freelance opportunity engine
          </p>
        </div>

        {/* Card */}
        <div className="glass" style={{ borderRadius: 24, padding: "40px 36px" }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Welcome back</h2>
          <p style={{ color: "var(--text)", fontSize: 14, marginBottom: 32 }}>
            Sign in to access your lead dashboard
          </p>

          {/* Google button wrapper */}
          <div style={{
            display: "flex", justifyContent: "center",
            filter: "invert(0)",
          }}>
            <GoogleLogin
              onSuccess={handleSuccess}
              onError={() => console.log("Login Failed")}
              theme="filled_black"
              size="large"
              shape="rectangular"
              text="continue_with"
              width="280"
            />
          </div>

          <p style={{ marginTop: 28, fontSize: 12, color: "rgba(160,160,176,0.5)", lineHeight: 1.6 }}>
            By signing in, you agree to our terms of service.<br />
            We never post or access anything without permission.
          </p>
        </div>

        {/* Features below */}
        <div style={{ display: "flex", justifyContent: "center", gap: 24, marginTop: 32, flexWrap: "wrap" }}>
          {["⚡ Aggregated leads", "🃏 Swipe interface", "↗ Direct apply"].map(f => (
            <span key={f} style={{ fontSize: 12, color: "var(--text)" }}>{f}</span>
          ))}
        </div>

      </div>
    </div>
  );
}
