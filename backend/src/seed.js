const User = require("./models/User");

async function seed() {
  try {
    const adminExists = await User.findOne({ role: "admin" });
    if (adminExists) {
      return console.log("✅ Database has existing data. Skipping seed.");
    }
    console.log("📦 Fresh database detected. No auto-seeding.");
    console.log("👉 Please use the signup page to create your admin account.");
    console.log("👉 Then create employees from the Employees section.");
  } catch (err) {
    console.error("Seed check error:", err.message);
  }
}

module.exports = seed();
