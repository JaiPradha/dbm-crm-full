const router = require("express").Router();
const Company = require("../models/Company");
const auth = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");

router.get("/", auth, async (req, res) => {
  try {
    const { search, status } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search) filter.name = new RegExp(search, "i");
    const companies = await Company.find(filter).sort("-createdAt");
    res.json({ ok: true, companies });
  } catch (err) { res.status(500).json({ ok: false, error: err.message }); }
});

router.post("/", auth, adminOnly, async (req, res) => {
  try {
    const company = await Company.create({ ...req.body, createdBy: req.user.id });
    res.json({ ok: true, company });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ ok: false, error: "Company name already exists" });
    res.status(400).json({ ok: false, error: err.message });
  }
});

router.patch("/:id", auth, adminOnly, async (req, res) => {
  try {
    const company = await Company.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ ok: true, company });
  } catch (err) { res.status(400).json({ ok: false, error: err.message }); }
});

router.delete("/:id", auth, adminOnly, async (req, res) => {
  try {
    await Company.findByIdAndUpdate(req.params.id, { status: "inactive" });
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ ok: false, error: err.message }); }
});

module.exports = router;
