require("dotenv").config();
const mysql = require("mysql2/promise");

async function fix() {
  const conn = await mysql.createConnection({
    host:     process.env.DB_HOST,
    user:     process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port:     process.env.DB_PORT || 3306,
  });

  const [rows] = await conn.query("SELECT LeadID, Summary, Description FROM Leads");
  console.log(`Fixing ${rows.length} leads…`);

  const clean = (s = "") => s
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ").replace(/&quot;/g, '"')
    .replace(/&#\d+;/g, "").replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ").trim();

  let fixed = 0;
  for (const r of rows) {
    const s = clean(r.Summary || "").slice(0, 400);
    const d = clean(r.Description || "").slice(0, 2000);
    await conn.query("UPDATE Leads SET Summary=?, Description=? WHERE LeadID=?", [s, d, r.LeadID]);
    fixed++;
    if (fixed % 100 === 0) console.log(`  ${fixed}/${rows.length} done…`);
  }

  await conn.end();
  console.log(`✓ Fixed ${fixed} leads — all HTML tags removed!`);
}

fix().catch(console.error);
