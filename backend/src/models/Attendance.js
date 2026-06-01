const mongoose = require("mongoose");
const attendanceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  date: { type: String, required: true },
  checkIn: Date,
  checkOut: Date,
  duration: Number,
  status: { type: String, enum: ["present", "absent", "half_day", "wfh", "late"], default: "present" },
  location: { lat: Number, lng: Number },
  ipAddress: String,
  isWFH: { type: Boolean, default: false },
  notes: String,
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model("Attendance", attendanceSchema);
