const router = require("express").Router();
const User = require("../models/User");
const auth = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");

router.get("/", auth, adminOnly, async (req, res) => {
  const users = await User.find({ companyNumber: { $ne: null } }).select("name employeeId companyNumber role status");
  res.json({ ok: true, numbers: users });
});

router.post("/assign", auth, adminOnly, async (req, res) => {
  const { userId, companyNumber } = req.body;
  await User.findByIdAndUpdate(userId, { companyNumber });
  res.json({ ok: true });
});

module.exports = router;
