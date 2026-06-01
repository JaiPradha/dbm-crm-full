const router = require("express").Router();
const Leave = require("../models/Leave");
const auth = require("../middleware/auth");

router.get("/", auth, async (req, res) => {
  const filter = req.user.role !== "admin" ? { userId: req.user.id } : {};
  const leaves = await Leave.find(filter).sort("-createdAt").populate("userId", "name employeeId").populate("approvedBy", "name");
  res.json({ ok: true, leaves });
});

router.post("/", auth, async (req, res) => {
  try {
    const leave = await Leave.create({ ...req.body, userId: req.user.id });
    res.json({ ok: true, leave });
  } catch (err) { res.status(400).json({ ok: false, error: err.message }); }
});

router.patch("/:id", auth, async (req, res) => {
  const leave = await Leave.findByIdAndUpdate(req.params.id, { ...req.body, approvedBy: req.user.id }, { new: true });
  res.json({ ok: true, leave });
});

module.exports = router;
