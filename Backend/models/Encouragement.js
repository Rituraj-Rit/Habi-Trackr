const mongoose = require("mongoose");

const encouragementSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  habit: { type: mongoose.Schema.Types.ObjectId, ref: "Habit" },
  messageType: { type: String, enum: ["Keep Going!", "Great Job!", "Don't Give Up!", "You're Doing Amazing!"], required: true }
}, { timestamps: true });

module.exports = mongoose.model("Encouragement", encouragementSchema);
