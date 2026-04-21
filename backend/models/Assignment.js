const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      required: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    // 🔥 FIX: make it safe
    classId: {
      type: String,
      default: "CSE-A",
    },

    // 🔥 ADD THIS (you were using but not in schema)
    maxMarks: {
      type: Number,
      default: 100,
    },

    testCases: [
      {
        input: String,
        output: String,
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Assignment", assignmentSchema);