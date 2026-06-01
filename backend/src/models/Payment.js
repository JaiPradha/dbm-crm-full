const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
  candidateId: { type: mongoose.Schema.Types.ObjectId, ref: "Candidate", required: true },
  candidateName: String,
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
  companyName: String,
  amount: { type: Number, required: true },
  paymentDate: { type: Date, required: true },
  paymentMode: { type: String, enum: ["bank_transfer", "cheque", "cash", "upi", "other"], default: "bank_transfer" },
  reference: String,
  invoiceNumber: String,
  notes: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Payment", paymentSchema);
