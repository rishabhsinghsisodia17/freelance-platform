const express = require("express");
const router = express.Router();
const { getProfile, updateProfile, getAllSkills, updateSkills } = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/profile", authMiddleware, getProfile);
router.put("/profile", authMiddleware, updateProfile);
router.get("/skills/all", authMiddleware, getAllSkills);
router.post("/skills", authMiddleware, updateSkills);

module.exports = router;
