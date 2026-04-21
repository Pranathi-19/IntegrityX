const express = require("express");
const router = express.Router();

const Assignment = require("../models/Assignment");
const authMiddleware = require("../middleware/authMiddleware");


// ✅ CREATE ASSIGNMENT
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, description, classId, maxMarks } = req.body;

    if (!title || !description || !classId) {
      return res.status(400).json({
        error: "Title, Description and Class required",
      });
    }

    const newAssignment = new Assignment({
      title,
      description,
      classId,
      maxMarks: maxMarks || 5,
      createdBy: req.user._id,
      testCases: [
        {
          input: "121",
          output: "Palindrome",
        },
      ],
    });

    await newAssignment.save();

    res.status(201).json({
      message: "Assignment created successfully",
      assignment: newAssignment,
    });

  } catch (err) {
    console.error("CREATE ERROR:", err);
    res.status(500).json({
      error: "Failed to create assignment",
    });
  }
});


// ✅ GET ASSIGNMENTS
router.get("/", authMiddleware, async (req, res) => {
  try {
    let assignments;

    if (req.user.role === "student") {
      assignments = await Assignment.find({
        classId: req.user.classId,
      })
        .select("-testCases")
        .sort({ createdAt: -1 });
    } else {
      assignments = await Assignment.find().sort({ createdAt: -1 });
    }

    res.json(assignments);

  } catch (err) {
    console.error("GET ERROR:", err);
    res.status(500).json({
      error: "Failed to fetch assignments",
    });
  }
});


// 🔥 ✅ NEW: UPDATE ASSIGNMENT (THIS WAS MISSING)
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "faculty") {
      return res.status(403).json({
        error: "Only faculty can update assignment",
      });
    }

    const { title, description, classId, maxMarks } = req.body;

    const updated = await Assignment.findByIdAndUpdate(
      req.params.id,
      {
        title,
        description,
        classId,
        maxMarks,
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({
        error: "Assignment not found",
      });
    }

    res.json({
      message: "Assignment updated successfully",
      assignment: updated,
    });

  } catch (err) {
    console.error("UPDATE ERROR:", err);
    res.status(500).json({
      error: "Failed to update assignment",
    });
  }
});


// ✅ UPDATE TEST CASES
router.put("/:id/testcases", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "faculty") {
      return res.status(403).json({
        error: "Only faculty can update test cases",
      });
    }

    const { testCases } = req.body;

    const updated = await Assignment.findByIdAndUpdate(
      req.params.id,
      { testCases },
      { new: true }
    );

    res.json({
      message: "Test cases updated",
      assignment: updated,
    });

  } catch (err) {
    console.error("UPDATE TESTCASE ERROR:", err);
    res.status(500).json({
      error: "Failed to update test cases",
    });
  }
});


// ✅ DELETE ASSIGNMENT
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    await Assignment.findByIdAndDelete(req.params.id);

    res.json({
      message: "Assignment deleted successfully",
    });

  } catch (err) {
    console.error("DELETE ERROR:", err);
    res.status(500).json({
      error: "Failed to delete assignment",
    });
  }
});

module.exports = router;