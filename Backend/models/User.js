const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  clerkId: { type: String, unique: true, sparse: true, index: true },
  fullName: { type: String, required: true, trim: true },
  username: { type: String, required: true, unique: true, lowercase: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  avatar: { type: String, default: "" },
  profilePicture: { type: String, default: "" },
  profilePicturePublicId: { type: String, default: "" },
  bio: { type: String, default: "", maxlength: 300 },
  timezone: { type: String, default: "UTC" },
  privacy: {
    showHabits: { type: Boolean, default: true },
    showStreaks: { type: Boolean, default: true },
    allowPartnerRequests: { type: Boolean, default: true }
  }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
