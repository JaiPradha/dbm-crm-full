const router = require("express").Router();
const Payment = require("../models/Payment");
const Company = require("../models/Company");
const Candidate = require("../models/Candidate");
const auth = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");

// Revenue dashboard stats
router.get("/stats", auth, adminOnly, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const filter = {};
    if (startDate || endDate) {
      filter.paymentDate = {};
      if (startDate) filter.paymentDate.$gte = new Date(startDate);
      if (endDate) filter.paymentDate.$lte = new Date(endDate);
    }

    const payments = await Payment.find(filter);
    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
    const totalPayments = payments.length;

    // Company-wise revenue
    const companyRevenue = await Payment.aggregate([
      { $match: filter },
      { $group: { _id: "$companyId", companyName: { $first: "$companyName" }, total: { $sum: "$amount" }, count: { $sum: 1 } } },
      { $sort: { total: -1 } }
    ]);

    // Monthly revenue
    const monthly = await Payment.aggregate([
      { $group: { _id: { year: { $year: "$paymentDate" }, month: { $month: "$paymentDate" } }, total: { $sum: "$amount" }, count: { $sum: 1 } } },
      { $sort: { "_id.year": -1, "_id.month": -1 } },
      { $limit: 12 }
    ]);

    res.json({ ok: true, stats: { totalRevenue, totalPayments, companyRevenue, monthly } });
  } catch (err) { res.status(500).json({ ok: false, error: err.message }); }
});

// All payments
router.get("/payments", auth, adminOnly, async (req, res) => {
  try {
    const payments = await Payment.find().sort("-createdAt").limit(100).populate("candidateId", "name").populate("companyId", "name");
    res.json({ ok: true, payments });
  } catch (err) { res.status(500).json({ ok: false, error: err.message }); }
});

module.exports = router;
