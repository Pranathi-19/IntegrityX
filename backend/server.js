const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");

// ✅ Models
const User = require("./models/User");
const Submission = require("./models/Submission");

// ✅ Routes
const authRoutes = require("./routes/auth");
const studentRoutes = require("./routes/student");
const facultyRoutes = require("./routes/faculty");
const assignmentRoutes = require("./routes/assignmentRoutes");
const submissionRoutes = require("./routes/submissionRoutes");

const app = express();


// ✅ Middleware
app.use(cors());
app.use(express.json());


// ✅ Routes
app.use("/api/auth", authRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/faculty", facultyRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/submissions", submissionRoutes);


// ✅ MongoDB Connection (SAFE)
mongoose
  .connect("mongodb://127.0.0.1:27017/studentDB")
  .then(() => console.log("MongoDB Connected ✅"))
  .catch((err) => {
    console.log("Mongo Error:", err.message);
  });


// ✅ Root
app.get("/", (req, res) => {
  res.send("Backend running 🚀");
});


// ✅ Student Data
app.get("/api/student", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ error: "No token provided" });
    }

    const token = authHeader.split(" ")[1];

    let decoded;
    try {
      decoded = jwt.verify(token, "secretkey");
    } catch {
      return res.status(401).json({ error: "Invalid token" });
    }

    const user = await User.findById(decoded.id).select(
      "marks rank performance"
    );

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      marks: user.marks || 0,
      rank: user.rank || 0,
      performance: user.performance || "Not Evaluated",
    });

  } catch (err) {
    console.log("ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
});


// ✅ Leaderboard
app.get("/api/leaderboard", async (req, res) => {
  try {
    const leaderboard = await Submission.aggregate([
      {
        $group: {
          _id: "$studentId",
          totalMarks: { $sum: "$marks" },
        },
      },
      { $sort: { totalMarks: -1 } },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "student",
        },
      },
      { $unwind: "$student" },
      {
        $project: {
          _id: 0,
          email: "$student.email",
          totalMarks: 1,
        },
      },
    ]);

    const ranked = leaderboard.map((user, index) => ({
      ...user,
      rank: index + 1,
    }));

    res.json(ranked);

  } catch (err) {
    console.log("Leaderboard Error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
});


// ✅ Start Server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} 🚀`);
});