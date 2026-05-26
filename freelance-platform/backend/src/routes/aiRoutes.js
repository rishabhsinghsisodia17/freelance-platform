const express = require("express");
const router = express.Router();
const { generateProposalMessage } = require("../controllers/aiController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/generate", authMiddleware, generateProposalMessage);

module.exports = router;
