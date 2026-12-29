const Habit = require("../models/Habit");
const HabitCompletion = require("../models/HabitCompletion");
const Notification = require("../models/Notification");
const { dayToKey, calculateStreak } = require("../utils/streak");

const recalculate = async (habit) => {
  const completions = await HabitCompletion.find({ habit: habit._id }).select("completionDate");
  const stats = calculateStreak(completions.map((item) => item.completionDate), habit);
  habit.currentStreak = stats.currentStreak;
  habit.longestStreak = stats.longestStreak;
  habit.totalCompletions = completions.length;
  await habit.save();
};

exports.createHabit = async (req, res) => {
  const habit = await Habit.create({ ...req.body, user: req.user._id });
  res.status(201).json(habit);
};

exports.getHabits = async (req, res) => {
  const habits = await Habit.find({ user: req.user._id }).sort({ createdAt: -1 });
  const today = dayToKey(new Date());
  const todayCompletions = await HabitCompletion.find({ user: req.user._id, completionDate: today }).select("habit");
  const completedSet = new Set(todayCompletions.map((item) => String(item.habit)));
  res.json(
    habits.map((habit) => ({
      ...habit.toObject(),
      completedToday: completedSet.has(String(habit._id)),
    }))
  );
};

exports.getHabit = async (req, res) => {
  const habit = await Habit.findOne({ _id: req.params.id, user: req.user._id });
  if (!habit) return res.status(404).json({ message: "Habit not found" });
  res.json(habit);
};

exports.updateHabit = async (req, res) => {
  const habit = await Habit.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { returnDocument: "after", runValidators: true }
  );
  if (!habit) return res.status(404).json({ message: "Habit not found" });
  await recalculate(habit);
  res.json(habit);
};

exports.deleteHabit = async (req, res) => {
  const habit = await Habit.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!habit) return res.status(404).json({ message: "Habit not found" });
  await HabitCompletion.deleteMany({ habit: habit._id });
  res.json({ message: "Habit deleted" });
};

exports.completeHabit = async (req, res) => {
  const habit = await Habit.findOne({ _id: req.params.id, user: req.user._id });
  if (!habit) return res.status(404).json({ message: "Habit not found" });
  const completionDate = dayToKey(req.body?.date || new Date());
  const existing = await HabitCompletion.findOne({ habit: habit._id, completionDate });
  if (existing) return res.status(409).json({ message: "Habit already completed for this date" });
  await HabitCompletion.create({ user: req.user._id, habit: habit._id, completionDate });
  await recalculate(habit);
  await Notification.create({ recipient: req.user._id, type: "habit_completed", message: `Completed "${habit.title}" for today` });
  if (habit.currentStreak > 0 && habit.currentStreak % 7 === 0) {
    await Notification.create({ recipient: req.user._id, type: "streak_milestone", message: `${habit.currentStreak}-day streak reached for "${habit.title}"!` });
  }
  res.status(201).json({ habit, completionDate, completed: true });
};

exports.uncompleteHabit = async (req, res) => {
  const habit = await Habit.findOne({ _id: req.params.id, user: req.user._id });
  if (!habit) return res.status(404).json({ message: "Habit not found" });
  const completionDate = dayToKey(req.body?.date || req.query?.date || new Date());
  await HabitCompletion.findOneAndDelete({ habit: habit._id, user: req.user._id, completionDate });
  await recalculate(habit);
  res.json({ habit, completionDate, completed: false });
};

exports.toggleHabit = async (req, res) => {
  const habit = await Habit.findOne({ _id: req.params.id, user: req.user._id });
  if (!habit) return res.status(404).json({ message: "Habit not found" });
  const completionDate = dayToKey(req.body?.date || new Date());
  const existing = await HabitCompletion.findOne({ habit: habit._id, completionDate });
  if (existing) {
    await HabitCompletion.deleteOne({ _id: existing._id });
    await recalculate(habit);
    return res.json({ habit, completionDate, completed: false });
  }
  await HabitCompletion.create({ user: req.user._id, habit: habit._id, completionDate });
  await recalculate(habit);
  await Notification.create({ recipient: req.user._id, type: "habit_completed", message: `Completed "${habit.title}" for today` });
  if (habit.currentStreak > 0 && habit.currentStreak % 7 === 0) {
    await Notification.create({ recipient: req.user._id, type: "streak_milestone", message: `${habit.currentStreak}-day streak reached for "${habit.title}"!` });
  }
  res.status(201).json({ habit, completionDate, completed: true });
};

exports.getHistory = async (req, res) => {
  const habit = await Habit.findOne({ _id: req.params.id, user: req.user._id });
  if (!habit) return res.status(404).json({ message: "Habit not found" });
  const history = await HabitCompletion.find({ habit: habit._id }).sort({ completionDate: -1 });
  res.json(history);
};
