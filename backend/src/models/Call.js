const mongoose = require("mongoose");
const callSchema = new mongoose.Schema({
  exotelCallSid: { type: String, unique: true, sparse: true },
  telecallerId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  telecallerName: String,
  companyNumber: String,
  customerNumber: String,
  direction: { type: String, enum: ["inbound", "outbound"], default: "outbound" },
  status: { type: String, enum: ["answered", "missed", "rejected", "busy", "initiated", "unknown"], default: "unknown" },
  startTime: Date,
  endTime: Date,
  duration: { type: Number, default: 0 },
  recordingUrl: String,
  notes: String,
  leadId: { type: mongoose.Schema.Types.ObjectId, ref: "Lead" },
  rawPayload: Object,
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model("Call", callSchema);
