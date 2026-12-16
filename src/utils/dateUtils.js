const pad = (n) => String(n).padStart(2, "0");

export const dateToString = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const todayString = () => dateToString(new Date());

export const tomorrowString = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return dateToString(d);
};

export const yesterdayString = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dateToString(d);
};

export const nowTimeString = () => {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const toMinutes = (t) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

export const formatTime = (t) => {
  const [h, m] = t.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${pad(m)} ${suffix}`;
};

export const prettyDate = (dateString) =>
  new Date(dateString + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

export const dayLabel = (date) => {
  if (date === todayString()) return "Today";
  if (date === yesterdayString()) return "Yesterday";
  return new Date(date + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

// "02:45:30 PM" (12h) or "14:45:30" (24h)
export const formatClock = (date, use24h = false) => {
  const h = date.getHours();
  const m = pad(date.getMinutes());
  const s = pad(date.getSeconds());
  if (use24h) return `${pad(h)}:${m}:${s}`;
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${pad(hour12)}:${m}:${s} ${suffix}`;
};

export const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// 0 = Sunday ... 6 = Saturday
export const weekdayOf = (dateString) =>
  new Date(dateString + "T00:00:00").getDay();

// Milliseconds from now until a date + time (negative if it has passed).
// Built from local time, so it stays correct across midnight and DST changes.
export const msUntil = (date, time) =>
  new Date(`${date}T${time}:00`).getTime() - Date.now();

// Whole minutes until a date + time (rounded down, negative if passed)
export const minutesUntil = (date, time) =>
  Math.floor(msUntil(date, time) / 60000);

// 135 -> "2h 15m", 35 -> "35m", 1500 -> "1d 1h"
const spanText = (totalMinutes) => {
  const d = Math.floor(totalMinutes / 1440);
  const h = Math.floor((totalMinutes % 1440) / 60);
  const m = totalMinutes % 60;
  if (d > 0) return h > 0 ? `${d}d ${h}h` : `${d}d`;
  if (h > 0) return m > 0 ? `${h}h ${m}m` : `${h}h`;
  return `${m}m`;
};

// ms until due -> { text, level }
// level: "far" (1h+), "soon" (under 1h), "urgent" (under 15m), "now"
export const formatRemaining = (ms) => {
  if (ms <= 0) return { text: "Due now", level: "now" };
  if (ms < 60000) {
    return { text: "Due in less than a minute", level: "urgent" };
  }
  const minutes = Math.floor(ms / 60000);
  const level = minutes < 15 ? "urgent" : minutes < 60 ? "soon" : "far";
  return { text: `Due in ${spanText(minutes)}`, level };
};

// ms (negative) -> "Overdue by 45m"
export const formatOverdue = (ms) => {
  const minutes = Math.max(1, Math.floor(-ms / 60000));
  return `Overdue by ${spanText(minutes)}`;
};

// Calendar days between today and a date (1 = tomorrow)
export const daysFromToday = (date) => {
  const a = new Date(todayString() + "T00:00:00");
  const b = new Date(date + "T00:00:00");
  return Math.round((b - a) / 86400000);
};

// "Tomorrow at 9:00 AM" or "In 3 days at 9:00 AM"
export const formatFutureDue = (date, time) => {
  const n = daysFromToday(date);
  const when = n === 1 ? "Tomorrow" : `In ${n} days`;
  return time ? `${when} at ${formatTime(time)}` : when;
};