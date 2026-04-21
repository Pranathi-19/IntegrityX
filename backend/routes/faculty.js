const express = require("express");
const router = express.Router();
const User = require("../models/User");

// GET all students
router.get("/students", async (req, res) => {
  const students = await User.find({ role: "student" });
  res.json(students);
});

// UPDATE marks
router.post("/update", async (req, res) => {
  const { id, marks } = req.body;

  let performance = "Average";
  if (marks > 80) performance = "Excellent";
  else if (marks > 50) performance = "Good";

  // ✅ Update marks
  await User.findByIdAndUpdate(id, {
    marks,
    performance
  });

  // ✅ STEP 4: Rank calculation (ADD HERE)
  const users = await User.find({ role: "student" }).sort({ marks: -1 });

  for (let i = 0; i < users.length; i++) {
    users[i].rank = i + 1;
    await users[i].save();
  }

  res.json({ message: "Updated successfully" });
});

module.exports = router;