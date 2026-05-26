const pool = require("../config/db");

const getUserID = async (email) => {
  const [rows] = await pool.query("SELECT UserID FROM Users WHERE Email = ?", [email]);
  if (rows.length === 0) throw new Error("User not found");
  return rows[0].UserID;
};

function calcMatchScore(lead, user, userSkillNames) {
  let score = 0;
  const leadStack = (lead.TechStack || "").toLowerCase();
  const matched = userSkillNames.filter(s => leadStack.includes(s.toLowerCase()));
  score += Math.min(60, matched.length * 15);
  const titleLower = (lead.Title || "").toLowerCase();
  const category = (user.PrimaryCategory || "").toLowerCase();
  if (category && titleLower.includes(category.split(" ")[0])) score += 20;
  const exp = (user.ExperienceLevel || "").toLowerCase();
  if (exp === "entry"  && (titleLower.includes("junior") || titleLower.includes("entry"))) score += 20;
  if (exp === "mid"    && (titleLower.includes("mid") || titleLower.includes("intermediate"))) score += 20;
  if (exp === "senior" && titleLower.includes("senior")) score += 20;
  if (exp === "expert" && (titleLower.includes("lead") || titleLower.includes("architect"))) score += 20;
  return Math.min(100, score);
}

// GET /api/leads — excludes saved AND skipped
const getLeads = async (req, res) => {
  try {
    const userID = await getUserID(req.user.email);
    const [leads] = await pool.query(
      `SELECT LeadID, Title, Summary, Budget, TechStack, Source, SourceURL, CreatedAt
       FROM Leads
       WHERE LeadID NOT IN (SELECT LeadID FROM SavedLeads WHERE UserID = ?)
         AND LeadID NOT IN (SELECT LeadID FROM SkippedLeads WHERE UserID = ?)
       ORDER BY CreatedAt DESC`,
      [userID, userID]
    );
    const [userRows] = await pool.query("SELECT * FROM Users WHERE UserID = ?", [userID]);
    const user = userRows[0] || {};
    const [skillRows] = await pool.query(
      `SELECT s.SkillName FROM Skills s JOIN UserSkills us ON s.SkillID = us.SkillID WHERE us.UserID = ?`, [userID]
    );
    const userSkillNames = skillRows.map(s => s.SkillName);
    const scored = leads.map(lead => ({ ...lead, matchScore: calcMatchScore(lead, user, userSkillNames) }));
    scored.sort((a, b) => b.matchScore - a.matchScore);
    res.json({ success: true, leads: scored });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Failed to fetch leads" });
  }
};

// GET /api/leads/all
const getAllLeads = async (req, res) => {
  try {
    const userID = await getUserID(req.user.email);
    const [leads] = await pool.query(
      `SELECT l.LeadID, l.Title, l.Summary, l.Budget, l.TechStack, l.Source, l.SourceURL, l.CreatedAt,
              CASE WHEN sl.SavedID IS NOT NULL THEN true ELSE false END AS isSaved
       FROM Leads l
       LEFT JOIN SavedLeads sl ON l.LeadID = sl.LeadID AND sl.UserID = ?
       ORDER BY l.CreatedAt DESC`,
      [userID]
    );
    res.json({ success: true, leads });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Failed to fetch leads" });
  }
};

// GET /api/leads/saved
const getSavedLeads = async (req, res) => {
  try {
    const userID = await getUserID(req.user.email);
    const [leads] = await pool.query(
      `SELECT l.LeadID, l.Title, l.Summary, l.Budget, l.TechStack, l.Source, l.SourceURL, l.CreatedAt,
              sl.ProposalStatus, sl.SavedAt, sl.Proposal
       FROM Leads l
       JOIN SavedLeads sl ON l.LeadID = sl.LeadID
       WHERE sl.UserID = ?
       ORDER BY sl.SavedAt DESC`,
      [userID]
    );
    res.json({ success: true, leads });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Failed to fetch saved leads" });
  }
};

// GET /api/leads/:id
const getLeadById = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT LeadID, Title, Summary, Budget, TechStack, Source, SourceURL, CreatedAt FROM Leads WHERE LeadID = ?",
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: "Lead not found" });
    res.json({ success: true, lead: rows[0] });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Failed to fetch lead" });
  }
};

