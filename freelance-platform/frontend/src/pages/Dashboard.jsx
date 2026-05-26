import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { fetchLeads, swipeLead, clearSkipped } from "../services/leadService";

const SOURCE_COLORS = {
  LinkedIn:         { bg: "rgba(59,130,246,0.15)",  color: "#60a5fa", border: "rgba(59,130,246,0.3)" },
  Upwork:           { bg: "rgba(34,197,94,0.15)",   color: "#4ade80", border: "rgba(34,197,94,0.3)" },
  Telegram:         { bg: "rgba(14,165,233,0.15)",  color: "#38bdf8", border: "rgba(14,165,233,0.3)" },
  "WhatsApp Group": { bg: "rgba(34,197,94,0.12)",   color: "#86efac", border: "rgba(34,197,94,0.25)" },
  "Freelancer.com": { bg: "rgba(245,158,11,0.15)",  color: "#fbbf24", border: "rgba(245,158,11,0.3)" },
  "Facebook Group": { bg: "rgba(99,102,241,0.15)",  color: "#a5b4fc", border: "rgba(99,102,241,0.3)" },
  Remotive:         { bg: "rgba(124,108,252,0.15)", color: "#c4b5fd", border: "rgba(124,108,252,0.3)" },
  Arbeitnow:        { bg: "rgba(245,158,11,0.15)",  color: "#fbbf24", border: "rgba(245,158,11,0.3)" },
  default:          { bg: "var(--surface2)",        color: "var(--text)", border: "var(--border)" },
};

function MatchBadge({ score }) {
  if (score === undefined || score === null) return null;
  const color  = score >= 70 ? "var(--green)"  : score >= 40 ? "var(--amber)"  : "var(--red)";
  const bg     = score >= 70 ? "var(--green-bg)" : score >= 40 ? "var(--amber-bg)" : "var(--red-bg)";
  const border = score >= 70 ? "var(--green-border)" : score >= 40 ? "var(--amber-border)" : "var(--red-border)";
  const label  = score >= 70 ? "Great match"   : score >= 40 ? "Partial match" : "Low match";
  return (
    <span style={{
      fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 99,
      background: bg, color, border: `1px solid ${border}`,
      display: "flex", alignItems: "center", gap: 4, whiteSpace: "nowrap",
    }}>
      {score}% · {label}
    </span>
  );
}

