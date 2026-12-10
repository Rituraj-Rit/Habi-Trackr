const dayToKey = (date) => {
  const d = new Date(date);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
};

const isScheduledDay = (habit, date) => {
  if (habit.frequency === "Daily") return true;
  if (habit.frequency === "Weekly") return date.getUTCDay() === 0;
  return !habit.targetDays?.length || habit.targetDays.includes(date.getUTCDay());
};

const calculateStreak = (dates, habit) => {
  const keys = new Set(dates.map((date) => dayToKey(date)));
  let current = 0;
  let longest = 0;
  let cursor = new Date();
  cursor = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth(), cursor.getUTCDate()));

  for (let i = 0; i < 366; i++) {
    if (!isScheduledDay(habit, cursor)) {
      cursor.setUTCDate(cursor.getUTCDate() - 1);
      continue;
    }
    const key = dayToKey(cursor);
    if (keys.has(key)) {
      current += 1;
      longest = Math.max(longest, current);
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    } else if (i === 0) {
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    } else {
      break;
    }
  }
  return { currentStreak: current, longestStreak: longest };
};

module.exports = { dayToKey, isScheduledDay, calculateStreak };
