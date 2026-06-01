const mongoose = require("mongoose");

const submissionSchema = new mongoose.Schema({
  metaWorkerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  metaWorkerName: String,
  date: { type: String, required: true },
  submissions: [{
    telecallerId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    telecallerName: String,
    leadsAssigned: { type: Number, default: 0 },
    remarks: String
  }],
  noLeadsReason: String,
  totalLeads: { type: Number, default: 0 },
  status: { type: String, enum: ["pending", "submitted"], default: "submitted" },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("DailySubmission", submissionSchema);
