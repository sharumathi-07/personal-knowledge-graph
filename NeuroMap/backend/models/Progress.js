const mongoose = require("mongoose");

const progressSchema = new mongoose.Schema({
  userId: String,
  completed: [String] // concept names
});

module.exports = mongoose.model("Progress", progressSchema);