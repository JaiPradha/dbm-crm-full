require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const http = require("http");
const { Server } = require("socket.io");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const callRoutes = require("./routes/calls");
const leadRoutes = require("./routes/leads");
const reportRoutes = require("./routes/reports");
const attendanceRoutes = require("./routes/attendance");
const leaveRoutes = require("./routes/leaves");
const webhookRoutes = require("./routes/webhook");
const companyNumberRoutes = require("./routes/companyNumbers");
const dailySubmissionRoutes = require("./routes/dailySubmission");
const companiesRoutes = require("./routes/companies");
const candidatesRoutes = require("./routes/candidates");
const billingRoutes = require("./routes/billing");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*", methods: ["GET","POST","PATCH","DELETE"] } });
global.io = io;

app.use(cors({ origin: "*", credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const limiter = rateLimit({ windowMs: 15*60*1000, max: 200 });
app.use("/api/auth", limiter);

app.get("/health", (_, res) => res.json({ status:"ok", time:new Date().toISOString() }));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/calls", callRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/webhook", webhookRoutes);
app.use("/api/company-numbers", companyNumberRoutes);
app.use("/api/daily-submission", dailySubmissionRoutes);
app.use("/api/companies", companiesRoutes);
app.use("/api/candidates", candidatesRoutes);
app.use("/api/billing", billingRoutes);

io.on("connection", socket => {
  console.log("Client connected:", socket.id);
  socket.on("disconnect", () => console.log("Disconnected:", socket.id));
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error" });
});

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("✅ MongoDB connected");
    server.listen(process.env.PORT || 5000, () => console.log(`✅ Server running on port ${process.env.PORT || 5000}`));
    require("./seed");
  })
  .catch(err => console.error("MongoDB error:", err));
// Note: All routes registered above
