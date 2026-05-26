const pool = require("../config/db");

const generateProposalMessage = async (req, res) => {
  try {
    const { lead } = req.body;
    const { email } = req.user;

    const [userRows] = await pool.query("SELECT * FROM Users WHERE Email = ?", [email]);
    if (userRows.length === 0) return res.status(404).json({ success: false, message: "User not found" });
    const p = userRows[0];

    const parse = (val) => { try { return val ? JSON.parse(val) : []; } catch { return []; } };

    const [skillRows] = await pool.query(
      `SELECT s.SkillName FROM Skills s
       JOIN UserSkills us ON s.SkillID = us.SkillID
       WHERE us.UserID = ?`, [p.UserID]
    );

    const skills         = skillRows.map(s => s.SkillName).join(", ") || "various technologies";
    const name           = p.FullName || p.Name || "I";
    const bio            = p.Bio || "Experienced developer";
    const experience     = p.ExperienceLevel || p.Experience || "several years";
    const portfolio      = p.Portfolio || "";
    const github         = p.GitHubURL || "";
    const tools          = parse(p.Tools).join(", ");
    const certifications = parse(p.Certifications).join(", ");
    const languages      = parse(p.Languages).map(l => l.language || l).join(", ");

    const prompt = `You are a professional freelance proposal writer. Write a short, warm, human-sounding outreach message.

Job Details:
- Title: ${lead.Title}
- Summary: ${lead.Summary || ""}
- Budget: ${lead.Budget || "Not specified"}
- Tech Stack: ${lead.TechStack || "Not specified"}
- Platform: ${lead.Source}

Freelancer Profile:
- Name: ${name}
- Bio: ${bio}
- Experience: ${experience}
- Skills: ${skills}
${tools ? `- Tools: ${tools}` : ""}
${certifications ? `- Certifications: ${certifications}` : ""}
${languages ? `- Languages: ${languages}` : ""}
${portfolio ? `- Portfolio: ${portfolio}` : ""}
${github ? `- GitHub: ${github}` : ""}

Instructions:
- 4 to 6 sentences only
- Open with genuine interest in this specific project (mention the title)
- Highlight 1-2 skills that directly match the job tech stack
- End with a clear, friendly call to action
- Sound human and warm, not a template
- Do NOT include a subject line or greeting like "Dear Hiring Manager"
- Return only the message text, nothing else`;

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 400,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      console.error("Groq error:", err);
      return res.status(500).json({ success: false, message: err?.error?.message || "Groq API error" });
    }

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content || "";

    if (!text) return res.status(500).json({ success: false, message: "Empty response from Groq" });

    res.json({ success: true, message: text.trim() });
  } catch (e) {
    console.error("AI error:", e);
    res.status(500).json({ success: false, message: "Failed to generate proposal" });
  }
};

module.exports = { generateProposalMessage };
