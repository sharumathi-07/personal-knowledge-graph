const express = require("express");
const router = express.Router();
const Progress = require("../models/Progress");

// GET PROGRESS
router.get("/:userId", async (req, res) => {

  const progress = await Progress.findOne({ userId: req.params.userId });

  res.json(progress || { completed: [] });
});

// UPDATE PROGRESS
router.post("/", async (req, res) => {

  const { userId, concept } = req.body;

  let progress = await Progress.findOne({ userId });

  if (!progress) {
    progress = new Progress({ userId, completed: [] });
  }

  if (!progress.completed.includes(concept)) {
    progress.completed.push(concept);
  }

  await progress.save();

  res.json({ success: true });
});

module.exports = router;