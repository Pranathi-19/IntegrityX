const Assignment = require("../models/Assignment");

const createAssignment = async (req, res) => {
  try {
    const { title, description, deadline } = req.body;

    const assignment = await Assignment.create({
      title,
      description,
      deadline,
      createdBy: req.user.id
    });

    res.json({
      message: "Assignment created successfully",
      assignment
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Failed to create assignment" });
  }
};

module.exports = { createAssignment };