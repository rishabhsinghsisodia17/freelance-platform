import { useEffect, useState, useMemo } from "react";
import { fetchAllLeads, saveLead, unsaveLead } from "../services/leadService";

const SOURCE_META = {
  LinkedIn:         { color: "#60a5fa", bg: "rgba(59,130,246,0.12)",  border: "rgba(59,130,246,0.25)",  icon: "💼" },
  Upwork:           { color: "#4ade80", bg: "rgba(34,197,94,0.12)",   border: "rgba(34,197,94,0.25)",   icon: "🌐" },
  Telegram:         { color: "#38bdf8", bg: "rgba(14,165,233,0.12)",  border: "rgba(14,165,233,0.25)",  icon: "✈️" },
  Remotive:         { color: "#c4b5fd", bg: "rgba(124,108,252,0.12)", border: "rgba(124,108,252,0.25)", icon: "🌍" },
  Arbeitnow:        { color: "#fbbf24", bg: "rgba(245,158,11,0.12)",  border: "rgba(245,158,11,0.25)",  icon: "🧑‍💻" },
  "WhatsApp Group": { color: "#86efac", bg: "rgba(34,197,94,0.1)",    border: "rgba(34,197,94,0.2)",    icon: "💬" },
  "Freelancer.com": { color: "#fbbf24", bg: "rgba(245,158,11,0.12)",  border: "rgba(245,158,11,0.25)",  icon: "🧑‍💻" },
  "Facebook Group": { color: "#a5b4fc", bg: "rgba(99,102,241,0.12)",  border: "rgba(99,102,241,0.25)",  icon: "👥" },
  default:          { color: "var(--text)", bg: "var(--surface2)", border: "var(--border)", icon: "📌" },
};

