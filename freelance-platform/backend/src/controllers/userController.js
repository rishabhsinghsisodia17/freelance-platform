const pool = require("../config/db");

// GET /api/users/profile
const getProfile = async (req, res) => {
  try {
    const { email } = req.user;

    const [userRows] = await pool.query("SELECT * FROM Users WHERE Email = ?", [email]);
    if (userRows.length === 0) return res.status(404).json({ success: false, message: "User not found" });

    const user = userRows[0];

    const [skills] = await pool.query(
      `SELECT s.SkillID, s.SkillName FROM Skills s
       JOIN UserSkills us ON s.SkillID = us.SkillID
       WHERE us.UserID = ?`,
      [user.UserID]
    );

    res.json({ success: true, user: { ...user, skills } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Failed to fetch profile" });
  }
};

// PUT /api/users/profile
const updateProfile = async (req, res) => {
  try {
    const { email } = req.user;
    const {
      bio, experience, portfolio,
      fullName, professionalTitle, city, timezone,
      githubUrl, linkedinUrl, education,
      primaryCategory, experienceLevel, availability, availabilityStartDate,
      preferredJobTypes, projectDurations, languages,
      industryDomains, functionalSpecs, clientTypes,
      tools, cloudPlatforms, versionControls,
      certifications, preferredPlatforms,
      excludeKeywords, includeKeywords,
      minProjectBudget, alertFrequency, alertChannels,
    } = req.body;

    await pool.query(
      `UPDATE Users SET
        Bio = ?,
        Experience = ?,
        Portfolio = ?,
        FullName = ?,
        ProfessionalTitle = ?,
        City = ?,
        Timezone = ?,
        GitHubURL = ?,
        LinkedInURL = ?,
        Education = ?,
        PrimaryCategory = ?,
        ExperienceLevel = ?,
        Availability = ?,
        AvailabilityStartDate = ?,
        PreferredJobTypes = ?,
        ProjectDurations = ?,
        Languages = ?,
        IndustryDomains = ?,
        FunctionalSpecs = ?,
        ClientTypes = ?,
        Tools = ?,
        CloudPlatforms = ?,
        VersionControls = ?,
        Certifications = ?,
        PreferredPlatforms = ?,
        ExcludeKeywords = ?,
        IncludeKeywords = ?,
        MinProjectBudget = ?,
        AlertFrequency = ?,
        AlertChannels = ?
      WHERE Email = ?`,
      [
        bio ?? null,
        experience ?? null,
        portfolio ?? null,
        fullName ?? null,
        professionalTitle ?? null,
        city ?? null,
        timezone ?? null,
        githubUrl ?? null,
        linkedinUrl ?? null,
        education ?? null,
        primaryCategory ?? null,
        experienceLevel ?? null,
        availability ?? null,
        availabilityStartDate ?? null,
        preferredJobTypes ? JSON.stringify(preferredJobTypes) : null,
        projectDurations ? JSON.stringify(projectDurations) : null,
        languages ? JSON.stringify(languages) : null,
        industryDomains ? JSON.stringify(industryDomains) : null,
        functionalSpecs ? JSON.stringify(functionalSpecs) : null,
        clientTypes ? JSON.stringify(clientTypes) : null,
        tools ? JSON.stringify(tools) : null,
        cloudPlatforms ? JSON.stringify(cloudPlatforms) : null,
        versionControls ? JSON.stringify(versionControls) : null,
        certifications ? JSON.stringify(certifications) : null,
        preferredPlatforms ? JSON.stringify(preferredPlatforms) : null,
        excludeKeywords ? JSON.stringify(excludeKeywords) : null,
        includeKeywords ? JSON.stringify(includeKeywords) : null,
        minProjectBudget ?? null,
        alertFrequency ?? null,
        alertChannels ? JSON.stringify(alertChannels) : null,
        email,
      ]
    );

    res.json({ success: true, message: "Profile updated" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Failed to update profile" });
  }
};

// GET /api/users/skills/all
const getAllSkills = async (req, res) => {
  try {
    const [skills] = await pool.query("SELECT * FROM Skills ORDER BY SkillName");
    res.json({ success: true, skills });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Failed to fetch skills" });
  }
};

// POST /api/users/skills — replace all user skills
const updateSkills = async (req, res) => {
  try {
    const { email } = req.user;
    const { skillIDs } = req.body;

    const [userRows] = await pool.query("SELECT UserID FROM Users WHERE Email = ?", [email]);
    if (userRows.length === 0) return res.status(404).json({ success: false, message: "User not found" });
    const userID = userRows[0].UserID;

    await pool.query("DELETE FROM UserSkills WHERE UserID = ?", [userID]);

    if (skillIDs && skillIDs.length > 0) {
      const values = skillIDs.map((id) => [userID, id]);
      await pool.query("INSERT INTO UserSkills (UserID, SkillID) VALUES ?", [values]);
    }

    res.json({ success: true, message: "Skills updated" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Failed to update skills" });
  }
};

module.exports = { getProfile, updateProfile, getAllSkills, updateSkills };
