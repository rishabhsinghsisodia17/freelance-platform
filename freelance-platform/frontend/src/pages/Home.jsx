import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const SOURCES = ["LinkedIn", "Upwork", "Telegram", "Freelancer.com", "WhatsApp", "Facebook"];

const FEATURES = [
  {
    icon: "⚡",
    title: "All leads, one place",
    desc: "Stop hopping between 6 platforms. Every opportunity aggregated into a single, clean feed.",
    color: "#7c6cfc",
  },
  {
    icon: "🃏",
    title: "Swipe to decide",
    desc: "Tinder-style lead browsing. Right to save, left to skip. Make decisions in seconds.",
    color: "#c084fc",
  },
  {
    icon: "↗",
    title: "Apply at the source",
    desc: "No walled garden. Every lead links directly to the original platform so you stay in control.",
    color: "#22c55e",
  },
  {
    icon: "🔖",
    title: "Save & track",
    desc: "Bookmark leads you love. Track what you've applied to and never lose a hot opportunity.",
    color: "#f59e0b",
  },
];

const STATS = [
  { value: "6+", label: "Platforms aggregated" },
  { value: "100s", label: "New leads daily" },
  { value: "0", label: "Spam leads" },
  { value: "Free", label: "To get started" },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div style={{ minHeight: "100vh", overflowX: "hidden" }}>

      {/* ── Hero ─────────────────────────────────── */}
      <section style={{ position: "relative", padding: "100px 24px 80px", textAlign: "center" }}>

        {/* Glow orbs */}
        <div className="glow-orb" style={{
          width: 600, height: 600, top: -200, left: "50%",
          transform: "translateX(-50%)",
          background: "radial-gradient(circle, rgba(124,108,252,0.15) 0%, transparent 70%)"
        }} />
        <div className="glow-orb" style={{
          width: 300, height: 300, top: 100, left: "15%",
          background: "radial-gradient(circle, rgba(192,132,252,0.1) 0%, transparent 70%)"
        }} />

        <div style={{ position: "relative", zIndex: 1, maxWidth: 720, margin: "0 auto" }}>

          {/* Badge */}
          <div className="animate-fade-up" style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: "rgba(124,108,252,0.1)", border: "1px solid rgba(124,108,252,0.3)",
            borderRadius: 99, padding: "6px 16px", marginBottom: 32,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#7c6cfc", animation: "pulse-glow 2s infinite" }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: "#a78bfa", letterSpacing: "0.5px", textTransform: "uppercase" }}>
              Freelance Lead Aggregator
            </span>
          </div>

          {/* Headline */}
          <h1 className="animate-fade-up-1" style={{ fontSize: "clamp(40px, 7vw, 72px)", fontWeight: 800, lineHeight: 1.05, marginBottom: 24 }}>
            Find freelance work{" "}
            <span className="grad-text">10x faster</span>
          </h1>

          {/* Sub */}
          <p className="animate-fade-up-2" style={{ fontSize: 17, color: "var(--text)", maxWidth: 520, margin: "0 auto 40px", lineHeight: 1.7 }}>
            LeadHunt aggregates opportunities from LinkedIn, Upwork, Telegram and more
            into one beautiful dashboard. Stop searching. Start winning.
          </p>

          {/* CTAs */}
          <div className="animate-fade-up-3" style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            {user ? (
              <Link to="/dashboard" className="btn-primary">
                Open Dashboard →
              </Link>
            ) : (
              <Link to="/login" className="btn-primary">
                Start for free →
              </Link>
            )}
            <Link to="/leads" className="btn-ghost">
              Browse leads
            </Link>
          </div>

          {/* Social proof */}
          <div className="animate-fade-up-4" style={{ marginTop: 48, display: "flex", justifyContent: "center", gap: 32, flexWrap: "wrap" }}>
            {STATS.map(s => (
              <div key={s.label} style={{ textAlign: "center" }}>
                <div style={{ fontFamily: "Syne, sans-serif", fontSize: 28, fontWeight: 800, color: "var(--text-heading)" }}>{s.value}</div>
                <div style={{ fontSize: 12, color: "var(--text)", marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Sources strip ─────────────────────────── */}
      <section style={{ borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", padding: "20px 24px", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 40, animation: "shimmer 0s" }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text)", letterSpacing: "1px", textTransform: "uppercase", whiteSpace: "nowrap", flexShrink: 0 }}>
            Pulling from
          </span>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {SOURCES.map(src => (
              <div key={src} className="glass" style={{ padding: "6px 16px", borderRadius: 99, fontSize: 13, fontWeight: 500, color: "var(--text-heading)", flexShrink: 0 }}>
                {src}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ──────────────────────────────── */}
      <section style={{ padding: "96px 24px", maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 64 }}>
          <h2 style={{ fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 800, marginBottom: 16 }}>
            Built for developers who<br />
            <span className="grad-text">hate wasting time</span>
          </h2>
          <p style={{ color: "var(--text)", maxWidth: 480, margin: "0 auto" }}>
            Every feature is designed to get you from "looking for work" to "talking to a client" faster.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20 }}>
          {FEATURES.map((f, i) => (
            <div key={f.title} className="glass" style={{
              borderRadius: 20, padding: "32px 28px",
              transition: "all 0.3s", cursor: "default",
              animationDelay: `${i * 0.1}s`,
            }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.boxShadow = `0 20px 60px ${f.color}20`;
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <div style={{
                width: 48, height: 48, borderRadius: 14,
                background: `${f.color}15`, border: `1px solid ${f.color}30`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 22, marginBottom: 20,
              }}>{f.icon}</div>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10 }}>{f.title}</h3>
              <p style={{ fontSize: 14, color: "var(--text)", lineHeight: 1.7 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA Banner ───────────────────────────── */}
      <section style={{ padding: "0 24px 96px", maxWidth: 1100, margin: "0 auto" }}>
        <div style={{
          background: "linear-gradient(135deg, rgba(124,108,252,0.15) 0%, rgba(192,132,252,0.1) 100%)",
          border: "1px solid rgba(124,108,252,0.2)", borderRadius: 28,
          padding: "64px 48px", textAlign: "center", position: "relative", overflow: "hidden",
        }}>
          <div className="glow-orb" style={{
            width: 400, height: 400, top: "50%", left: "50%",
            transform: "translate(-50%, -50%)",
            background: "radial-gradient(circle, rgba(124,108,252,0.2) 0%, transparent 70%)"
          }} />
          <div style={{ position: "relative", zIndex: 1 }}>
            <h2 style={{ fontSize: "clamp(24px, 4vw, 40px)", fontWeight: 800, marginBottom: 16 }}>
              Ready to land your next client?
            </h2>
            <p style={{ color: "var(--text)", marginBottom: 32, fontSize: 16 }}>
              Join developers who stopped wasting time and started winning work.
            </p>
            {user ? (
              <Link to="/dashboard" className="btn-primary" style={{ fontSize: 16, padding: "14px 36px" }}>
                Go to Dashboard →
              </Link>
            ) : (
              <Link to="/login" className="btn-primary" style={{ fontSize: 16, padding: "14px 36px" }}>
                Get started free →
              </Link>
            )}
          </div>
        </div>
      </section>

    </div>
  );
}
