const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

require("./config/db");
const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json());

const authRoutes = require("./routes/authRoutes");
const leadRoutes = require("./routes/leadRoutes");
const userRoutes = require("./routes/userRoutes");
const aiRoutes   = require("./routes/aiRoutes");

app.use("/api/auth",  authRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/users", userRoutes);
app.use("/api/ai",    aiRoutes);

// Manual trigger — POST /api/fetch-jobs (no auth, internal use only)
const { fetchAllJobs, startScheduler } = require("./services/jobFetcher");
app.post("/api/fetch-jobs", async (req, res) => {
  try {
    const total = await fetchAllJobs();
    res.json({ success: true, inserted: total });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

app.get("/", (req, res) => res.send("Backend Running"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  startScheduler(); // start auto-fetching every 6 hours
});
