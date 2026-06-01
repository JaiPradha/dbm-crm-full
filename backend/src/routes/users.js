const router = require("express").Router();
const User = require("../models/User");
const auth = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");

// Generate unique employee ID like IDA82H2
async function generateEmployeeId() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let id, exists;
  do {
    id = "ID";
    for (let i = 0; i < 5; i++) id += chars[Math.floor(Math.random() * chars.length)];
    exists = await User.findOne({ employeeId: id });
  } while (exists);
  return id;
}

// GET all users (admin only)
router.get("/", auth, adminOnly, async (req, res) => {
  try {
    const { role, status, search } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: new RegExp(search, "i") },
        { employeeId: new RegExp(search, "i") },
        { email: new RegExp(search, "i") }
      ];
    }
    const users = await User.find(filter).select("-password").sort("-createdAt");
    res.json({ ok: true, users });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// GET telecallers list
router.get("/telecallers", auth, async (req, res) => {
  try {
    const users = await User.find({ role: "telecaller", status: "active" }).select("-password");
    res.json({ ok: true, users });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// POST create employee (admin only)
router.post("/", auth, adminOnly, async (req, res) => {
  try {
    const { name, email, password, role, personalNumber, companyNumber, loginTime, logoutTime, officeLocation } = req.body;

    if (!name || !password) return res.status(400).json({ ok: false, error: "Name and password required" });
    if (password.length < 6) return res.status(400).json({ ok: false, error: "Password must be at least 6 characters" });

    const employeeId = await generateEmployeeId();

    const userData = {
      employeeId,
      name,
      password,
      role: role || "telecaller",
      personalNumber,
      companyNumber,
      loginTime,
      logoutTime,
      status: "active",
      joiningDate: new Date()
    };

    if (email) userData.email = email.toLowerCase();
    if (officeLocation) userData.officeLocation = officeLocation;

    const user = await User.create(userData);
    res.json({ ok: true, user: { ...user.toObject(), password: undefined } });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ ok: false, error: "Email or company number already exists" });
    res.status(400).json({ ok: false, error: err.message });
  }
});

// PATCH update employee
router.patch("/:id", auth, adminOnly, async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.password) {
      const bcrypt = require("bcryptjs");
      updates.password = await bcrypt.hash(updates.password, 10);
    }
    if (updates.email) updates.email = updates.email.toLowerCase();
    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select("-password");
    if (!user) return res.status(404).json({ ok: false, error: "User not found" });
    res.json({ ok: true, user });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

// DELETE / suspend employee
router.delete("/:id", auth, adminOnly, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.params.id, { status: "suspended" });
    res.json({ ok: true, message: "Employee suspended" });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Reset password
router.post("/:id/reset-password", auth, adminOnly, async (req, res) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) return res.status(400).json({ ok: false, error: "Password must be at least 6 characters" });
    const bcrypt = require("bcryptjs");
    const hashed = await bcrypt.hash(newPassword, 10);
    await User.findByIdAndUpdate(req.params.id, { password: hashed });
    res.json({ ok: true, message: "Password reset successfully" });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

module.exports = router;