export default function LeadBoard() {
  const [leads,      setLeads]      = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState("");
  const [sourceFilter, setSourceFilter] = useState("All");
  const [techFilter, setTechFilter] = useState("");
  const [savedOnly,  setSavedOnly]  = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  useEffect(() => {
    fetchAllLeads().then(r => setLeads(r.data.leads)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const allSources = useMemo(() => {
    const sources = [...new Set(leads.map(l => l.Source).filter(Boolean))];
    return ["All", ...sources];
  }, [leads]);

  const topTechs = useMemo(() => {
    const counts = {};
    leads.forEach(l => {
      (l.TechStack || "").split(",").forEach(t => {
        const trimmed = t.trim();
        if (trimmed) counts[trimmed] = (counts[trimmed] || 0) + 1;
      });
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([t]) => t);
  }, [leads]);

  const duplicateMap = useMemo(() => {
    const map = {};
    leads.forEach(l => {
      const key = l.Title.toLowerCase().trim();
      if (!map[key]) map[key] = [];
      map[key].push({ source: l.Source, url: l.SourceURL });
    });
    return map;
  }, [leads]);

  const handleToggleSave = async (lead) => {
    setTogglingId(lead.LeadID);
    try {
      lead.isSaved ? await unsaveLead(lead.LeadID) : await saveLead(lead.LeadID);
      setLeads(prev => prev.map(l => l.LeadID === lead.LeadID ? { ...l, isSaved: !l.isSaved } : l));
    } catch (e) { console.error(e); }
    finally { setTogglingId(null); }
  };

  const filtered = leads.filter(l => {
    const q = search.toLowerCase();
    const matchSearch = !q || l.Title.toLowerCase().includes(q) || l.Summary?.toLowerCase().includes(q) || l.TechStack?.toLowerCase().includes(q);
    const matchSource = sourceFilter === "All" || l.Source === sourceFilter;
    const matchTech   = !techFilter || (l.TechStack || "").toLowerCase().includes(techFilter.toLowerCase());
    const matchSaved  = !savedOnly || l.isSaved;
    return matchSearch && matchSource && matchTech && matchSaved;
  });

  return (
    <div style={{ minHeight: "100vh", padding: "40px 24px" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 6 }}>Lead Board</h1>
          <p style={{ fontSize: 14, color: "var(--text)", opacity: 0.65 }}>Browse all opportunities · Save · Apply at the source</p>
        </div>

        {/* Filter bar */}
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 20, padding: "18px 20px", marginBottom: 24, display: "flex", flexDirection: "column", gap: 12 }}>

          {/* Search */}
          <div style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 14, pointerEvents: "none" }}>🔍</span>
            <input
              style={{ width: "100%", boxSizing: "border-box", padding: "10px 14px 10px 38px", border: "1px solid var(--border)", borderRadius: 10, background: "var(--input-bg)", color: "var(--text-heading)", fontSize: 14, fontFamily: "inherit", outline: "none", transition: "border-color 0.2s" }}
              placeholder="Search title, tech stack, description…"
              value={search} onChange={e => setSearch(e.target.value)}
              onFocus={e  => e.target.style.borderColor = "var(--accent)"}
              onBlur={e   => e.target.style.borderColor = "var(--border)"}
            />
          </div>

          {/* Source filters */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
            {allSources.map(src => {
              const active = sourceFilter === src;
              const meta   = SOURCE_META[src] || SOURCE_META.default;
              return (
                <button key={src} onClick={() => setSourceFilter(src)} style={{
                  fontSize: 12, fontWeight: 600, padding: "5px 13px", borderRadius: 99, cursor: "pointer",
                  border:      active ? `1px solid ${meta.color}50`  : "1px solid var(--border)",
                  background:  active ? meta.bg                       : "transparent",
                  color:       active ? meta.color                    : "var(--text)",
                  fontFamily: "inherit", transition: "all 0.15s",
                }}>
                  {src !== "All" && meta.icon + " "}{src}
                </button>
              );
            })}
          </div>

          {/* Tech stack filters */}
          {topTechs.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 7, alignItems: "center" }}>
              <span style={{ fontSize: 11, color: "var(--text)", opacity: 0.45, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}>Stack:</span>
              {topTechs.map(tech => {
                const active = techFilter === tech;
                return (
                  <button key={tech} onClick={() => setTechFilter(active ? "" : tech)} style={{
                    fontSize: 11, fontWeight: 600, padding: "4px 11px", borderRadius: 99, cursor: "pointer",
                    border:     active ? "1px solid rgba(124,108,252,0.5)" : "1px solid var(--border)",
                    background: active ? "rgba(124,108,252,0.15)"          : "transparent",
                    color:      active ? "#c4b5fd"                         : "var(--text)",
                    fontFamily: "inherit", transition: "all 0.15s", opacity: active ? 1 : 0.65,
                  }}>
                    {tech}
                  </button>
                );
              })}
            </div>
          )}

          {/* Stats + clear */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
            <span style={{ fontSize: 12, color: "var(--text)", opacity: 0.55 }}>
              {filtered.length} of {leads.length} leads
              {techFilter   && <span style={{ color: "#c4b5fd" }}> · {techFilter}</span>}
              {sourceFilter !== "All" && <span style={{ color: SOURCE_META[sourceFilter]?.color || "var(--accent)" }}> · {sourceFilter}</span>}
            </span>
            <div style={{ display: "flex", gap: 8 }}>
              {(search || sourceFilter !== "All" || techFilter || savedOnly) && (
                <button onClick={() => { setSearch(""); setSourceFilter("All"); setTechFilter(""); setSavedOnly(false); }} style={{
                  fontSize: 11, padding: "4px 12px", borderRadius: 99, border: "1px solid var(--border)",
                  background: "transparent", color: "var(--text)", cursor: "pointer", fontFamily: "inherit", opacity: 0.65,
                }}>
                  Clear filters
                </button>
              )}
              <button onClick={() => setSavedOnly(v => !v)} style={{
                fontSize: 12, fontWeight: 600, padding: "5px 13px", borderRadius: 99, cursor: "pointer",
                border:     savedOnly ? "1px solid var(--green-border)" : "1px solid var(--border)",
                background: savedOnly ? "var(--green-bg)"               : "transparent",
                color:      savedOnly ? "var(--green)"                  : "var(--text)",
                fontFamily: "inherit", transition: "all 0.15s",
              }}>
                🔖 Saved only
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", paddingTop: 80 }}>
            <div style={{ width: 36, height: 36, borderRadius: "50%", border: "3px solid var(--track-bg)", borderTopColor: "var(--accent)", animation: "spin 0.8s linear infinite" }} />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", paddingTop: 80 }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔎</div>
            <p style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>No leads found</p>
            <p style={{ fontSize: 14, color: "var(--text)", opacity: 0.65 }}>Try adjusting your search or filters</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {filtered.map(lead => {
              const meta   = SOURCE_META[lead.Source] || SOURCE_META.default;
              const saving = togglingId === lead.LeadID;
              const dupes  = (duplicateMap[lead.Title.toLowerCase().trim()] || [])
                .filter(d => d.source !== lead.Source);

              return (
                <div key={lead.LeadID}
                  style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 20, padding: "22px 24px", display: "flex", flexDirection: "column", gap: 14, transition: "all 0.2s" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--border-hover)"; e.currentTarget.style.background = "var(--surface2)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)";       e.currentTarget.style.background = "var(--surface)"; }}
                >
                  {/* Title + source */}
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
                    <h3 style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.3, flex: 1 }}>{lead.Title}</h3>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 99, whiteSpace: "nowrap", background: meta.bg, color: meta.color, border: `1px solid ${meta.border}` }}>
                      {meta.icon} {lead.Source}
                    </span>
                  </div>

                  {/* Also on */}
                  {dupes.length > 0 && (
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 11, color: "var(--text)", opacity: 0.45 }}>Also on:</span>
                      {dupes.map(d => {
                        const dm = SOURCE_META[d.source] || SOURCE_META.default;
                        return d.url ? (
                          <a key={d.source} href={d.url} target="_blank" rel="noopener noreferrer"
                            style={{ fontSize: 11, fontWeight: 600, padding: "2px 10px", borderRadius: 99, background: dm.bg, color: dm.color, border: `1px solid ${dm.border}`, textDecoration: "none" }}>
                            {dm.icon} {d.source} ↗
                          </a>
                        ) : (
                          <span key={d.source} style={{ fontSize: 11, fontWeight: 600, padding: "2px 10px", borderRadius: 99, background: dm.bg, color: dm.color, border: `1px solid ${dm.border}` }}>
                            {dm.icon} {d.source}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Summary */}
                  <p style={{ fontSize: 13, color: "var(--text)", lineHeight: 1.7, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                    {lead.Summary}
                  </p>

                  {/* Tags */}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                    {lead.Budget && (
                      <span style={{ fontSize: 11, fontWeight: 600, padding: "4px 10px", borderRadius: 99, background: "var(--green-bg)", color: "var(--green)", border: "1px solid var(--green-border)" }}>
                        💰 {lead.Budget}
                      </span>
                    )}
                    {lead.TechStack && lead.TechStack.split(",").slice(0, 5).map(t => {
                      const isActive = techFilter && t.trim().toLowerCase() === techFilter.toLowerCase();
                      return (
                        <span key={t} onClick={() => setTechFilter(isActive ? "" : t.trim())}
                          style={{ fontSize: 11, fontWeight: 500, padding: "4px 10px", borderRadius: 99, cursor: "pointer",
                            background: isActive ? "rgba(124,108,252,0.25)" : "rgba(124,108,252,0.1)",
                            color: "#a78bfa",
                            border: `1px solid ${isActive ? "rgba(124,108,252,0.5)" : "rgba(124,108,252,0.2)"}`,
                          }}>
                          {t.trim()}
                        </span>
                      );
                    })}
                  </div>

                  {/* Actions */}
                  <div style={{ display: "flex", gap: 10, alignItems: "center", paddingTop: 4, borderTop: "1px solid var(--border)", flexWrap: "wrap" }}>
                    <button onClick={() => handleToggleSave(lead)} disabled={saving} style={{
                      fontSize: 12, fontWeight: 600, padding: "7px 16px", borderRadius: 10,
                      cursor: saving ? "not-allowed" : "pointer",
                      border:     lead.isSaved ? "1px solid var(--green-border)" : "1px solid var(--border)",
                      background: lead.isSaved ? "var(--green-bg)"               : "transparent",
                      color:      lead.isSaved ? "var(--green)"                  : "var(--text)",
                      opacity: saving ? 0.5 : 1, transition: "all 0.15s", fontFamily: "inherit",
                    }}>
                      {saving ? "…" : lead.isSaved ? "🔖 Saved" : "🔖 Save"}
                    </button>
                    {lead.SourceURL ? (
                      <a href={lead.SourceURL} target="_blank" rel="noopener noreferrer" style={{
                        marginLeft: "auto", padding: "7px 18px", fontSize: 12, fontWeight: 700,
                        borderRadius: 10, background: "linear-gradient(135deg, var(--accent), var(--accent2))",
                        color: "#fff", textDecoration: "none",
                      }}>
                        View on {lead.Source} ↗
                      </a>
                    ) : (
                      <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--text)", opacity: 0.3, fontStyle: "italic" }}>No link</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
