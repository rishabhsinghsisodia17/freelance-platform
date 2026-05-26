import { useEffect, useState, useRef } from "react";
import { fetchProfile, updateProfile, fetchAllSkills, updateSkills } from "../services/userService";

// ─── Static data ─────────────────────────────────────────────────────────────
const CATEGORIES = ["Web Development","Design","Writing","Marketing","Mobile Development","Data Science","DevOps","Video & Animation","Music & Audio","Business","Finance","Legal","Photography","Translation","Customer Service"];
const EXPERIENCE_LEVELS = ["Entry","Mid","Senior","Expert"];
const AVAILABILITY_OPTIONS = ["Full-time","Part-time","Not available"];
const JOB_TYPES = ["Contract","Freelance"];
const PROJECT_DURATIONS = ["Short-term (<1 month)","Medium (1–6 months)","Long-term (6+ months)"];
const LANGUAGE_OPTIONS = ["English","Hindi","Spanish","French","German","Portuguese","Arabic","Chinese","Japanese","Russian","Italian","Dutch","Korean","Turkish","Polish"];
const PROFICIENCY_LEVELS = ["Basic","Fluent","Native"];
const INDUSTRY_DOMAINS = ["Fintech","EdTech","Healthcare","E-commerce","SaaS","Logistics","Real Estate","Gaming","Media","Travel","Legal","Cybersecurity","Blockchain","AI/ML","HR Tech"];
const FUNCTIONAL_SPECS = ["Frontend","Backend","Full-stack","DevOps","Data","Mobile","QA/Testing","Product","Design","Security"];
const CLIENT_TYPES = ["Startup","SME","Enterprise","Agency","Individual"];
const TOOLS_LIST = ["VS Code","Figma","Docker","Jira","Notion","Postman","Slack","Trello","Linear","Webflow","Framer","Zapier","Airtable","Confluence","GitHub Desktop","Sketch","Adobe XD","Storybook","Cypress","Terraform"];
const CLOUD_PLATFORMS = ["AWS","GCP","Azure","Firebase","DigitalOcean","Vercel","Netlify","Heroku","Cloudflare","Supabase"];
const VERSION_CONTROLS = ["GitHub","GitLab","Bitbucket"];
const PLATFORMS = ["Upwork","Fiverr","Freelancer","LinkedIn","Toptal","Guru","PeoplePerHour","99designs","Contra","Remoteok"];
const ALERT_FREQUENCIES = ["Instant","Daily digest","Weekly digest","Off"];
const ALERT_CHANNELS = ["In-app","Email","WhatsApp (coming soon)"];
const TIMEZONES = ["UTC-12:00","UTC-11:00","UTC-10:00","UTC-09:00","UTC-08:00 (PST)","UTC-07:00 (MST)","UTC-06:00 (CST)","UTC-05:00 (EST)","UTC-04:00","UTC-03:00","UTC-02:00","UTC-01:00","UTC+00:00 (GMT)","UTC+01:00 (CET)","UTC+02:00 (EET)","UTC+03:00","UTC+04:00","UTC+05:00","UTC+05:30 (IST)","UTC+06:00","UTC+07:00","UTC+08:00 (CST)","UTC+09:00 (JST)","UTC+10:00 (AEST)","UTC+11:00","UTC+12:00"];

// ─── Helpers ─────────────────────────────────────────────────────────────────
function initials(name = "") {
  return name.split(" ").filter(Boolean).map(w => w[0]).join("").toUpperCase().slice(0, 2) || "?";
}
function completenessScore(form) {
  const fields = [
    form.fullName, form.professionalTitle, form.city, form.timezone,
    form.primaryCategory, form.selectedSkills?.length > 0, form.experienceLevel,
    form.availability, form.preferredJobTypes?.length > 0, form.projectDurations?.length > 0,
    form.languages?.length > 0, form.industryDomains?.length > 0, form.tools?.length > 0,
    form.portfolioUrl, form.githubUrl, form.linkedinUrl, form.bio,
    form.preferredPlatforms?.length > 0, form.alertFrequency,
  ];
  return Math.round((fields.filter(Boolean).length / fields.length) * 100);
}

