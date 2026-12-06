const express = require("express");
const router = express.Router();
const Student = require("../models/Student");
const { allow } = require("../middleware/auth");

// Student apni profile dekh sakta hai (Roll No se match hoti hai)
router.get("/me", allow("student"), async (req, res) => {
  try {
    const student = await Student.findOne({ rollNo: req.user.rollNo });
    if (!student) return res.status(404).json({ message: "No student record found for your Roll No. Please contact the admin." });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

const dupMsg = "This Roll No already exists";

// Dashboard stats: total, course-wise, semester-wise, recent
router.get("/stats", allow("admin", "faculty"), async (req, res) => {
  try {
    const total = await Student.countDocuments();
    const byCourse = await Student.aggregate([
      { $group: { _id: "$course", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    const bySemester = await Student.aggregate([
      { $group: { _id: "$semester", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);
    const recent = await Student.find().sort({ createdAt: -1 }).limit(5);
    res.json({ total, byCourse, bySemester, recent });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// List: search + course filter + pagination
// /api/students?search=rahul&course=BCA&page=1&limit=8
router.get("/", allow("admin", "faculty"), async (req, res) => {
  try {
    const { search = "", course = "", page = 1, limit = 8 } = req.query;
    const filter = {};
    if (course) filter.course = course;
    if (search) {
      const safe = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(safe, "i");
      filter.$or = [{ name: regex }, { rollNo: regex }, { email: regex }, { phone: regex }];
    }
    const p = Math.max(parseInt(page), 1);
    const l = Math.max(parseInt(limit), 1);
    const total = await Student.countDocuments(filter);
    const students = await Student.find(filter)
      .sort({ createdAt: -1 })
      .skip((p - 1) * l)
      .limit(l);
    res.json({ students, total, page: p, pages: Math.ceil(total / l) || 1 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/:id", allow("admin", "faculty"), async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/", allow("admin", "faculty"), async (req, res) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json(student);
  } catch (err) {
    res.status(400).json({ message: err.code === 11000 ? dupMsg : err.message });
  }
});

router.put("/:id", allow("admin", "faculty"), async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (err) {
    res.status(400).json({ message: err.code === 11000 ? dupMsg : err.message });
  }
});

router.delete("/:id", allow("admin"), async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json({ message: "Student deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
