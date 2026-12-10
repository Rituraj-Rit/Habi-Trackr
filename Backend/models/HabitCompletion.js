const mongoose = require("mongoose");

const completionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  habit: { type: mongoose.Schema.Types.ObjectId, ref: "Habit", required: true, index: true },
  completionDate: { type: String, required: true },
  completedAt: { type: Date, default: Date.now }
}, { timestamps: true });

completionSchema.index({ habit: 1, completionDate: 1 }, { unique: true });
module.exports = mongoose.model("HabitCompletion", completionSchema);
