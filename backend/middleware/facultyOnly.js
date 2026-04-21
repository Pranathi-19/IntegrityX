const facultyOnly = (req, res, next) => {
  if (req.user.role !== "faculty") {
    return res.status(403).json({ error: "Only faculty allowed" });
  }

  next();
};

module.exports = facultyOnly;