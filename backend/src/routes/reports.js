const router = require("express").Router();
const Call = require("../models/Call");
const User = require("../models/User");
const auth = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");

async function getReportData(startDate, endDate) {
  const telecallers = await User.find({ role: "telecaller", status: "active" });
  const data = await Promise.all(telecallers.map(async (t) => {
    const filter = { telecallerId: t._id, createdAt: { $gte: startDate, $lte: endDate } };
    const [total, answered, missed, rejected] = await Promise.all([
      Call.countDocuments(filter),
      Call.countDocuments({ ...filter, status: "answered" }),
      Call.countDocuments({ ...filter, status: "missed" }),
      Call.countDocuments({ ...filter, status: "rejected" })
    ]);
    const durResult = await Call.aggregate([{ $match: { ...filter, status: "answered" } }, { $group: { _id: null, total: { $sum: "$duration" } } }]);
    const totalDuration = durResult[0]?.total || 0;
    const productivity = total > 0 ? Math.round((answered / total) * 100) : 0;
    return { name: t.name, employeeId: t.employeeId, companyNumber: t.companyNumber, total, answered, missed, rejected, totalDuration, productivity };
  }));
  return data;
}

router.get("/daily", auth, adminOnly, async (req, res) => {
  const start = new Date(); start.setHours(0,0,0,0);
  const end = new Date(); end.setHours(23,59,59,999);
  const data = await getReportData(start, end);
  res.json({ ok: true, report: data, period: "daily", date: start.toDateString() });
});

router.get("/weekly", auth, adminOnly, async (req, res) => {
  const end = new Date();
  const start = new Date(); start.setDate(start.getDate() - 7);
  const data = await getReportData(start, end);
  res.json({ ok: true, report: data, period: "weekly" });
});

router.get("/monthly", auth, adminOnly, async (req, res) => {
  const end = new Date();
  const start = new Date(); start.setDate(1); start.setHours(0,0,0,0);
  const data = await getReportData(start, end);
  res.json({ ok: true, report: data, period: "monthly" });
});

module.exports = router;
