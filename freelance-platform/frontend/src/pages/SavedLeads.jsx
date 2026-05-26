import { useEffect, useState } from "react";
import { fetchSavedLeads, updateStatus, generateProposal, saveProposalText } from "../services/leadService";

const STATUS_META = {
  pending:      { color: "#fbbf24", bg: "rgba(245,158,11,0.12)",  border: "rgba(245,158,11,0.25)",  label: "Pending" },
  sent:         { color: "#60a5fa", bg: "rgba(59,130,246,0.12)",  border: "rgba(59,130,246,0.25)",  label: "Applied" },
  interviewing: { color: "#c4b5fd", bg: "rgba(124,108,252,0.12)", border: "rgba(124,108,252,0.25)", label: "Interviewing" },
  rejected:     { color: "var(--red)", bg: "var(--red-bg)", border: "var(--red-border)", label: "Rejected" },
  won:          { color: "var(--green)", bg: "var(--green-bg)", border: "var(--green-border)", label: "Won 🎉" },
};

function ProposalModal({ lead, onClose, onSaved }) {
  const [text,     setText]     = useState(lead.Proposal || "");
  const [loading,  setLoading]  = useState(!lead.Proposal);
  const [copied,   setCopied]   = useState(false);
  const [saving,   setSaving]   = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const [error,    setError]    = useState("");

  useEffect(() => {
    if (lead.Proposal) return;
    generateProposal(lead)
      .then(r => setText(r.data.message))
      .catch(e => setError(e?.response?.data?.message || "Failed to generate."))
      .finally(() => setLoading(false));
  }, []);

  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveProposalText(lead.LeadID, text);
      onSaved(lead.LeadID, text);
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 2000);
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const handleRegenerate = () => {
    setLoading(true); setError("");
    generateProposal(lead)
      .then(r => setText(r.data.message))
      .catch(e => setError(e?.response?.data?.message || "Failed"))
      .finally(() => setLoading(false));
  };

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "var(--modal-overlay)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "var(--modal-bg)",
        border: "1px solid var(--border)",
        borderRadius: 20, padding: 28,
        width: "100%", maxWidth: 560,
        display: "flex", flexDirection: "column", gap: 16,
        boxShadow: "0 24px 80px rgba(0,0,0,0.3)",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, marginBottom: 4 }}>
              {lead.Proposal ? "Saved Proposal" : "AI Proposal"}
            </h3>
            <p style={{ fontSize: 12, color: "var(--text)", opacity: 0.55, margin: 0 }}>{lead.Title}</p>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "var(--text)", cursor: "pointer", fontSize: 22, opacity: 0.5, padding: 0, lineHeight: 1 }}>×</button>
        </div>

        {lead.Proposal && (
          <div style={{ fontSize: 12, padding: "6px 12px", borderRadius: 8, background: "var(--green-bg)", border: "1px solid var(--green-border)", color: "var(--green)" }}>
            ✓ Saved proposal loaded — edit and re-save anytime
          </div>
        )}

        {loading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 0", gap: 12 }}>
            <div style={{ width: 24, height: 24, borderRadius: "50%", border: "3px solid var(--track-bg)", borderTopColor: "var(--accent)", animation: "spin 0.8s linear infinite" }} />
            <span style={{ fontSize: 13, color: "var(--text)", opacity: 0.55 }}>Generating with AI…</span>
          </div>
        ) : error ? (
          <div style={{ padding: 16, background: "var(--red-bg)", border: "1px solid var(--red-border)", borderRadius: 10, fontSize: 13, color: "var(--red)" }}>⚠ {error}</div>
        ) : (
          <>
            <textarea value={text} onChange={e => setText(e.target.value)} rows={8}
              style={{ width: "100%", boxSizing: "border-box", padding: "12px 14px", border: "1px solid var(--border)", borderRadius: 12, background: "var(--input-bg)", color: "var(--text-heading)", fontSize: 14, fontFamily: "inherit", lineHeight: 1.7, resize: "vertical", outline: "none", transition: "border-color 0.2s" }}
              onFocus={e => e.target.style.borderColor = "var(--accent)"}
              onBlur={e  => e.target.style.borderColor = "var(--border)"}
            />
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button onClick={copy} style={{
                flex: 1, padding: 10, borderRadius: 10,
                border:     copied ? "1px solid var(--green-border)" : "1px solid var(--border)",
                background: copied ? "var(--green-bg)"               : "var(--surface2)",
                color:      copied ? "var(--green)"                  : "var(--text)",
                fontFamily: "inherit", fontSize: 13, fontWeight: 600, cursor: "pointer",
              }}>
                {copied ? "✓ Copied!" : "Copy"}
              </button>
              <button onClick={handleSave} disabled={saving} style={{
                flex: 1, padding: 10, borderRadius: 10,
                border:     savedMsg ? "1px solid var(--green-border)" : "1px solid var(--border)",
                background: savedMsg ? "var(--green-bg)"               : "var(--surface2)",
                color:      savedMsg ? "var(--green)"                  : "var(--text)",
                fontFamily: "inherit", fontSize: 13, fontWeight: 600, cursor: saving ? "not-allowed" : "pointer", opacity: saving ? 0.6 : 1,
              }}>
                {saving ? "Saving…" : savedMsg ? "✓ Saved!" : "💾 Save"}
              </button>
              <button onClick={handleRegenerate} style={{ padding: "10px 16px", borderRadius: 10, border: "none", background: "linear-gradient(135deg, var(--accent), var(--accent2))", color: "#fff", fontFamily: "inherit", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                ↻ New
              </button>
            </div>
          </>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export default function SavedLeads() {
  const [leads,     setLeads]     = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [modalLead, setModalLead] = useState(null);

  useEffect(() => {
    fetchSavedLeads().then(r => setLeads(r.data.leads)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleStatusChange = async (leadID, status) => {
    setLeads(prev => prev.map(l => l.LeadID === leadID ? { ...l, ProposalStatus: status } : l));
    try { await updateStatus(leadID, status); }
    catch (e) { console.error(e); }
  };

  const handleProposalSaved = (leadID, text) => {
    setLeads(prev => prev.map(l => l.LeadID === leadID ? { ...l, Proposal: text } : l));
    if (modalLead?.LeadID === leadID) setModalLead(m => ({ ...m, Proposal: text }));
  };

  if (loading) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 36, height: 36, borderRadius: "50%", border: "3px solid var(--track-bg)", borderTopColor: "var(--accent)", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", padding: "40px 24px" }}>
      <div style={{ maxWidth: 760, margin: "0 auto" }}>

        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 6 }}>Saved Leads</h1>
          <p style={{ fontSize: 14, color: "var(--text)", opacity: 0.65 }}>
            {leads.length} lead{leads.length !== 1 ? "s" : ""} saved
          </p>
        </div>

        {leads.length === 0 ? (
          <div style={{ textAlign: "center", paddingTop: 80 }}>
            <div style={{ fontSize: 56, marginBottom: 20 }}>📭</div>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 10 }}>Nothing saved yet</h3>
            <p style={{ fontSize: 14, color: "var(--text)", opacity: 0.65, marginBottom: 28 }}>
              Swipe right on leads you like or save them from the Lead Board.
            </p>
            <a href="/dashboard" style={{ padding: "10px 22px", borderRadius: 10, background: "linear-gradient(135deg, var(--accent), var(--accent2))", color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: 14 }}>
              Browse leads →
            </a>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {leads.map(lead => {
              const st = STATUS_META[lead.ProposalStatus] || STATUS_META.pending;
              return (
                <div key={lead.LeadID} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 20, padding: "20px 22px", display: "flex", flexDirection: "column", gap: 14 }}>

                  {/* Title + status */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1 }}>
                      <h3 style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.3, margin: 0 }}>{lead.Title}</h3>
                      {lead.Proposal && (
                        <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 99, background: "var(--green-bg)", color: "var(--green)", border: "1px solid var(--green-border)", whiteSpace: "nowrap" }}>
                          💾 Proposal saved
                        </span>
                      )}
                    </div>
                    <select
                      value={lead.ProposalStatus || "pending"}
                      onChange={e => handleStatusChange(lead.LeadID, e.target.value)}
                      style={{ fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 99, background: st.bg, color: st.color, border: `1px solid ${st.border}`, cursor: "pointer", fontFamily: "inherit", outline: "none" }}
                    >
                      {Object.entries(STATUS_META).map(([val, meta]) => (
                        <option key={val} value={val}>{meta.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Summary */}
                  <p style={{ fontSize: 13, color: "var(--text)", lineHeight: 1.7, margin: 0, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                    {lead.Summary}
                  </p>

                  {/* Tags */}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                    {lead.Budget && (
                      <span style={{ fontSize: 11, fontWeight: 600, padding: "4px 10px", borderRadius: 99, background: "var(--green-bg)", color: "var(--green)", border: "1px solid var(--green-border)" }}>
                        💰 {lead.Budget}
                      </span>
                    )}
                    {lead.TechStack && lead.TechStack.split(",").slice(0, 4).map(t => (
                      <span key={t} style={{ fontSize: 11, padding: "4px 10px", borderRadius: 99, background: "rgba(124,108,252,0.1)", color: "#a78bfa", border: "1px solid rgba(124,108,252,0.2)" }}>
                        {t.trim()}
                      </span>
                    ))}
                    <span style={{ fontSize: 11, padding: "4px 10px", borderRadius: 99, background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)", opacity: 0.75 }}>
                      📍 {lead.Source}
                    </span>
                  </div>

                  {/* Actions */}
                  <div style={{ display: "flex", gap: 10, paddingTop: 4, borderTop: "1px solid var(--border)", flexWrap: "wrap" }}>
                    <button onClick={() => setModalLead(lead)} style={{
                      padding: "8px 16px", borderRadius: 10,
                      border:     lead.Proposal ? "1px solid var(--green-border)" : "none",
                      background: lead.Proposal ? "var(--green-bg)" : "linear-gradient(135deg, var(--accent), var(--accent2))",
                      color:      lead.Proposal ? "var(--green)"    : "#fff",
                      fontFamily: "inherit", fontSize: 12, fontWeight: 700, cursor: "pointer",
                    }}>
                      {lead.Proposal ? "📝 View Proposal" : "✨ Generate Proposal"}
                    </button>
                    {lead.SourceURL && (
                      <a href={lead.SourceURL} target="_blank" rel="noopener noreferrer" style={{
                        padding: "8px 16px", borderRadius: 10, border: "1px solid var(--border)",
                        background: "var(--surface2)", color: "var(--text)", textDecoration: "none", fontSize: 12, fontWeight: 600,
                      }}>
                        View on {lead.Source} ↗
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {modalLead && <ProposalModal lead={modalLead} onClose={() => setModalLead(null)} onSaved={handleProposalSaved} />}
    </div>
  );
}
