const mongoose = require("mongoose");

const habitSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 80 },
  description: { type: String, default: "", maxlength: 500 },
  category: { type: String, enum: ["Health", "Fitness", "Learning", "Productivity", "Mindfulness", "Personal Growth", "Other"], default: "Other" },
  icon: { type: String, default: "check" },
  color: { type: String, default: "#6366f1" },
  frequency: { type: String, enum: ["Daily", "Weekly", "Custom Days"], default: "Daily" },
  targetDays: [{ type: Number, min: 0, max: 6 }],
  reminderTime: { type: String, default: "" },
  startDate: { type: Date, default: Date.now },
  currentStreak: { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 },
  totalCompletions: { type: Number, default: 0 }
}, { timestamps: true });

habitSchema.index({ user: 1, title: 1 });
module.exports = mongoose.model("Habit", habitSchema);
