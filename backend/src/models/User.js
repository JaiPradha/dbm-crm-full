const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  employeeId: { type: String, unique: true, sparse: true },
  name: { type: String, required: true },
  email: { type: String, unique: true, sparse: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["admin", "meta_worker", "telecaller"], default: "telecaller" },
  personalNumber: String,
  companyNumber: String,
  companyName: String,
  profileImage: String,
  joiningDate: { type: Date, default: Date.now },
  officeLocation: { lat: Number, lng: Number, address: String },
  loginTime: String,
  logoutTime: String,
  status: { type: String, enum: ["active", "inactive", "suspended"], default: "active" },
  lastLogin: Date,
  lastLoginIP: String,
  createdAt: { type: Date, default: Date.now }
});

userSchema.pre("save", async function(next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function(plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model("User", userSchema);
