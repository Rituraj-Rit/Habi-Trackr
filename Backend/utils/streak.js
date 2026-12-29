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
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    } else if (i === 0) {
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    } else {
      break;
    }
  }

  // Compute true longest streak across all recorded completion dates
  if (keys.size > 0) {
    const sortedKeys = Array.from(keys).sort();
    const firstDate = new Date(`${sortedKeys[0]}T00:00:00.000Z`);
    const lastDate = new Date(`${sortedKeys[sortedKeys.length - 1]}T00:00:00.000Z`);
    let run = 0;
    const walk = new Date(firstDate);
    while (walk <= lastDate) {
      if (!isScheduledDay(habit, walk)) {
        walk.setUTCDate(walk.getUTCDate() + 1);
        continue;
      }
      if (keys.has(dayToKey(walk))) {
        run += 1;
        longest = Math.max(longest, run);
      } else {
        run = 0;
      }
      walk.setUTCDate(walk.getUTCDate() + 1);
    }
  }

  return { currentStreak: current, longestStreak: Math.max(longest, current) };
};

module.exports = { dayToKey, isScheduledDay, calculateStreak };