// ─── Styles (all use CSS vars — theme-agnostic) ───────────────────────────────
const css = `
  .p-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  @media (max-width: 600px) {
    .p-grid { grid-template-columns: 1fr; }
    .p-nav-links { display: none !important; }
    .p-nav-bar { padding: 10px 14px !important; }
    .p-section { padding: 16px !important; }
    .p-section-header { padding: 14px 16px 12px !important; }
    .p-avatar-row { flex-direction: column; align-items: flex-start !important; }
    .p-main { padding: 20px 14px 100px !important; }
    .p-save-sticky { display: flex !important; }
  }
  .p-save-sticky { display: none; }

  /* Input — uses CSS vars so it adapts to both modes */
  .input-p {
    width: 100%; box-sizing: border-box; padding: 10px 14px;
    border: 1px solid var(--border); border-radius: 10px;
    background: var(--input-bg); color: var(--text-heading);
    font-size: 14px; font-family: inherit; outline: none;
    -webkit-appearance: none; appearance: none;
    transition: border-color 0.2s, background 0.2s;
  }
  .input-p:focus { border-color: var(--accent); background: var(--input-bg-focus); }
  textarea.input-p { resize: vertical; }
  select.input-p { cursor: pointer; }
  @keyframes spin { to { transform: rotate(360deg); } }
`;

// ─── Sub-components ───────────────────────────────────────────────────────────
function SectionCard({ title, subtitle, icon, children }) {
  return (
    <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, overflow: "hidden" }}>
      <div className="p-section-header" style={{ padding: "18px 22px 14px", borderBottom: "1px solid var(--border)", display: "flex", gap: 10, alignItems: "flex-start" }}>
        <span style={{ fontSize: 20 }}>{icon}</span>
        <div>
          <h2 style={{ fontSize: 14, fontWeight: 700, margin: 0, marginBottom: 2 }}>{title}</h2>
          {subtitle && <p style={{ fontSize: 11, color: "var(--text)", opacity: 0.55, margin: 0, lineHeight: 1.4 }}>{subtitle}</p>}
        </div>
      </div>
      <div className="p-section" style={{ padding: "18px 22px", display: "flex", flexDirection: "column", gap: 18 }}>
        {children}
      </div>
    </div>
  );
}

function FieldLabel({ label, required, hint }) {
  return (
    <div style={{ marginBottom: 6 }}>
      <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.6px", color: "var(--text)", opacity: 0.55, display: "flex", gap: 6, alignItems: "center" }}>
        {label}
        {required && <span style={{ color: "var(--red)", fontSize: 9, fontWeight: 600 }}>REQUIRED</span>}
      </div>
      {hint && <div style={{ fontSize: 11, color: "var(--text)", opacity: 0.45, marginTop: 2, lineHeight: 1.4 }}>{hint}</div>}
    </div>
  );
}

function TagPill({ label, active, onClick, color = "#7C6CFC" }) {
  return (
    <button
      onClick={onClick}
      style={{
        fontSize: 12, fontWeight: 500, padding: "6px 13px", borderRadius: 99, cursor: "pointer",
        border:     `1px solid ${active ? color + "50" : "var(--border)"}`,
        background: active ? color + "20" : "transparent",
        color:      active ? color : "var(--text)",
        fontFamily: "inherit", transition: "all 0.15s",
        opacity: active ? 1 : 0.7,
        WebkitTapHighlightColor: "transparent",
        touchAction: "manipulation",
      }}
    >{label}</button>
  );
}

function TInput({ value, onChange, placeholder, type = "text" }) {
  return (
    <input type={type} className="input-p" placeholder={placeholder}
      value={value} onChange={e => onChange(e.target.value)}
      style={{ width: "100%", boxSizing: "border-box" }}
    />
  );
}

