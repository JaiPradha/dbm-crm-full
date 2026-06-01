const mongoose = require("mongoose");

const candidateSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: String,
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
  companyName: String,
  position: String,
  status: { type: String, enum: ["new", "in_progress", "placed", "rejected", "on_hold"], default: "new" },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  notes: String,
  totalBilled: { type: Number, default: 0 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Candidate", candidateSchema);
