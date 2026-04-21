const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true
  },

  password: {
    type: String,
    required: true
  },

  role: {
    type: String,
    enum: ["student", "faculty"],
    default: "student"
  },

  // ✅ NEW FIELD
  classId: {
    type: String,
    required: true
  },

  branch: {
    type: String,
    default: "Unknown"
  },

  marks: {
    type: Number,
    default: 0
  },

  rank: {
    type: Number,
    default: 0
  },

  performance: {
    type: String,
    default: "Not Evaluated"
  }

}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);