function TSelect({ value, onChange, options, placeholder }) {
  return (
    <select className="input-p" value={value} onChange={e => onChange(e.target.value)}
      style={{ width: "100%", boxSizing: "border-box" }}
    >
      <option value="">{placeholder || "Select…"}</option>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

function TagInput({ value = [], onChange, suggestions = [], placeholder }) {
  const [input, setInput] = useState("");
  const [open, setOpen]   = useState(false);
  const filtered = suggestions.filter(s => s.toLowerCase().includes(input.toLowerCase()) && !value.includes(s)).slice(0, 6);
  const add    = (tag) => { if (tag && !value.includes(tag)) onChange([...value, tag]); setInput(""); };
  const remove = (tag) => onChange(value.filter(t => t !== tag));
  const uid    = placeholder.replace(/\s/g, "_");

  return (
    <div style={{ position: "relative" }}>
      <div style={{ minHeight: 44, display: "flex", flexWrap: "wrap", gap: 6, padding: "8px 12px", border: "1px solid var(--border)", borderRadius: 10, background: "var(--input-bg)", alignItems: "center", cursor: "text" }}
        onClick={() => document.getElementById(uid)?.focus()}>
        {value.map(tag => (
          <span key={tag} style={{ fontSize: 12, padding: "3px 8px 3px 10px", borderRadius: 99, background: "rgba(124,108,252,0.15)", color: "#c4b5fd", border: "1px solid rgba(124,108,252,0.3)", display: "flex", alignItems: "center", gap: 4 }}>
            {tag}
            <button onClick={e => { e.stopPropagation(); remove(tag); }} style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", fontSize: 14, lineHeight: 1, padding: 0, opacity: 0.7 }}>×</button>
          </span>
        ))}
        <input id={uid} value={input} onChange={e => setInput(e.target.value)}
          onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={e => {
            if (e.key === "Enter" && input) { e.preventDefault(); add(input); }
            if (e.key === "Backspace" && !input && value.length) remove(value[value.length - 1]);
          }}
          placeholder={value.length === 0 ? placeholder : ""}
          style={{ border: "none", background: "transparent", outline: "none", fontSize: 13, color: "var(--text-heading)", minWidth: 80, flex: 1, fontFamily: "inherit" }}
        />
      </div>
      {open && (filtered.length > 0 || (input && !suggestions.includes(input))) && (
        <div style={{ position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, zIndex: 200, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, overflow: "hidden", boxShadow: "0 8px 32px rgba(0,0,0,0.2)" }}>
          {filtered.map(s => (
            <button key={s} onMouseDown={() => add(s)} style={{ width: "100%", textAlign: "left", padding: "10px 14px", background: "transparent", border: "none", borderBottom: "1px solid var(--border)", cursor: "pointer", fontSize: 13, color: "var(--text-heading)", fontFamily: "inherit" }}
              onMouseEnter={e => e.currentTarget.style.background = "var(--surface2)"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >{s}</button>
          ))}
          {input && !suggestions.includes(input) && (
            <button onMouseDown={() => add(input)} style={{ width: "100%", textAlign: "left", padding: "10px 14px", background: "transparent", border: "none", cursor: "pointer", fontSize: 13, color: "#c4b5fd", fontFamily: "inherit" }}
              onMouseEnter={e => e.currentTarget.style.background = "var(--surface2)"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >+ Add "<strong>{input}</strong>"</button>
          )}
        </div>
      )}
    </div>
  );
}

function LanguageSelector({ value = [], onChange }) {
  const add        = (lang) => { if (!value.find(l => l.language === lang)) onChange([...value, { language: lang, proficiency: "Fluent" }]); };
  const remove     = (lang) => onChange(value.filter(l => l.language !== lang));
  const updateProf = (lang, prof) => onChange(value.map(l => l.language === lang ? { ...l, proficiency: prof } : l));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {value.map(({ language, proficiency }) => (
          <div key={language} style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 6px 5px 12px", borderRadius: 99, border: "1px solid rgba(124,108,252,0.3)", background: "rgba(124,108,252,0.1)" }}>
            <span style={{ fontSize: 12, color: "#c4b5fd" }}>{language}</span>
            <select value={proficiency} onChange={e => updateProf(language, e.target.value)}
              style={{ border: "none", background: "rgba(124,108,252,0.15)", color: "#c4b5fd", fontSize: 11, borderRadius: 8, padding: "2px 4px", cursor: "pointer", fontFamily: "inherit" }}>
              {PROFICIENCY_LEVELS.map(p => <option key={p}>{p}</option>)}
            </select>
            <button onClick={() => remove(language)} style={{ background: "none", border: "none", cursor: "pointer", color: "#c4b5fd", fontSize: 14, padding: "0 4px", opacity: 0.7 }}>×</button>
          </div>
        ))}
      </div>
      <select className="input-p" onChange={e => { if (e.target.value) add(e.target.value); e.target.value = ""; }}>
        <option value="">+ Add language…</option>
        {LANGUAGE_OPTIONS.filter(l => !value.find(v => v.language === l)).map(l => <option key={l}>{l}</option>)}
      </select>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Profile() {
  const [allSkills,   setAllSkills]   = useState([]);
  const [profile,     setProfile]     = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [saving,      setSaving]      = useState(false);
  const [saveStatus,  setSaveStatus]  = useState(null);
  const [errorMsg,    setErrorMsg]    = useState("");
  const [photoPreview,setPhotoPreview]= useState(null);
  const fileRef = useRef();

  const [form, setForm] = useState({
    fullName: "", professionalTitle: "", city: "", timezone: "", memberSince: "",
    selectedSkills: [], primaryCategory: "", experienceLevel: "", availability: "",
    availabilityStartDate: "", preferredJobTypes: [], projectDurations: [],
    languages: [], industryDomains: [], functionalSpecs: [], clientTypes: [],
    tools: [], cloudPlatforms: [], versionControls: [],
    portfolioUrl: "", githubUrl: "", linkedinUrl: "",
    certifications: [], education: "", bio: "",
    preferredPlatforms: [], excludeKeywords: [], includeKeywords: [],
    minProjectBudget: "", alertFrequency: "", alertChannels: [],
  });

  const set       = (key) => (val) => setForm(f => ({ ...f, [key]: val }));
  const toggleArr = (key) => (item) => setForm(f => {
    const arr = f[key] || [];
    return { ...f, [key]: arr.includes(item) ? arr.filter(i => i !== item) : [...arr, item] };
  });

  useEffect(() => {
    Promise.all([fetchProfile(), fetchAllSkills()]).then(([pr, sr]) => {
      const p     = pr.data.user;
      const parse = (val) => { try { return val ? (typeof val === "string" ? JSON.parse(val) : val) : []; } catch { return []; } };
      setProfile(p);
      setAllSkills(sr.data.skills || []);
      setForm(f => ({
        ...f,
        fullName:              p.FullName || p.Name || "",
        professionalTitle:     p.ProfessionalTitle || "",
        city:                  p.City || "",
        timezone:              p.Timezone || "",
        memberSince:           p.CreatedAt || "",
        bio:                   p.Bio || "",
        experienceLevel:       p.ExperienceLevel || p.Experience || "",
        portfolioUrl:          p.Portfolio || "",
        githubUrl:             p.GitHubURL || "",
        linkedinUrl:           p.LinkedInURL || "",
        education:             p.Education || "",
        primaryCategory:       p.PrimaryCategory || "",
        availability:          p.Availability || "",
        availabilityStartDate: p.AvailabilityStartDate ? p.AvailabilityStartDate.split("T")[0] : "",
        minProjectBudget:      p.MinProjectBudget || "",
        alertFrequency:        p.AlertFrequency || "",
        preferredJobTypes:     parse(p.PreferredJobTypes),
        projectDurations:      parse(p.ProjectDurations),
        languages:             parse(p.Languages),
        industryDomains:       parse(p.IndustryDomains),
        functionalSpecs:       parse(p.FunctionalSpecs),
        clientTypes:           parse(p.ClientTypes),
        tools:                 parse(p.Tools),
        cloudPlatforms:        parse(p.CloudPlatforms),
        versionControls:       parse(p.VersionControls),
        certifications:        parse(p.Certifications),
        preferredPlatforms:    parse(p.PreferredPlatforms),
        excludeKeywords:       parse(p.ExcludeKeywords),
        includeKeywords:       parse(p.IncludeKeywords),
        alertChannels:         parse(p.AlertChannels),
        selectedSkills:        p.skills?.map(s => s.SkillID) || [],
      }));
      if (p.ProfileImage) setPhotoPreview(p.ProfileImage);
    }).catch(err => {
      console.error(err);
      setErrorMsg("Failed to load profile. Please refresh.");
    }).finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true); setSaveStatus(null); setErrorMsg("");
    try {
      await Promise.all([
        updateProfile({
          fullName: form.fullName, professionalTitle: form.professionalTitle,
          city: form.city, timezone: form.timezone, bio: form.bio,
          experience: form.experienceLevel, portfolio: form.portfolioUrl,
          githubUrl: form.githubUrl, linkedinUrl: form.linkedinUrl,
          education: form.education, primaryCategory: form.primaryCategory,
          experienceLevel: form.experienceLevel, availability: form.availability,
          availabilityStartDate: form.availabilityStartDate || null,
          preferredJobTypes: form.preferredJobTypes, projectDurations: form.projectDurations,
          languages: form.languages, industryDomains: form.industryDomains,
          functionalSpecs: form.functionalSpecs, clientTypes: form.clientTypes,
          tools: form.tools, cloudPlatforms: form.cloudPlatforms,
          versionControls: form.versionControls, certifications: form.certifications,
          preferredPlatforms: form.preferredPlatforms, excludeKeywords: form.excludeKeywords,
          includeKeywords: form.includeKeywords, minProjectBudget: form.minProjectBudget,
          alertFrequency: form.alertFrequency, alertChannels: form.alertChannels,
        }),
        updateSkills(form.selectedSkills),
      ]);
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (e) {
      console.error(e);
      setErrorMsg(e?.response?.data?.message || e?.message || "Save failed. Please try again.");
      setSaveStatus("error");
    } finally { setSaving(false); }
  };

  const score = completenessScore(form);

  if (loading) return (
    <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 32, height: 32, borderRadius: "50%", border: "3px solid var(--track-bg)", borderTopColor: "var(--accent)", animation: "spin 0.8s linear infinite" }} />
      <style>{css}</style>
    </div>
  );

  const SaveBtn = ({ full = false }) => (
    <button onClick={handleSave} disabled={saving} style={{
      padding: full ? "15px" : "9px 20px",
      width: full ? "100%" : "auto",
      borderRadius: full ? 14 : 10,
      border: saveStatus === "saved"  ? "1px solid var(--green-border)"
            : saveStatus === "error"  ? "1px solid var(--red-border)"
            : "none",
      cursor: saving ? "not-allowed" : "pointer",
      fontFamily: "inherit", fontSize: full ? 15 : 13, fontWeight: 700,
      background: saveStatus === "saved"  ? "var(--green-bg)"
                : saveStatus === "error"  ? "var(--red-bg)"
                : "linear-gradient(135deg, var(--accent), var(--accent2))",
      color: saveStatus === "saved"  ? "var(--green)"
           : saveStatus === "error"  ? "var(--red)"
           : "#fff",
      boxShadow: saveStatus ? "none" : "0 0 20px var(--accent-glow)",
      transition: "all 0.2s", opacity: saving ? 0.6 : 1,
      WebkitTapHighlightColor: "transparent", touchAction: "manipulation",
    }}>
      {saving ? "Saving…" : saveStatus === "saved" ? "✓ Saved!" : saveStatus === "error" ? "✗ Failed" : "Save Profile"}
    </button>
  );

  return (
    <div style={{ minHeight: "100vh", paddingBottom: 100, color: "var(--text)" }}>
      <style>{css}</style>

      {/* ── Sticky section nav ── */}
      <div className="p-nav-bar" style={{
        position: "sticky", top: 0, zIndex: 50,
        background: "var(--nav-bg)",
        backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
        borderBottom: "1px solid var(--border)",
        padding: "10px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10,
        transition: "background 0.25s",
      }}>
        <div className="p-nav-links" style={{ display: "flex", gap: 4 }}>
          {[["A","Identity"],["B","Matching"],["C","Domain"],["D","Tools"],["E","Portfolio"],["F","Alerts"]].map(([id, label]) => (
            <a key={id} href={`#sec-${id}`} style={{ fontSize: 11, padding: "4px 10px", borderRadius: 6, textDecoration: "none", color: "var(--text)", opacity: 0.65, fontWeight: 500, whiteSpace: "nowrap" }}>{id}·{label}</a>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginLeft: "auto" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2 }}>
            <span style={{ fontSize: 10, color: "var(--text)", opacity: 0.45 }}>completeness</span>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 80, height: 3, borderRadius: 3, background: "var(--track-bg)" }}>
                <div style={{ height: "100%", width: `${score}%`, borderRadius: 3, background: score > 70 ? "var(--green)" : score > 40 ? "var(--accent)" : "var(--red)", transition: "width 0.4s" }} />
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, color: score > 70 ? "var(--green)" : score > 40 ? "var(--accent2)" : "var(--red)" }}>{score}%</span>
            </div>
          </div>
          <SaveBtn />
        </div>
      </div>

      {/* ── Error banner ── */}
      {errorMsg && (
        <div style={{ background: "var(--red-bg)", border: "1px solid var(--red-border)", borderRadius: 10, padding: "12px 16px", margin: "16px 16px 0", fontSize: 13, color: "var(--red)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>⚠ {errorMsg}</span>
          <button onClick={() => setErrorMsg("")} style={{ background: "none", border: "none", color: "var(--red)", cursor: "pointer", fontSize: 16, padding: 0 }}>×</button>
        </div>
      )}

      <div className="p-main" style={{ maxWidth: 760, margin: "0 auto", padding: "28px 16px 100px", display: "flex", flexDirection: "column", gap: 20 }}>

        {/* A — Identity */}
        <div id="sec-A">
          <SectionCard title="Identity & Overview" subtitle="Your public profile header" icon="👤">
            <div className="p-avatar-row" style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ position: "relative", flexShrink: 0 }}>
                <div style={{ width: 72, height: 72, borderRadius: "50%", background: photoPreview ? "transparent" : "linear-gradient(135deg, var(--accent), var(--accent2))", border: "2px solid rgba(124,108,252,0.4)", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 700, color: "#fff" }}>
                  {photoPreview ? <img src={photoPreview} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : initials(form.fullName || profile?.Name)}
                </div>
                {/* Edit button border matches the page bg so it "cuts in" */}
                <button onClick={() => fileRef.current?.click()} style={{ position: "absolute", bottom: -2, right: -2, width: 24, height: 24, borderRadius: "50%", background: "var(--accent)", border: "2px solid var(--bg)", cursor: "pointer", fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center" }}>✏️</button>
                <input ref={fileRef} type="file" accept="image/*" onChange={e => { const f = e.target.files[0]; if (f) { const r = new FileReader(); r.onloadend = () => setPhotoPreview(r.result); r.readAsDataURL(f); } }} style={{ display: "none" }} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="p-grid">
                  <div>
                    <FieldLabel label="Full Name" required />
                    <TInput value={form.fullName} onChange={set("fullName")} placeholder="e.g. Alex Johnson" />
                  </div>
                  <div>
                    <FieldLabel label="Professional Title" required />
                    <TInput value={form.professionalTitle} onChange={set("professionalTitle")} placeholder="e.g. Full-stack Developer" />
                  </div>
                </div>
              </div>
            </div>
            <div className="p-grid">
              <div>
                <FieldLabel label="City / Country" required hint="Used to filter jobs by location" />
                <TInput value={form.city} onChange={set("city")} placeholder="e.g. Mumbai, India" />
              </div>
              <div>
                <FieldLabel label="Timezone" required />
                <TSelect value={form.timezone} onChange={set("timezone")} options={TIMEZONES} placeholder="Select timezone…" />
              </div>
            </div>
            {form.memberSince && (
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "5px 12px", borderRadius: 8, background: "var(--surface2)", border: "1px solid var(--border)", fontSize: 12 }}>
                <span style={{ color: "var(--text)", opacity: 0.45 }}>Member since</span>
                <span style={{ fontWeight: 600 }}>{new Date(form.memberSince).toLocaleDateString("en-US", { month: "long", year: "numeric" })}</span>
              </div>
            )}
          </SectionCard>
        </div>

        {/* B — Matching */}
        <div id="sec-B">
          <SectionCard title="Primary Matching Fields" subtitle="Maps directly to job filtering — fill these first" icon="🎯">
            <div className="p-grid">
              <div>
                <FieldLabel label="Primary Category" required />
                <TSelect value={form.primaryCategory} onChange={set("primaryCategory")} options={CATEGORIES} placeholder="Select category…" />
              </div>
              <div>
                <FieldLabel label="Experience Level" required />
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, paddingTop: 2 }}>
                  {EXPERIENCE_LEVELS.map(l => <TagPill key={l} label={l} active={form.experienceLevel === l} onClick={() => set("experienceLevel")(l)} />)}
                </div>
              </div>
            </div>

            <div>
              <FieldLabel label="Skills" required hint={`${form.selectedSkills.length} selected — tap to toggle`} />
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {allSkills.map(skill => (
                  <TagPill key={skill.SkillID} label={skill.SkillName}
                    active={form.selectedSkills.includes(skill.SkillID)}
                    onClick={() => toggleArr("selectedSkills")(skill.SkillID)} />
                ))}
              </div>
            </div>

            <div className="p-grid">
              <div>
                <FieldLabel label="Availability" required />
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {AVAILABILITY_OPTIONS.map(a => (
                    <label key={a} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", padding: "8px 12px", borderRadius: 10, border: `1px solid ${form.availability === a ? "rgba(124,108,252,0.4)" : "var(--border)"}`, background: form.availability === a ? "rgba(124,108,252,0.08)" : "transparent", transition: "all 0.15s" }}>
                      <input type="radio" name="avail" checked={form.availability === a} onChange={() => set("availability")(a)} style={{ accentColor: "var(--accent)" }} />
                      <span style={{ fontSize: 13 }}>{a}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <FieldLabel label="Available From" hint="When can you start?" />
                <input type="date" className="input-p" value={form.availabilityStartDate} onChange={e => set("availabilityStartDate")(e.target.value)} style={{ width: "100%", boxSizing: "border-box" }} />
              </div>
            </div>

            <div>
              <FieldLabel label="Preferred Job Type" required />
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {JOB_TYPES.map(t => <TagPill key={t} label={t} active={form.preferredJobTypes.includes(t)} onClick={() => toggleArr("preferredJobTypes")(t)} />)}
              </div>
            </div>

            <div>
              <FieldLabel label="Project Duration" required />
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {PROJECT_DURATIONS.map(d => <TagPill key={d} label={d} active={form.projectDurations.includes(d)} onClick={() => toggleArr("projectDurations")(d)} />)}
              </div>
            </div>

            <div>
              <FieldLabel label="Languages Spoken" required hint="Select and set proficiency" />
              <LanguageSelector value={form.languages} onChange={set("languages")} />
            </div>
          </SectionCard>
        </div>

        {/* C — Domain */}
        <div id="sec-C">
          <SectionCard title="Domain & Industry" subtitle="Specialisation boosts your match score significantly" icon="🏭">
            <div>
              <FieldLabel label="Industry Domains" hint="All industries you've worked in" />
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {INDUSTRY_DOMAINS.map(d => <TagPill key={d} label={d} active={form.industryDomains.includes(d)} onClick={() => toggleArr("industryDomains")(d)} color="#34d399" />)}
              </div>
            </div>
            <div>
              <FieldLabel label="Functional Specialisation" />
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {FUNCTIONAL_SPECS.map(s => <TagPill key={s} label={s} active={form.functionalSpecs.includes(s)} onClick={() => toggleArr("functionalSpecs")(s)} color="#34d399" />)}
              </div>
            </div>
            <div>
              <FieldLabel label="Preferred Client Type" />
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {CLIENT_TYPES.map(c => <TagPill key={c} label={c} active={form.clientTypes.includes(c)} onClick={() => toggleArr("clientTypes")(c)} color="#34d399" />)}
              </div>
            </div>
          </SectionCard>
        </div>

        {/* D — Tools */}
        <div id="sec-D">
          <SectionCard title="Tools & Tech Stack" subtitle="Matches jobs that mention specific tools" icon="🔧">
            <div>
              <FieldLabel label="Tools Used" hint="IDEs, design tools, PM tools" />
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {TOOLS_LIST.map(t => <TagPill key={t} label={t} active={form.tools.includes(t)} onClick={() => toggleArr("tools")(t)} color="#f59e0b" />)}
              </div>
            </div>
            <div className="p-grid">
              <div>
                <FieldLabel label="Cloud Platforms" />
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {CLOUD_PLATFORMS.map(p => <TagPill key={p} label={p} active={form.cloudPlatforms.includes(p)} onClick={() => toggleArr("cloudPlatforms")(p)} color="#f59e0b" />)}
                </div>
              </div>
              <div>
                <FieldLabel label="Version Control" />
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {VERSION_CONTROLS.map(v => <TagPill key={v} label={v} active={form.versionControls.includes(v)} onClick={() => toggleArr("versionControls")(v)} color="#f59e0b" />)}
                </div>
              </div>
            </div>
          </SectionCard>
        </div>

        {/* E — Portfolio */}
        <div id="sec-E">
          <SectionCard title="Portfolio & Credentials" subtitle="Proof of work boosts your match weighting" icon="🏆">
            <div className="p-grid">
              <div>
                <FieldLabel label="Portfolio / Website" />
                <TInput value={form.portfolioUrl} onChange={set("portfolioUrl")} placeholder="https://yoursite.com" />
              </div>
              <div>
                <FieldLabel label="GitHub / GitLab" />
                <TInput value={form.githubUrl} onChange={set("githubUrl")} placeholder="https://github.com/you" />
              </div>
            </div>
            <div>
              <FieldLabel label="LinkedIn" />
              <TInput value={form.linkedinUrl} onChange={set("linkedinUrl")} placeholder="https://linkedin.com/in/you" />
            </div>
            <div>
              <FieldLabel label="Certifications" hint="Type and press Enter to add" />
              <TagInput value={form.certifications} onChange={set("certifications")} suggestions={["AWS Certified","Google Cloud Certified","Meta React Developer","PMP","Scrum Master","MongoDB Associate","HubSpot Marketing","CompTIA Security+"]} placeholder="e.g. AWS Certified…" />
            </div>
            <div>
              <FieldLabel label="Education" />
              <TInput value={form.education} onChange={set("education")} placeholder="e.g. B.Tech CS, IIT Delhi" />
            </div>
            <div>
              <FieldLabel label="Bio / About" hint="Max 500 characters" />
              <div style={{ position: "relative" }}>
                <textarea className="input-p" rows={4} maxLength={500} value={form.bio} onChange={e => set("bio")(e.target.value)} placeholder="Describe your work style, strengths, and niche…" style={{ width: "100%", boxSizing: "border-box" }} />
                <span style={{ position: "absolute", bottom: 10, right: 12, fontSize: 11, color: "var(--text)", opacity: form.bio.length > 450 ? 0.8 : 0.35 }}>{form.bio.length}/500</span>
              </div>
            </div>
          </SectionCard>
        </div>

        {/* F — Alerts */}
        <div id="sec-F">
          <SectionCard title="Job Alert Preferences" subtitle="Highest impact on recommendation quality" icon="🔔">
            <div>
              <FieldLabel label="Preferred Platforms" hint="Only show jobs from these" />
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {PLATFORMS.map(p => <TagPill key={p} label={p} active={form.preferredPlatforms.includes(p)} onClick={() => toggleArr("preferredPlatforms")(p)} color="#ec4899" />)}
              </div>
            </div>

            <div style={{ background: "var(--red-bg)", border: "1px solid var(--red-border)", borderRadius: 12, padding: "14px 16px" }}>
              <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 4, color: "var(--red)", marginTop: 0 }}>⚡ Exclude Keywords — High Value</p>
              <p style={{ fontSize: 12, color: "var(--text)", opacity: 0.65, marginBottom: 10, marginTop: 0 }}>Exclude "WordPress" or "PHP" to remove 30–50% of irrelevant listings instantly.</p>
              <TagInput value={form.excludeKeywords} onChange={set("excludeKeywords")} suggestions={["PHP","WordPress","Magento","data entry","cold calling","SEO only","Shopify","jQuery","Bootstrap"]} placeholder="e.g. WordPress, PHP…" />
            </div>

            <div>
              <FieldLabel label="Include Keywords" hint="Prioritise jobs with these keywords" />
              <TagInput value={form.includeKeywords} onChange={set("includeKeywords")} suggestions={["Next.js","TypeScript","React","startup","equity","remote-first","fintech","AI","blockchain"]} placeholder="e.g. Next.js, startup…" />
            </div>

            <div>
              <FieldLabel label="Minimum Project Budget" hint="Jobs below this are hidden" />
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ color: "var(--text)", opacity: 0.45 }}>$</span>
                <input type="number" className="input-p" placeholder="e.g. 500" value={form.minProjectBudget} onChange={e => set("minProjectBudget")(e.target.value)} style={{ flex: 1 }} min={0} />
                <span style={{ fontSize: 12, color: "var(--text)", opacity: 0.45 }}>USD</span>
              </div>
            </div>

            <div className="p-grid">
              <div>
                <FieldLabel label="Alert Frequency" />
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {ALERT_FREQUENCIES.map(f => (
                    <label key={f} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", padding: "7px 12px", borderRadius: 10, border: `1px solid ${form.alertFrequency === f ? "rgba(236,72,153,0.4)" : "var(--border)"}`, background: form.alertFrequency === f ? "rgba(236,72,153,0.08)" : "transparent" }}>
                      <input type="radio" name="alertFreq" checked={form.alertFrequency === f} onChange={() => set("alertFrequency")(f)} style={{ accentColor: "#ec4899" }} />
                      <span style={{ fontSize: 13 }}>{f}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <FieldLabel label="Alert Channel" />
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {ALERT_CHANNELS.map(c => {
                    const disabled = c.includes("coming soon");
                    return (
                      <label key={c} style={{ display: "flex", alignItems: "center", gap: 10, cursor: disabled ? "default" : "pointer", padding: "7px 12px", borderRadius: 10, border: `1px solid ${form.alertChannels.includes(c) ? "rgba(236,72,153,0.4)" : "var(--border)"}`, background: form.alertChannels.includes(c) ? "rgba(236,72,153,0.08)" : "transparent", opacity: disabled ? 0.4 : 1 }}>
                        <input type="checkbox" checked={form.alertChannels.includes(c)} onChange={() => !disabled && toggleArr("alertChannels")(c)} style={{ accentColor: "#ec4899" }} disabled={disabled} />
                        <span style={{ fontSize: 13 }}>{c}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </SectionCard>
        </div>

        <SaveBtn full />
      </div>

      {/* Mobile sticky save bar */}
      <div className="p-save-sticky" style={{
        position: "fixed", bottom: 0, left: 0, right: 0, padding: "12px 16px",
        background: "var(--nav-bg)",
        borderTop: "1px solid var(--border)",
        backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
        zIndex: 100,
      }}>
        <SaveBtn full />
      </div>
    </div>
  );
}