function LeadCard({ lead, onSwipe }) {
  const [swiping, setSwiping] = useState(null);
  const src = SOURCE_COLORS[lead.Source] || SOURCE_COLORS.default;

  const handleSwipe = (direction) => {
    setSwiping(direction);
    setTimeout(() => onSwipe(lead.LeadID, direction), 380);
  };

  return (
    <div style={{
      position: "absolute", width: "100%",
      animation: swiping === "right" ? "swipeRight 0.38s ease forwards"
               : swiping === "left"  ? "swipeLeft 0.38s ease forwards"
               : "none",
    }}>
      <div style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 24, padding: 28,
        display: "flex", flexDirection: "column", gap: 20,
        boxShadow: "0 24px 80px rgba(0,0,0,0.25)",
      }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.3, flex: 1 }}>{lead.Title}</h2>
          <span style={{
            fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 99,
            background: src.bg, color: src.color, border: `1px solid ${src.border}`,
            whiteSpace: "nowrap",
          }}>{lead.Source}</span>
        </div>

        <MatchBadge score={lead.matchScore} />

        <p style={{
          fontSize: 14, color: "var(--text)", lineHeight: 1.7,
          display: "-webkit-box", WebkitLineClamp: 3,
          WebkitBoxOrient: "vertical", overflow: "hidden",
        }}>{lead.Summary}</p>

        {/* Tags */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {lead.Budget && (
            <span style={{ fontSize: 12, fontWeight: 600, padding: "5px 12px", borderRadius: 99, background: "var(--green-bg)", color: "var(--green)", border: "1px solid var(--green-border)" }}>
              💰 {lead.Budget}
            </span>
          )}
          {lead.TechStack && lead.TechStack.split(",").slice(0, 4).map(t => (
            <span key={t} style={{ fontSize: 12, fontWeight: 500, padding: "5px 12px", borderRadius: 99, background: "rgba(124,108,252,0.1)", color: "#a78bfa", border: "1px solid rgba(124,108,252,0.2)" }}>
              {t.trim()}
            </span>
          ))}
        </div>

        {/* Action buttons */}
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 20, paddingTop: 8 }}>
          <button onClick={() => handleSwipe("left")} title="Skip (←)"
            style={{ width: 60, height: 60, borderRadius: "50%", border: "2px solid var(--red-border)", background: "var(--red-bg)", color: "var(--red)", fontSize: 22, cursor: "pointer", transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center" }}
            onMouseEnter={e => { e.currentTarget.style.opacity = "0.8"; e.currentTarget.style.transform = "scale(1.1)"; }}
            onMouseLeave={e => { e.currentTarget.style.opacity = "1";   e.currentTarget.style.transform = "scale(1)"; }}
          >✕</button>

          {lead.SourceURL && (
            <a href={lead.SourceURL} target="_blank" rel="noopener noreferrer" style={{
              fontSize: 12, fontWeight: 600, padding: "8px 16px", borderRadius: 99,
              background: "var(--surface2)", border: "1px solid var(--border)",
              color: "var(--text)", textDecoration: "none",
            }}>View ↗</a>
          )}

          <button onClick={() => handleSwipe("right")} title="Save (→)"
            style={{ width: 60, height: 60, borderRadius: "50%", border: "2px solid var(--green-border)", background: "var(--green-bg)", color: "var(--green)", fontSize: 22, cursor: "pointer", transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center" }}
            onMouseEnter={e => { e.currentTarget.style.opacity = "0.8"; e.currentTarget.style.transform = "scale(1.1)"; }}
            onMouseLeave={e => { e.currentTarget.style.opacity = "1";   e.currentTarget.style.transform = "scale(1)"; }}
          >✓</button>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [leads,      setLeads]      = useState([]);
  const [index,      setIndex]      = useState(0);
  const [loading,    setLoading]    = useState(true);
  const [savedCount, setSavedCount] = useState(0);
  const [clearing,   setClearing]   = useState(false);
  const navigate = useNavigate();

  const loadLeads = useCallback(() => {
    setLoading(true);
    fetchLeads()
      .then(r => { setLeads(r.data.leads); setIndex(0); })
      .catch(e => {
        if (e?.response?.status === 401 || e?.response?.status === 403) {
          localStorage.removeItem("token"); navigate("/login");
        }
        console.error(e);
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  useEffect(() => { loadLeads(); }, []);

  const handleSwipe = useCallback(async (leadID, direction) => {
    try {
      await swipeLead(leadID, direction);
      if (direction === "right") setSavedCount(c => c + 1);
    } catch (e) {
      if (e?.response?.status === 401 || e?.response?.status === 403) {
        localStorage.removeItem("token"); navigate("/login");
      }
      console.error(e);
    } finally { setIndex(i => i + 1); }
  }, [navigate]);

  const handleClearSkipped = async () => {
    setClearing(true);
    try { await clearSkipped(); loadLeads(); setSavedCount(0); }
    catch (e) { console.error(e); }
    finally { setClearing(false); }
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (e.key === "ArrowLeft")  handleSwipe(leads[index]?.LeadID, "left");
      if (e.key === "ArrowRight") handleSwipe(leads[index]?.LeadID, "right");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [leads, index, handleSwipe]);

  const current  = leads[index];
  const progress = leads.length ? (index / leads.length) * 100 : 0;

  return (
    <div style={{ minHeight: "100vh", padding: "40px 24px" }}>
      <div style={{ maxWidth: 480, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 4 }}>Swipe Feed</h1>
            <p style={{ fontSize: 13, color: "var(--text)" }}>Right to save · Left to skip</p>
          </div>
          {savedCount > 0 && (
            <div style={{ background: "var(--green-bg)", border: "1px solid var(--green-border)", borderRadius: 99, padding: "6px 14px", fontSize: 13, fontWeight: 600, color: "var(--green)" }}>
              ✓ {savedCount} saved
            </div>
          )}
        </div>

        {/* Progress bar */}
        {!loading && leads.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--text)", marginBottom: 8 }}>
              <span>{index} reviewed</span>
              <span>{Math.max(0, leads.length - index)} remaining</span>
            </div>
            <div style={{ height: 3, background: "var(--track-bg)", borderRadius: 99, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${progress}%`, background: "linear-gradient(90deg, var(--accent), var(--accent2))", borderRadius: 99, transition: "width 0.4s ease" }} />
            </div>
          </div>
        )}

        {/* Card area */}
        <div style={{ position: "relative", height: 420 }}>
          {loading ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 16 }}>
              <div style={{ width: 36, height: 36, borderRadius: "50%", border: "3px solid var(--track-bg)", borderTopColor: "var(--accent)", animation: "spin 0.8s linear infinite" }} />
              <p style={{ fontSize: 13, color: "var(--text)" }}>Loading leads…</p>
            </div>
          ) : current ? (
            <>
              {/* Ghost card behind */}
              {leads[index + 1] && (
                <div style={{ position: "absolute", width: "100%", transform: "scale(0.95) translateY(12px)", opacity: 0.4, pointerEvents: "none" }}>
                  <div style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 24, padding: 28, height: 200 }} />
                </div>
              )}
              <LeadCard key={current.LeadID} lead={current} onSwipe={handleSwipe} />
            </>
          ) : (
            /* All done */
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 12, textAlign: "center" }}>
              <div style={{ fontSize: 48 }}>🎉</div>
              <h3 style={{ fontSize: 20, fontWeight: 700 }}>You're all caught up!</h3>
              <p style={{ fontSize: 14, color: "var(--text)", opacity: 0.7 }}>No new leads right now. New jobs are fetched every 6 hours.</p>
              <div style={{ display: "flex", gap: 10, marginTop: 8, flexWrap: "wrap", justifyContent: "center" }}>
                {savedCount > 0 && (
                  <a href="/saved-leads" style={{ padding: "10px 20px", borderRadius: 10, background: "linear-gradient(135deg, var(--accent), var(--accent2))", color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: 14 }}>
                    View {savedCount} saved →
                  </a>
                )}
                <button onClick={handleClearSkipped} disabled={clearing} style={{ padding: "10px 20px", borderRadius: 10, border: "1px solid var(--border)", background: "var(--surface)", color: "var(--text)", fontFamily: "inherit", fontSize: 14, fontWeight: 600, cursor: clearing ? "not-allowed" : "pointer", opacity: clearing ? 0.6 : 1 }}>
                  {clearing ? "Resetting…" : "↺ Reset skipped"}
                </button>
              </div>
            </div>
          )}
        </div>

        {current && (
          <p style={{ textAlign: "center", fontSize: 12, color: "var(--text)", opacity: 0.4, marginTop: 20 }}>← skip · → save</p>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
