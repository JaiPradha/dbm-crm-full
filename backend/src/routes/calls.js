const router = require("express").Router();
const Call = require("../models/Call");
const auth = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");

router.get("/", auth, async (req, res) => {
  try {
    const { telecallerId, status, startDate, endDate, page = 1, limit = 50 } = req.query;
    let filter = {};
    if (req.user.role === "telecaller") filter.telecallerId = req.user.id;
    else if (telecallerId) filter.telecallerId = telecallerId;
    if (status) filter.status = status;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    const calls = await Call.find(filter).sort("-createdAt").limit(parseInt(limit)).skip((page - 1) * limit).populate("telecallerId", "name employeeId");
    const total = await Call.countDocuments(filter);
    res.json({ ok: true, calls, total });
  } catch (err) { res.status(500).json({ ok: false, error: err.message }); }
});

router.get("/stats", auth, async (req, res) => {
  try {
    const filter = req.user.role === "telecaller" ? { telecallerId: req.user.id } : {};
    const today = new Date(); today.setHours(0,0,0,0);
    const [total, answered, missed, rejected, withRecording, todayCalls] = await Promise.all([
      Call.countDocuments(filter),
      Call.countDocuments({ ...filter, status: "answered" }),
      Call.countDocuments({ ...filter, status: "missed" }),
      Call.countDocuments({ ...filter, status: "rejected" }),
      Call.countDocuments({ ...filter, recordingUrl: { $ne: null } }),
      Call.countDocuments({ ...filter, createdAt: { $gte: today } })
    ]);
    const durationResult = await Call.aggregate([{ $match: { ...filter, status: "answered" } }, { $group: { _id: null, total: { $sum: "$duration" } } }]);
    const totalDuration = durationResult[0]?.total || 0;
    res.json({ ok: true, stats: { total, answered, missed, rejected, withRecording, todayCalls, totalDuration } });
  } catch (err) { res.status(500).json({ ok: false, error: err.message }); }
});

router.get("/recordings", auth, adminOnly, async (req, res) => {
  const calls = await Call.find({ recordingUrl: { $ne: null } }).sort("-createdAt").limit(100).populate("telecallerId", "name");
  res.json({ ok: true, recordings: calls });
});

router.patch("/:id/notes", auth, async (req, res) => {
  const call = await Call.findByIdAndUpdate(req.params.id, { notes: req.body.notes }, { new: true });
  res.json({ ok: true, call });
});

router.delete("/:id", auth, adminOnly, async (req, res) => {
  await Call.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
