const mongoose = require("mongoose");

const companySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  industry: String,
  contactPerson: String,
  email: String,
  phone: String,
  address: String,
  status: { type: String, enum: ["active", "inactive"], default: "active" },
  totalRevenue: { type: Number, default: 0 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Company", companySchema);
