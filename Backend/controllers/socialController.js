const User = require("../models/User");
const Habit = require("../models/Habit");
const HabitCompletion = require("../models/HabitCompletion");
const PartnerRequest = require("../models/PartnerRequest");
const Notification = require("../models/Notification");
const Encouragement = require("../models/Encouragement");
const { dayToKey } = require("../utils/streak");

const acceptedPartners = async (userId) => {
  const requests = await PartnerRequest.find({ status: "accepted", $or: [{ sender: userId }, { receiver: userId }] });
  return requests.map((request) => String(request.sender) === String(userId) ? request.receiver : request.sender);
};

exports.searchUsers = async (req, res) => {
  const query = (req.query.username || "").trim();
  if (!query) return res.json([]);
  const users = await User.find({
    _id: { $ne: req.user._id },
    username: { $regex: query, $options: "i" },
    "privacy.allowPartnerRequests": true
  }).select("fullName username avatar bio").limit(20);
  res.json(users);
};

exports.getPartners = async (req, res) => {
  const ids = await acceptedPartners(req.user._id);
  const users = await User.find({ _id: { $in: ids } }).select("fullName username avatar bio privacy");
  const today = dayToKey(new Date());
  const partners = await Promise.all(users.map(async (partner) => {
    const habits = await Habit.find({ user: partner._id });
    const completions = await HabitCompletion.countDocuments({ user: partner._id, completionDate: today });
    return { ...partner.toObject(), habitCount: habits.length, completionRate: habits.length ? Math.round(completions / habits.length * 100) : 0, currentStreak: habits.reduce((sum, habit) => sum + habit.currentStreak, 0) };
  }));
  const incoming = await PartnerRequest.find({ receiver: req.user._id, status: "pending" }).populate("sender", "fullName username avatar");
  const outgoing = await PartnerRequest.find({ sender: req.user._id, status: "pending" }).populate("receiver", "fullName username avatar");
  res.json({ partners, incoming, outgoing });
};

exports.requestPartner = async (req, res) => {
  const receiver = await User.findById(req.params.userId);
  if (!receiver) return res.status(404).json({ message: "User not found" });
  if (String(receiver._id) === String(req.user._id)) return res.status(400).json({ message: "You cannot partner with yourself" });
  if (!receiver.privacy.allowPartnerRequests) return res.status(403).json({ message: "This user is not accepting partner requests" });
  let request = await PartnerRequest.findOne({ sender: req.user._id, receiver: receiver._id });
  if (!request) request = await PartnerRequest.create({ sender: req.user._id, receiver: receiver._id });
  await Notification.create({ recipient: receiver._id, sender: req.user._id, type: "partner_request", message: `${req.user.fullName} sent you a partner request` });
  res.status(201).json(request);
};

exports.updateRequest = async (req, res) => {
  const { status } = req.body;
  if (!["accepted", "rejected"].includes(status)) return res.status(400).json({ message: "Invalid status" });
  const request = await PartnerRequest.findOne({ _id: req.params.requestId, receiver: req.user._id });
  if (!request) return res.status(404).json({ message: "Request not found" });
  request.status = status;
  await request.save();
  if (status === "accepted") {
    await Notification.create({ recipient: request.sender, sender: req.user._id, type: "partner_accepted", message: `${req.user.fullName} accepted your partner request` });
  }
  res.json(request);
};

exports.removePartner = async (req, res) => {
  await PartnerRequest.findOneAndDelete({
    status: "accepted",
    $or: [
      { sender: req.user._id, receiver: req.params.userId },
      { sender: req.params.userId, receiver: req.user._id }
    ]
  });
  res.json({ message: "Partner removed" });
};

exports.encourage = async (req, res) => {
  const ids = await acceptedPartners(req.user._id);
  if (!ids.map(String).includes(String(req.params.userId))) return res.status(403).json({ message: "User is not your accountability partner" });
  const encouragement = await Encouragement.create({
    sender: req.user._id,
    receiver: req.params.userId,
    habit: req.body?.habit,
    messageType: req.body?.messageType || "You're Doing Amazing!"
  });
  await Notification.create({ recipient: req.params.userId, sender: req.user._id, type: "partner_encouragement", message: `${req.user.fullName}: ${req.body?.messageType || "You're Doing Amazing!"}` });
  res.status(201).json(encouragement);
};
