const router = require("express").Router();
const Lead = require("../models/Lead");
const auth = require("../middleware/auth");

router.get("/", auth, async (req, res) => {
  try {
    const filter = req.user.role === "telecaller" ? { assignedTo: req.user.id } : {};
    const { status, source, search } = req.query;
    if (status) filter.status = status;
    if (source) filter.source = source;
    if (search) filter.$or = [{ name: new RegExp(search, "i") }, { phone: new RegExp(search, "i") }];
    const leads = await Lead.find(filter).sort("-createdAt").populate("assignedTo", "name employeeId").populate("assignedBy", "name");
    res.json({ ok: true, leads });
  } catch (err) { res.status(500).json({ ok: false, error: err.message }); }
});

router.post("/", auth, async (req, res) => {
  try {
    const lead = await Lead.create({ ...req.body, assignedBy: req.user.id });
    res.json({ ok: true, lead });
  } catch (err) { res.status(400).json({ ok: false, error: err.message }); }
});

router.patch("/:id", auth, async (req, res) => {
  const lead = await Lead.findByIdAndUpdate(req.params.id, { ...req.body, updatedAt: new Date() }, { new: true }).populate("assignedTo", "name employeeId");
  res.json({ ok: true, lead });
});

router.delete("/:id", auth, async (req, res) => {
  await Lead.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

router.get("/stats", auth, async (req, res) => {
  const filter = req.user.role === "telecaller" ? { assignedTo: req.user.id } : {};
  const [total, assigned, converted, pending] = await Promise.all([
    Lead.countDocuments(filter),
    Lead.countDocuments({ ...filter, status: "assigned" }),
    Lead.countDocuments({ ...filter, status: "converted" }),
    Lead.countDocuments({ ...filter, status: "new" })
  ]);
  res.json({ ok: true, stats: { total, assigned, converted, pending } });
});

module.exports = router;
