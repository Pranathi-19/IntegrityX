const express = require("express");
const router = express.Router();

const simpleGit = require("simple-git");
const path = require("path");
const fs = require("fs");
const { exec } = require("child_process");

const Submission = require("../models/Submission");
const Assignment = require("../models/Assignment");
const authMiddleware = require("../middleware/authMiddleware");


// 🔥 RUN CODE FUNCTION
const runCode = (repoPath, input) => {
  return new Promise((resolve) => {

    let command = "";

    if (fs.existsSync(path.join(repoPath, "index.js"))) {
      command = "node index.js";
    } 
    else if (fs.existsSync(path.join(repoPath, "main.py"))) {
      command = "python main.py";
    } 
    else if (fs.existsSync(path.join(repoPath, "Main.java"))) {
      command = "javac Main.java && java Main";
    } 
    else if (fs.existsSync(path.join(repoPath, "main.c"))) {
      command = "gcc main.c -o main && main";
    } 
    else {
      return resolve("NO_SUPPORTED_FILE");
    }

    const child = exec(command, { cwd: repoPath, timeout: 5000 });

    let output = "";
    let errorOutput = "";

    child.stdout.on("data", (data) => {
      output += data.toString();
    });

    child.stderr.on("data", (data) => {
      errorOutput += data.toString();
    });

    if (input) {
      child.stdin.write(input);
    }
    child.stdin.end();

    child.on("close", () => {
      if (errorOutput) return resolve("ERROR");
      resolve(output.trim());
    });

    child.on("error", () => {
      resolve("ERROR");
    });
  });
};


// 🔥 SUBMIT OR UPDATE (IMPORTANT CHANGE)
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { assignmentId, repoUrl } = req.body;

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ error: "Assignment not found" });
    }

    const repoPath = path.join(__dirname, "../temp", Date.now().toString());

    try {
      await simpleGit().clone(repoUrl, repoPath);
    } catch (err) {
      return res.status(400).json({ error: "Invalid GitHub repo" });
    }

    let passed = 0;

    for (let tc of assignment.testCases) {
      const output = await runCode(repoPath, tc.input);

      if (output.trim() === tc.output.trim()) {
        passed++;
      }
    }

    const totalCases = assignment.testCases.length;
    const marks = Math.round(
      (passed / totalCases) * (assignment.maxMarks || 100)
    );

    // 🔥 CHECK IF ALREADY SUBMITTED
    let submission = await Submission.findOne({
      studentId: req.user.id,
      assignmentId,
    });

    if (submission) {
      // ✅ UPDATE EXISTING
      submission.repoUrl = repoUrl;
      submission.marks = marks;
      await submission.save();
    } else {
      // ✅ CREATE NEW
      submission = new Submission({
        studentId: req.user.id,
        assignmentId,
        repoUrl,
        marks,
      });
      await submission.save();
    }

    // 🧹 CLEANUP
    setTimeout(() => {
      try {
        fs.rmSync(repoPath, { recursive: true, force: true });
      } catch (err) {
        console.log("Cleanup skipped");
      }
    }, 1000);

    res.json({
      message: "Submitted / Updated & evaluated ✅",
      marks,
      passed,
      totalCases,
    });

  } catch (err) {
    console.error("SUBMISSION ERROR:", err);
    res.status(500).json({ error: "Submission failed" });
  }
});


// 🔥 GET MY SUBMISSIONS (VERY IMPORTANT FOR FRONTEND)
router.get("/my", authMiddleware, async (req, res) => {
  try {
    const submissions = await Submission.find({
      studentId: req.user.id,
    });

    res.json(submissions);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch submissions" });
  }
});


// 🔥 GET ALL SUBMISSIONS (FACULTY)
router.get("/", authMiddleware, async (req, res) => {
  try {
    const submissions = await Submission.find()
      .populate("studentId", "email")
      .populate("assignmentId", "title");

    res.json(submissions);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch submissions" });
  }
});


// 🔥 UPDATE MARKS (FACULTY)
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const { marks } = req.body;

    const updated = await Submission.findByIdAndUpdate(
      req.params.id,
      { marks },
      { new: true }
    );

    res.json({
      message: "Marks updated successfully",
      submission: updated,
    });

  } catch (err) {
    res.status(500).json({ error: "Failed to update marks" });
  }
});

module.exports = router;