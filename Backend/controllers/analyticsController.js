const Habit = require("../models/Habit");
const HabitCompletion = require("../models/HabitCompletion");
const { dayToKey } = require("../utils/streak");

const dateRange = (days) => {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const start = new Date(today);
  start.setUTCDate(start.getUTCDate() - (days - 1));
  return { start: dayToKey(start), end: dayToKey(today), today: dayToKey(today) };
};

exports.weekly = async (req, res) => {
  const { start, end } = dateRange(7);
  const completions = await HabitCompletion.find({ user: req.user._id, completionDate: { $gte: start, $lte: end } });
  const data = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() - i);
    const key = dayToKey(date);
    data.push({ date: key, completed: completions.filter((item) => item.completionDate === key).length });
  }
  res.json(data);
};

exports.monthly = async (req, res) => {
  const { start, end } = dateRange(30);
  const completions = await HabitCompletion.find({ user: req.user._id, completionDate: { $gte: start, $lte: end } });
  const data = [];
  for (let i = 29; i >= 0; i--) {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() - i);
    const key = dayToKey(date);
    data.push({ date: key, completed: completions.filter((item) => item.completionDate === key).length });
  }
  res.json(data);
};

exports.overview = async (req, res) => {
  const habits = await Habit.find({ user: req.user._id });
  const completions = await HabitCompletion.find({ user: req.user._id }).populate("habit", "title category");
  const categoryCounts = {};
  let best = null;
  let mostMissed = null;
  for (const habit of habits) {
    categoryCounts[habit.category] = (categoryCounts[habit.category] || 0) + habit.totalCompletions;
  }
  for (const habit of habits) {
    if (!best || habit.totalCompletions > best.totalCompletions) best = habit;
  }
  mostMissed = habits.sort((a, b) => a.totalCompletions - b.totalCompletions)[0] || null;
  res.json({
    totalCompleted: completions.length,
    currentStreak: habits.reduce((max, habit) => Math.max(max, habit.currentStreak), 0),
    longestStreak: habits.reduce((max, habit) => Math.max(max, habit.longestStreak), 0),
    bestPerformingHabit: best,
    mostMissedHabit: mostMissed,
    categoryCounts,
    habits: habits.map((habit) => ({ id: habit._id, title: habit.title, completed: habit.totalCompletions }))
  });
};
