const router = require("express").Router();
const Attendance = require("../models/Attendance");
const User = require("../models/User");
const auth = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");

// Office settings stored per user or globally
let globalOfficeSettings = { lat: null, lng: null, radiusMeters: 500, address: "" };

function getDistance(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2) ** 2 + Math.cos(lat1 * Math.PI/180) * Math.cos(lat2 * Math.PI/180) * Math.sin(dLng/2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// Admin: set office location
router.post("/office-location", auth, adminOnly, async (req, res) => {
  try {
    const { lat, lng, radiusMeters, address } = req.body;
    if (!lat || !lng) return res.status(400).json({ ok: false, error: "Latitude and longitude required" });
    globalOfficeSettings = { lat: parseFloat(lat), lng: parseFloat(lng), radiusMeters: parseInt(radiusMeters) || 500, address: address || "" };
    res.json({ ok: true, officeSettings: globalOfficeSettings });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Get office location
router.get("/office-location", auth, async (req, res) => {
  res.json({ ok: true, officeSettings: globalOfficeSettings });
});

// Get attendance records
router.get("/", auth, async (req, res) => {
  try {
    const filter = req.user.role !== "admin" ? { userId: req.user.id } : {};
    const { date, userId } = req.query;
    if (date) filter.date = date;
    if (userId && req.user.role === "admin") filter.userId = userId;
    const records = await Attendance.find(filter).sort("-createdAt").limit(100).populate("userId", "name employeeId role");
    res.json({ ok: true, records });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Check In
router.post("/checkin", auth, async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];
    const existing = await Attendance.findOne({ userId: req.user.id, date: today });
    if (existing) return res.status(400).json({ ok: false, error: "Already checked in today" });

    const { lat, lng, ip } = req.body;
    const clientIP = req.headers["x-forwarded-for"] || req.socket.remoteAddress;

    // GPS validation if office location is set
    if (globalOfficeSettings.lat && globalOfficeSettings.lng) {
      if (!lat || !lng) {
        return res.status(400).json({ ok: false, error: "Location access required. Please enable GPS and try again." });
      }
      const distance = getDistance(parseFloat(lat), parseFloat(lng), globalOfficeSettings.lat, globalOfficeSettings.lng);
      if (distance > globalOfficeSettings.radiusMeters) {
        return res.status(400).json({
          ok: false,
          error: `You are ${Math.round(distance)}m away from office. Must be within ${globalOfficeSettings.radiusMeters}m to check in.`,
          distance: Math.round(distance),
          allowed: globalOfficeSettings.radiusMeters
        });
      }
    }

    // Get user to check WFH approval
    const user = await User.findById(req.user.id);
    const record = await Attendance.create({
      userId: req.user.id,
      date: today,
      checkIn: new Date(),
      status: "present",
      location: lat && lng ? { lat: parseFloat(lat), lng: parseFloat(lng) } : null,
      ipAddress: clientIP
    });

    res.json({ ok: true, record, message: "Checked in successfully!" });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Check Out
router.post("/checkout", auth, async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];
    const record = await Attendance.findOne({ userId: req.user.id, date: today });
    if (!record) return res.status(400).json({ ok: false, error: "No check-in found for today" });
    if (record.checkOut) return res.status(400).json({ ok: false, error: "Already checked out today" });

    const duration = Math.floor((new Date() - record.checkIn) / 60000);
    const updated = await Attendance.findByIdAndUpdate(record._id, { checkOut: new Date(), duration }, { new: true });
    res.json({ ok: true, record: updated, duration, message: `Checked out! Work duration: ${Math.floor(duration/60)}h ${duration%60}m` });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Get today's status
router.get("/today", auth, async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];
    const record = await Attendance.findOne({ userId: req.user.id, date: today });
    res.json({ ok: true, record: record || null });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

module.exports = router;
