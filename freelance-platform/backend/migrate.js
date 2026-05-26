// run: node migrate.js
require("dotenv").config();
const mysql = require("mysql2/promise");

async function addColumnIfMissing(conn, table, column, definition) {
  const [rows] = await conn.query(
    `SELECT COUNT(*) as cnt FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [process.env.DB_NAME, table, column]
  );
  if (rows[0].cnt === 0) {
    await conn.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`);
    console.log(`  + ${table}.${column}`);
  } else {
    console.log(`  ✓ ${table}.${column} already exists`);
  }
}

async function migrate() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST, user: process.env.DB_USER,
    password: process.env.DB_PASSWORD, database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306,
  });
  console.log("Connected. Running migrations…\n");

  // SavedLeads.Proposal column
  console.log("SavedLeads table:");
  await addColumnIfMissing(conn, "SavedLeads", "Proposal", "TEXT");

  // SkippedLeads table for skip memory
  console.log("\nSkippedLeads table:");
  await conn.query(`
    CREATE TABLE IF NOT EXISTS SkippedLeads (
      SkipID   INT PRIMARY KEY AUTO_INCREMENT,
      UserID   INT NOT NULL,
      LeadID   INT NOT NULL,
      SkippedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY unique_skip (UserID, LeadID),
      FOREIGN KEY (UserID) REFERENCES Users(UserID),
      FOREIGN KEY (LeadID) REFERENCES Leads(LeadID)
    )
  `);
  console.log("  ✓ SkippedLeads ready");

  await conn.end();
  console.log("\nMigration complete!");
}
migrate().catch(console.error);
