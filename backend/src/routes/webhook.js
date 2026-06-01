const router = require("express").Router();
const Call = require("../models/Call");
const User = require("../models/User");

function normalizePhone(phone) {
  if (!phone) return "";
  phone = phone.replace(/\s+/g, "");
  if (phone.startsWith("0")) return "+91" + phone.slice(1);
  if (!phone.startsWith("+")) return "+91" + phone;
  return phone;
}

function mapStatus(status) {
  const map = { "completed": "answered", "answered": "answered", "no-answer": "missed", "busy": "busy", "failed": "rejected", "in-progress": "initiated" };
  return map[status?.toLowerCase()] || "unknown";
}

router.all("/exotel", async (req, res) => {
  try {
    const payload = { ...req.body, ...req.query };
    console.log("📞 Webhook received:", JSON.stringify(payload));
    const { CallSid, Status, From, To, Direction, StartTime, EndTime, Duration, RecordingUrl, DialCallStatus, DialCallDuration, CallFrom, CallTo } = payload;
    const fromNum = normalizePhone(From || CallFrom);
    const toNum = normalizePhone(To || CallTo);
    const status = mapStatus(DialCallStatus || Status);
    let telecaller = await User.findOne({ companyNumber: fromNum }) || await User.findOne({ companyNumber: toNum });
    if (!telecaller) telecaller = await User.findOne({ personalNumber: fromNum });
    const callData = {
      exotelCallSid: CallSid,
      telecallerId: telecaller?._id,
      telecallerName: telecaller?.name || "Unknown",
      companyNumber: telecaller?.companyNumber,
      customerNumber: telecaller ? (fromNum === telecaller.companyNumber ? toNum : fromNum) : toNum,
      direction: Direction?.includes("outbound") ? "outbound" : "inbound",
      status,
      startTime: StartTime ? new Date(StartTime) : new Date(),
      endTime: EndTime ? new Date(EndTime) : null,
      duration: parseInt(DialCallDuration || Duration) || 0,
      recordingUrl: RecordingUrl || null,
      rawPayload: payload
    };
    const call = await Call.findOneAndUpdate({ exotelCallSid: CallSid }, callData, { upsert: true, new: true });
    if (global.io) global.io.emit("new_call", call);
    console.log(`✅ Call logged: ${status} | ${fromNum} → ${toNum} | ${callData.duration}s`);
    res.status(200).send("OK");
  } catch (err) {
    console.error("Webhook error:", err);
    res.status(500).send("Error");
  }
});

module.exports = router;
