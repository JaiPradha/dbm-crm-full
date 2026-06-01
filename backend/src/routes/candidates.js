const router = require("express").Router();
const Candidate = require("../models/Candidate");
const Company = require("../models/Company");
const Payment = require("../models/Payment");
const auth = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");

router.get("/", auth, async (req, res) => {
  try {
    const { companyId, status, search } = req.query;
    const filter = {};
    if (companyId) filter.companyId = companyId;
    if (status) filter.status = status;
    if (search) filter.$or = [{ name: new RegExp(search, "i") }, { phone: new RegExp(search, "i") }];
    const candidates = await Candidate.find(filter).sort("-createdAt").populate("companyId", "name").populate("assignedTo", "name employeeId");
    res.json({ ok: true, candidates });
  } catch (err) { res.status(500).json({ ok: false, error: err.message }); }
});

router.post("/", auth, async (req, res) => {
  try {
    const { companyId } = req.body;
    if (!companyId) return res.status(400).json({ ok: false, error: "Company is required" });
    const company = await Company.findById(companyId);
    if (!company) return res.status(400).json({ ok: false, error: "Company not found" });
    const candidate = await Candidate.create({ ...req.body, companyName: company.name, createdBy: req.user.id });
    res.json({ ok: true, candidate });
  } catch (err) { res.status(400).json({ ok: false, error: err.message }); }
});

router.patch("/:id", auth, async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate("companyId", "name");
    res.json({ ok: true, candidate });
  } catch (err) { res.status(400).json({ ok: false, error: err.message }); }
});

router.delete("/:id", auth, adminOnly, async (req, res) => {
  await Candidate.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

// Add payment for candidate
router.post("/:id/payments", auth, adminOnly, async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) return res.status(404).json({ ok: false, error: "Candidate not found" });

    const { amount, paymentDate, paymentMode, reference, notes } = req.body;
    if (!amount || amount <= 0) return res.status(400).json({ ok: false, error: "Valid amount required" });

    // Generate invoice number
    const count = await Payment.countDocuments();
    const invoiceNumber = `INV-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;

    const payment = await Payment.create({
      candidateId: candidate._id,
      candidateName: candidate.name,
      companyId: candidate.companyId,
      companyName: candidate.companyName,
      amount: parseFloat(amount),
      paymentDate: new Date(paymentDate),
      paymentMode,
      reference,
      invoiceNumber,
      notes,
      createdBy: req.user.id
    });

    // Update candidate total billed
    await Candidate.findByIdAndUpdate(candidate._id, { $inc: { totalBilled: parseFloat(amount) } });

    // Update company total revenue
    await Company.findByIdAndUpdate(candidate.companyId, { $inc: { totalRevenue: parseFloat(amount) } });

    res.json({ ok: true, payment, invoiceNumber, message: "Payment recorded and billing updated!" });
  } catch (err) { res.status(500).json({ ok: false, error: err.message }); }
});

// Get payments for candidate
router.get("/:id/payments", auth, async (req, res) => {
  try {
    const payments = await Payment.find({ candidateId: req.params.id }).sort("-createdAt");
    res.json({ ok: true, payments });
  } catch (err) { res.status(500).json({ ok: false, error: err.message }); }
});

module.exports = router;