// POST /api/leads/save
const saveLead = async (req, res) => {
  try {
    const userID = await getUserID(req.user.email);
    const { leadID } = req.body;
    const [existing] = await pool.query("SELECT SavedID FROM SavedLeads WHERE UserID = ? AND LeadID = ?", [userID, leadID]);
    if (existing.length > 0) return res.json({ success: true, message: "Already saved" });
    await pool.query("INSERT INTO SavedLeads (UserID, LeadID, ProposalStatus) VALUES (?, ?, 'pending')", [userID, leadID]);
    res.json({ success: true, message: "Lead saved" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Failed to save lead" });
  }
};

// POST /api/leads/unsave
const unsaveLead = async (req, res) => {
  try {
    const userID = await getUserID(req.user.email);
    const { leadID } = req.body;
    await pool.query("DELETE FROM SavedLeads WHERE UserID = ? AND LeadID = ?", [userID, leadID]);
    res.json({ success: true, message: "Lead unsaved" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Failed to unsave lead" });
  }
};

// POST /api/leads/swipe — saves OR skips, both persisted
const swipeLead = async (req, res) => {
  try {
    const { direction, leadID } = req.body;
    const userID = await getUserID(req.user.email);
    if (direction === "right") {
      const [existing] = await pool.query("SELECT SavedID FROM SavedLeads WHERE UserID = ? AND LeadID = ?", [userID, leadID]);
      if (existing.length === 0) {
        await pool.query("INSERT INTO SavedLeads (UserID, LeadID, ProposalStatus) VALUES (?, ?, 'pending')", [userID, leadID]);
      }
      return res.json({ success: true, message: "Lead saved" });
    }
    // direction === "left" — record skip
    await pool.query(
      "INSERT IGNORE INTO SkippedLeads (UserID, LeadID) VALUES (?, ?)",
      [userID, leadID]
    );
    res.json({ success: true, message: "Lead skipped" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Swipe failed" });
  }
};

// POST /api/leads/skip/clear — lets user reset skipped leads
const clearSkipped = async (req, res) => {
  try {
    const userID = await getUserID(req.user.email);
    await pool.query("DELETE FROM SkippedLeads WHERE UserID = ?", [userID]);
    res.json({ success: true, message: "Skipped leads cleared" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Failed to clear skipped leads" });
  }
};

// PATCH /api/leads/status
const updateProposalStatus = async (req, res) => {
  try {
    const userID = await getUserID(req.user.email);
    const { leadID, status } = req.body;
    const allowed = ["pending", "sent", "interviewing", "rejected", "won"];
    if (!allowed.includes(status)) return res.status(400).json({ success: false, message: "Invalid status" });
    await pool.query("UPDATE SavedLeads SET ProposalStatus = ? WHERE UserID = ? AND LeadID = ?", [status, userID, leadID]);
    res.json({ success: true, message: "Status updated" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Failed to update status" });
  }
};

// PATCH /api/leads/proposal
const saveProposal = async (req, res) => {
  try {
    const userID = await getUserID(req.user.email);
    const { leadID, proposal } = req.body;
    await pool.query("UPDATE SavedLeads SET Proposal = ? WHERE UserID = ? AND LeadID = ?", [proposal, userID, leadID]);
    res.json({ success: true, message: "Proposal saved" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Failed to save proposal" });
  }
};

// POST /api/leads/add
const addLead = async (req, res) => {
  try {
    const { title, description, summary, budget, techStack, source, sourceURL, clientEmail } = req.body;
    const [duplicate] = await pool.query("SELECT LeadID FROM Leads WHERE Title = ? AND Source = ?", [title, source]);
    if (duplicate.length > 0) {
      return res.status(409).json({ success: false, message: "Duplicate lead", existingLeadID: duplicate[0].LeadID });
    }
    await pool.query(
      `INSERT INTO Leads (Title, Description, Summary, Budget, TechStack, Source, SourceURL, ClientEmail) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, description, summary, budget, techStack, source, sourceURL, clientEmail]
    );
    res.json({ success: true, message: "Lead added" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Failed to add lead" });
  }
};

module.exports = {
  getLeads, getAllLeads, getLeadById,
  saveLead, unsaveLead, swipeLead,
  getSavedLeads, addLead, updateProposalStatus,
  saveProposal, clearSkipped,
};
