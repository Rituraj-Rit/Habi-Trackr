const Habit = require("../models/Habit");
const HabitCompletion = require("../models/HabitCompletion");
const Notification = require("../models/Notification");
const { dayToKey } = require("../utils/streak");

exports.stats = async (req, res) => {
  const habits = await Habit.find({ user: req.user._id });
  const today = dayToKey(new Date());
  const todayCompletions = await HabitCompletion.find({ user: req.user._id, completionDate: today }).select("habit");
  const completedSet = new Set(todayCompletions.map((item) => String(item.habit)));
  const habitsWithStatus = habits.map((habit) => ({
    ...habit.toObject(),
    completedToday: completedSet.has(String(habit._id)),
  }));
  res.json({
    totalHabits: habits.length,
    completedToday: completedSet.size,
    currentStreak: habits.reduce((max, habit) => Math.max(max, habit.currentStreak), 0),
    bestStreak: habits.reduce((max, habit) => Math.max(max, habit.longestStreak), 0),
    habits: habitsWithStatus
  });
};

exports.activity = async (req, res) => {
  const completions = await HabitCompletion.find({ user: req.user._id })
    .populate("habit", "title category icon color")
    .sort({ completedAt: -1 })
    .limit(30);
  const notifications = await Notification.find({ recipient: req.user._id }).sort({ createdAt: -1 }).limit(10);
  res.json({ completions, notifications });
};
