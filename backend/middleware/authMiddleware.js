const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        error: "No token provided",
      });
    }

    const decoded = jwt.verify(token, "secretkey");

    // ✅ GET USER FROM DB
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        error: "User not found",
      });
    }

    // ✅ IMPORTANT FIX
    req.user = {
      id: user._id,
      role: user.role,
      classId: user.classId,
    };

    console.log("USER:", req.user); // 🔥 DEBUG

    next();
  } catch (err) {
    console.error("AUTH ERROR:", err);
    return res.status(401).json({
      error: "Invalid token",
    });
  }
};

module.exports = authMiddleware;