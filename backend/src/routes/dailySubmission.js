const router = require("express").Router();
const DailySubmission = require("../models/DailySubmission");
const User = require("../models/User");
const auth = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");

// Check if today's submission is done (used by frontend to block logout)
router.get("/status", auth, async (req, res) => {
  try {
    if (req.user.role !== "meta_worker") return res.json({ ok: true, submitted: true });
    const today = new Date().toISOString().split("T")[0];
    const existing = await DailySubmission.findOne({ metaWorkerId: req.user.id, date: today });
    res.json({ ok: true, submitted: !!existing, submission: existing || null });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Submit daily report
router.post("/submit", auth, async (req, res) => {
  try {
    if (req.user.role !== "meta_worker") return res.status(403).json({ ok: false, error: "Only meta workers can submit" });
    const today = new Date().toISOString().split("T")[0];
    const existing = await DailySubmission.findOne({ metaWorkerId: req.user.id, date: today });
    if (existing) return res.status(400).json({ ok: false, error: "Already submitted for today" });

    const { submissions, noLeadsReason } = req.body;
    const totalLeads = submissions?.reduce((sum, s) => sum + (parseInt(s.leadsAssigned) || 0), 0) || 0;

    if (totalLeads === 0 && !noLeadsReason) {
      return res.status(400).json({ ok: false, error: "If no leads assigned, a reason is mandatory" });
    }

    const submission = await DailySubmission.create({
      metaWorkerId: req.user.id,
      metaWorkerName: req.user.name,
      date: today,
      submissions: submissions || [],
      noLeadsReason: noLeadsReason || null,
      totalLeads,
      status: "submitted"
    });

    res.json({ ok: true, submission, message: "Daily report submitted successfully!" });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Admin: get all submissions
router.get("/", auth, adminOnly, async (req, res) => {
  try {
    const { date } = req.query;
    const filter = date ? { date } : {};
    const submissions = await DailySubmission.find(filter).sort("-createdAt").limit(100).populate("metaWorkerId", "name employeeId");
    
    // Also get meta workers who haven't submitted today
    const today = new Date().toISOString().split("T")[0];
    const metaWorkers = await User.find({ role: "meta_worker", status: "active" });
    const submittedIds = submissions.filter(s => s.date === today).map(s => s.metaWorkerId?._id?.toString() || s.metaWorkerId?.toString());
    const pending = metaWorkers.filter(m => !submittedIds.includes(m._id.toString()));

    res.json({ ok: true, submissions, pending });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Get telecallers list for submission form
router.get("/telecallers", auth, async (req, res) => {
  try {
    const telecallers = await User.find({ role: "telecaller", status: "active" }).select("name employeeId companyNumber");
    res.json({ ok: true, telecallers });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

module.exports = router;
