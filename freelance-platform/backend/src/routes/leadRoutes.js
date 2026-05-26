const express = require("express");
const router = express.Router();
const {
  getLeads, getAllLeads, getLeadById,
  saveLead, unsaveLead, swipeLead,
  getSavedLeads, addLead, updateProposalStatus,
  saveProposal, clearSkipped,
} = require("../controllers/leadController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/",            authMiddleware, getLeads);
router.get("/all",         authMiddleware, getAllLeads);
router.get("/saved",       authMiddleware, getSavedLeads);
router.get("/:id",         authMiddleware, getLeadById);
router.post("/save",       authMiddleware, saveLead);
router.post("/unsave",     authMiddleware, unsaveLead);
router.post("/swipe",      authMiddleware, swipeLead);
router.post("/add",        authMiddleware, addLead);
router.post("/skip/clear", authMiddleware, clearSkipped);
router.patch("/status",    authMiddleware, updateProposalStatus);
router.patch("/proposal",  authMiddleware, saveProposal);

module.exports = router;
