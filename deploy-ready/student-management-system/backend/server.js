// Backend ka starting point
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const auth = require("./middleware/auth");
const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./routes/authRoutes"));            // login (public)
app.use("/api/students", auth, require("./routes/studentRoutes")); // sirf admin

// Online deploy ke time: frontend ka build backend hi serve karta hai (ek hi link)
const path = require("path");
const fs = require("fs");
const dist = path.join(__dirname, "../frontend/dist");
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get("*", (req, res) => res.sendFile(path.join(dist, "index.html")));
} else {
  app.get("/", (req, res) => res.send("Student Management System API running"));
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(process.env.PORT, () => console.log("Server running on port " + process.env.PORT));
  })
  .catch((err) => console.log("MongoDB error:", err.message));
