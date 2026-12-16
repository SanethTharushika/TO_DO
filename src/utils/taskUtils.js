import {
  todayString, nowTimeString, dateToString, weekdayOf, DAY_SHORT,
  msUntil, formatRemaining, formatOverdue, formatFutureDue, daysFromToday,
} from "./dateUtils";

// Daily or custom-days (weekly) tasks
export const isRecurring = (task) =>
  task.repeat === "daily" || task.repeat === "weekly";

// "Mon, Fri" (Monday first)
export const formatDays = (days = []) =>
  [...days]
    .sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7))
    .map((d) => DAY_SHORT[d])
    .join(", ");

// Label shown on a task: "Daily" or "Mon, Fri"
export const repeatLabel = (task) => {
  if (task.repeat === "daily") return "Daily";
  if (task.repeat === "weekly") {
    const days = task.days || [];
    return days.length === 7 ? "Daily" : formatDays(days);
  }
  return "";
};

// First date on or after startDate that falls on one of the chosen weekdays
export const nextWeeklyDate = (startDate, days) => {
  const d = new Date(startDate + "T00:00:00");
  for (let i = 0; i < 7; i++) {
    if (days.includes(d.getDay())) return dateToString(d);
    d.setDate(d.getDate() + 1);
  }
  return startDate;
};

// Does this task appear on the given date?
export const appearsOn = (task, date) => {
  if (task.repeat === "daily") return date >= task.date;
  if (task.repeat === "weekly") {
    return date >= task.date && (task.days || []).includes(weekdayOf(date));
  }
  return task.date === date;
};

// Is this task done on the given date?
export const isDoneOn = (task, date) =>
  isRecurring(task) ? (task.doneDates || []).includes(date) : !!task.done;

// A repeating task whose occurrence on this date was rescheduled
export const isMovedOn = (task, date) =>
  isRecurring(task) && (task.movedDates || []).includes(date);

// Status of a task on a given (past) date: "done" | "moved" | "missed"
export const statusOn = (task, date) => {
  if (isDoneOn(task, date)) return "done";
  if (isMovedOn(task, date)) return "moved";
  return "missed";
};

// A task is missed if its time/day has passed and it is not done
export const isOverdue = (task) => {
  const today = todayString();
  const now = nowTimeString();
  if (isRecurring(task)) {
    return (
      appearsOn(task, today) &&
      !isDoneOn(task, today) &&
      !isMovedOn(task, today) &&
      !!task.time &&
      task.time < now
    );
  }
  if (task.done) return false;
  if (task.date < today) return true;
  return task.date === today && !!task.time && task.time < now;
};

// Progress for one day: how many tasks, how many done, and the percentage
export const getDayStats = (tasks, date) => {
  const list = tasks.filter((t) => appearsOn(t, date) && !isMovedOn(t, date));
  const total = list.length;
  const done = list.filter((t) => isDoneOn(t, date)).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  return { total, done, percent };
};

// Missed tasks, oldest first
export const getMissedTasks = (tasks) => {
  const today = todayString();
  return tasks.filter(isOverdue).sort((a, b) => {
    const da = isRecurring(a) ? today : a.date;
    const db = isRecurring(b) ? today : b.date;
    if (da !== db) return da.localeCompare(db);
    return (a.time || "").localeCompare(b.time || "");
  });
};

// Tasks shown for one day, sorted by time (no time goes last)
export const getDayTasks = (tasks, date) => {
  const pastView = date < todayString();
  return tasks
    .filter((t) => {
      if (!appearsOn(t, date)) return false;
      if (pastView) return true; // history: show everything with its status
      return !isOverdue(t) && !isMovedOn(t, date);
    })
    .sort((a, b) => {
      if (!a.time && !b.time) return 0;
      if (!a.time) return 1;
      if (!b.time) return -1;
      return a.time.localeCompare(b.time);
    });
};

// Countdown info for a task shown on viewDate:
// { text, level, includesTime }, or null when nothing should be shown
export const getRemaining = (task, viewDate) => {
  if (!task.time) return null;
  const today = todayString();

  if (viewDate === today) {
    if (isDoneOn(task, today)) return null; // completed tasks: no countdown
    return formatRemaining(msUntil(today, task.time));
  }
  if (viewDate > today) {
    return {
      text: formatFutureDue(viewDate, task.time),
      level: "far",
      includesTime: true,
    };
  }
  return null; // past days keep their status badge
};

// "Overdue by 45m" for the Missed box (days for tasks without a time)
export const overdueLabel = (task, occDate) => {
  if (task.time) return formatOverdue(msUntil(occDate, task.time));
  const n = -daysFromToday(occDate);
  return n > 0 ? `Overdue by ${n} ${n === 1 ? "day" : "days"}` : "";
};

// How often (in ms) the screen should refresh:
// every second in the last minute before a task is due, every 10 s while a
// timed task is still pending today, otherwise every 30 s
export const getTickInterval = (tasks) => {
  const today = todayString();
  let interval = 30000;

  tasks.forEach((t) => {
    if (
      !t.time ||
      !appearsOn(t, today) ||
      isDoneOn(t, today) ||
      isMovedOn(t, today)
    ) {
      return;
    }
    const ms = msUntil(today, t.time);
    if (ms > -60000 && ms < 65000) interval = Math.min(interval, 1000);
    else if (ms >= 65000) interval = Math.min(interval, 10000);
  });

  return interval;
};