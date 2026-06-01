const router = require("express").Router();
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const auth = require("../middleware/auth");

// Generate unique employee ID like IDA82H2
function generateEmployeeId(role) {
  const prefix = "ID";
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let id = prefix;
  for (let i = 0; i < 5; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
}

// Admin signup - only allowed if NO admin exists
router.post("/signup", async (req, res) => {
  try {
    const adminExists = await User.findOne({ role: "admin" });
    if (adminExists) {
      return res.status(400).json({ error: "An admin account already exists. Please login instead." });
    }
    const { name, email, password, companyName } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email and password are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    // Generate unique employee ID
    let employeeId;
    let attempts = 0;
    do {
      employeeId = generateEmployeeId("admin");
      const exists = await User.findOne({ employeeId });
      if (!exists) break;
      attempts++;
    } while (attempts < 10);

    const user = await User.create({
      employeeId,
      name,
      email: email.toLowerCase(),
      password,
      role: "admin",
      companyName,
      status: "active"
    });

    const token = jwt.sign(
      { id: user._id, role: user.role, name: user.name, email: user.email, employeeId: user.employeeId },
      process.env.JWT_SECRET || "dbm_secret",
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: { id: user._id, name: user.name, role: user.role, email: user.email, employeeId: user.employeeId }
    });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ error: "Email already exists" });
    res.status(500).json({ error: err.message });
  }
});

// Check if admin exists (used by frontend to show signup or login)
router.get("/check-admin", async (req, res) => {
  try {
    const adminExists = await User.findOne({ role: "admin" });
    res.json({ exists: !!adminExists });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, employeeId, companyNumber, password } = req.body;

    if (!password) return res.status(400).json({ error: "Password is required" });

    let user = null;

    // Admin login by email
    if (email) {
      user = await User.findOne({ email: email.toLowerCase() });
    }
    // Employee login by employeeId + companyNumber
    else if (employeeId && companyNumber) {
      user = await User.findOne({ employeeId: employeeId.toUpperCase(), companyNumber });
    }
    // Employee login by employeeId only
    else if (employeeId) {
      user = await User.findOne({ employeeId: employeeId.toUpperCase() });
    }

    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

    if (user.status === "inactive" || user.status === "suspended") {
      return res.status(401).json({ error: "Account suspended. Contact admin." });
    }

    // Track login IP
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress;
    user.lastLogin = new Date();
    user.lastLoginIP = ip;
    await user.save();

    const token = jwt.sign(
      { id: user._id, role: user.role, name: user.name, email: user.email, employeeId: user.employeeId },
      process.env.JWT_SECRET || "dbm_secret",
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        role: user.role,
        email: user.email,
        employeeId: user.employeeId,
        companyNumber: user.companyNumber,
        personalNumber: user.personalNumber
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get current user
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
