const express = require("express");
const router = express.Router();

const User = require("../models/User");
const jwt = require("jsonwebtoken");

// -------------------
// REGISTER
// -------------------
router.post("/register", async (req, res) => {
  try {
    const { email, password, role, classId } = req.body;

    if (!email || !password || !classId) {
      return res.status(400).json({
        error: "All fields required",
      });
    }

    const user = new User({
      email,
      password,
      role: role || "student",
      classId,
    });

    await user.save();

    res.json({
      message: "User registered successfully ✅",
    });

  } catch (err) {
    console.error("Register error:", err.message);
    res.status(500).json({
      error: "Registration failed",
    });
  }
});

// -------------------
// LOGIN
// -------------------
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email, password });

    if (!user) {
      return res.status(400).json({
        error: "Invalid credentials",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
        classId: user.classId,
      },
      "secretkey"
    );

    res.json({
      token,
      role: user.role,
      classId: user.classId,
    });

  } catch (err) {
    console.error("Login error:", err.message);
    res.status(500).json({
      error: "Login failed",
    });
  }
});

module.exports = router;