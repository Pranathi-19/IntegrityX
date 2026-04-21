const express = require("express");
const router = express.Router();
const Submission = require("../models/Submission");
const User = require("../models/User");

// 🔥 Leaderboard with email
router.get("/leaderboard", async (req, res) => {
  try {
    // Step 1: group total marks per student
    const leaderboard = await Submission.aggregate([
      {
        $group: {
          _id: "$studentId",
          totalMarks: { $sum: "$marks" }
        }
      },
      {
        $sort: { totalMarks: -1 }
      }
    ]);

    // Step 2: attach email to each student
    const result = await Promise.all(
      leaderboard.map(async (item) => {
        const user = await User.findById(item._id);

        return {
          email: user ? user.email : "Unknown",
          totalMarks: item.totalMarks
        };
      })
    );

    // Step 3: send final result
    res.json(result);

  } catch (err) {
    console.error("Leaderboard error:", err.message);
    res.status(500).json({ error: "Failed to fetch leaderboard" });
  }
});

module.exports = router;