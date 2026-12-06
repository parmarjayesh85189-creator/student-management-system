// Login, Registration aur Quick Demo Access
const express = require("express");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Student = require("../models/Student");
const { hashPassword, verifyPassword } = require("../utils/password");

const router = express.Router();

const respond = (res, payload) => {
  const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1d" });
  res.json({ token, user: { name: payload.name, role: payload.role, rollNo: payload.rollNo || "" } });
};

// Login. portal = "student" ya "staff" (faculty / admin)
router.post("/login", async (req, res) => {
  try {
    const { username = "", password = "", portal = "staff" } = req.body;

    if (portal === "staff" && username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
      return respond(res, { id: "admin", name: "Admin", role: "admin" });
    }

    const user = await User.findOne({ email: username.trim().toLowerCase() });
    const roleOk = user && (portal === "student" ? user.role === "student" : user.role === "faculty");
    if (!roleOk || !verifyPassword(password, user.password)) {
      return res.status(401).json({ message: "Invalid username or password" });
    }
    respond(res, { id: user._id, name: user.name, role: user.role, rollNo: user.rollNo });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// New user registration (Student ya Faculty)
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role, rollNo = "" } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "Please fill all required fields" });
    if (!["student", "faculty"].includes(role)) return res.status(400).json({ message: "Invalid role" });
    if (password.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters" });
    if (role === "student" && !rollNo.trim()) return res.status(400).json({ message: "Roll No is required for students" });

    const exists = await User.findOne({ email: email.trim().toLowerCase() });
    if (exists) return res.status(400).json({ message: "This email is already registered" });

    await User.create({
      name,
      email,
      password: hashPassword(password),
      role,
      rollNo: role === "student" ? rollNo.trim() : "",
    });
    res.status(201).json({ message: "Registration successful. Please login." });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Quick Demo Access: ek click mein login (DEMO_MODE=false karne par band ho jata hai)
router.post("/demo", async (req, res) => {
  try {
    if (process.env.DEMO_MODE === "false") return res.status(403).json({ message: "Demo access is turned off" });
    const { role } = req.body;

    if (role === "admin") return respond(res, { id: "demo-admin", name: "Demo Admin", role: "admin" });

    if (role === "faculty") {
      const user = await User.findOneAndUpdate(
        { email: "demo.faculty@demo.com" },
        { $setOnInsert: { name: "Demo Faculty", role: "faculty", rollNo: "", password: hashPassword(crypto.randomBytes(8).toString("hex")) } },
        { upsert: true, new: true }
      );
      return respond(res, { id: user._id, name: user.name, role: "faculty", rollNo: "" });
    }

    if (role === "student") {
      await Student.updateOne(
        { rollNo: "DEMO001" },
        { $setOnInsert: { name: "Demo Student", rollNo: "DEMO001", email: "demo.student@example.com", phone: "9000000000", gender: "Male", dob: "2004-01-01", course: "B.Tech CSE", semester: 3, address: "Demo Address" } },
        { upsert: true }
      );
      const user = await User.findOneAndUpdate(
        { email: "demo.student@demo.com" },
        { $setOnInsert: { name: "Demo Student", role: "student", rollNo: "DEMO001", password: hashPassword(crypto.randomBytes(8).toString("hex")) } },
        { upsert: true, new: true }
      );
      return respond(res, { id: user._id, name: user.name, role: "student", rollNo: "DEMO001" });
    }

    res.status(400).json({ message: "Invalid demo role" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
