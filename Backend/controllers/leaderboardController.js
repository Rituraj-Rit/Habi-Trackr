const User = require("../models/User");
const Habit = require("../models/Habit");
const PartnerRequest = require("../models/PartnerRequest");

const buildLeaderboard = async (filter, req, res, scope = req.query.scope) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
  let users = await User.find(filter).select("fullName username avatar profilePicture");
  if (scope === "friends") {
    const friends = await PartnerRequest.find({ status: "accepted", $or: [{ sender: req.user._id }, { receiver: req.user._id }] });
    const ids = friends.map((item) => String(item.sender) === String(req.user._id) ? String(item.receiver) : String(item.sender));
    users = users.filter((user) => ids.includes(String(user._id)));
  }
  const ranked = await Promise.all(users.map(async (user) => {
    const habits = await Habit.find({ user: user._id }).select("currentStreak longestStreak totalCompletions");
    return {
      user: {
        _id: user._id,
        fullName: user.fullName,
        username: user.username,
        avatar: user.avatar || user.profilePicture || ""
      },
      totalCompleted: habits.reduce((sum, habit) => sum + habit.totalCompletions, 0),
      currentStreak: habits.reduce((max, habit) => Math.max(max, habit.currentStreak), 0),
      weeklyScore: habits.reduce((sum, habit) => sum + habit.totalCompletions, 0)
    };
  }));
  ranked.sort((a, b) =>
    b.weeklyScore - a.weeklyScore ||
    b.currentStreak - a.currentStreak ||
    a.user.username.localeCompare(b.user.username)
  );
  const start = (page - 1) * limit;
  res.json({ data: ranked.slice(start, start + limit).map((item, index) => ({ rank: start + index + 1, ...item })), page, total: ranked.length });
};

exports.globalLeaderboard = (req, res) => buildLeaderboard({}, req, res, "global");
exports.friendsLeaderboard = (req, res) => buildLeaderboard({}, req, res, "friends");
