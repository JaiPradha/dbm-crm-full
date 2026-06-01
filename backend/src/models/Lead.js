const mongoose = require("mongoose");
const leadSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: String,
  source: { type: String, enum: ["whatsapp", "meta", "direct", "other"], default: "direct" },
  campaign: String,
  status: { type: String, enum: ["new", "assigned", "called", "converted", "not_interested", "follow_up"], default: "new" },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  notes: String,
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model("Lead", leadSchema);
