import { useState, useEffect } from "react";
import {
  View, Text, TouchableOpacity, FlatList, StyleSheet, SafeAreaView,
} from "react-native";
import { Calendar } from "react-native-calendars";
import { useTheme } from "../context/ThemeContext";
import {
  todayString, tomorrowString, nowTimeString, formatTime, prettyDate, weekdayOf,
} from "../utils/dateUtils";
import {
  isDoneOn, isRecurring, statusOn, getDayStats, getMissedTasks, getDayTasks,
  nextWeeklyDate, formatDays, getRemaining, getTickInterval,
} from "../utils/taskUtils";
import { buildMarkedDates } from "../utils/calendarUtils";

import CalendarDay from "../components/CalendarDay";
import ReminderAlerts from "../components/ReminderAlerts";
import MissedBox from "../components/MissedBox";
import ProgressCard from "../components/ProgressCard";
import TaskItem from "../components/TaskItem";
import PastTaskItem from "../components/PastTaskItem";
import ReschedulePanel from "../components/ReschedulePanel";
import ThemeToggle from "../components/ThemeToggle";
import Clock from "../components/Clock";
import TaskModal from "../components/TaskModal";
import AddTaskButton from "../components/AddTaskButton";

import useTasks from "../hooks/useTasks";
import useReminders from "../hooks/useReminders";
import useTick from "../hooks/useTick";
import ConfirmDeleteDialog from "../components/ConfirmDeleteDialog";

export default function HomeScreen() {
  const { colors, isDark } = useTheme();

  // ----- Data and background logic (hooks) -----
  const {
    tasks, loaded, addTask, updateTask, toggleTask,
    deleteTask, markDoneOn, rescheduleTask,
  } = useTasks();
  const { alerts, dismissAlert, permission, enableNotifications } =
    useReminders(tasks, loaded);
    useTick(getTickInterval(tasks));

  // ----- Screen state -----
  const [selectedDate, setSelectedDate] = useState(todayString());
  const [jumpCount, setJumpCount] = useState(0);
  const [notice, setNotice] = useState("");

  // Add / edit popup state
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [text, setText] = useState("");
  const [formDate, setFormDate] = useState(todayString());
  const [time, setTime] = useState("");
  const [repeatType, setRepeatType] = useState("none"); // "none" | "daily" | "weekly"
  const [repeatDays, setRepeatDays] = useState([]); // 0 = Sunday ... 6 = Saturday
  const [error, setError] = useState("");

  // Reschedule panel state
  const [reschedule, setReschedule] = useState(null); // { taskId, occDate }
  const [rDate, setRDate] = useState("");
  const [rTime, setRTime] = useState("");
  const [rError, setRError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Auto-hide the green notice
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(id);
  }, [notice]);

  // ----- Popup actions -----
  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setText("");
    setTime("");
    setRepeatType("none");
    setRepeatDays([]);
    setError("");
  };

  const openAdd = () => {
    cancelReschedule();
    setEditingId(null);
    setText("");
    setTime("");
    setRepeatType("none");
    setRepeatDays([]);
    setFormDate(selectedDate < todayString() ? todayString() : selectedDate);
    setError("");
    setFormOpen(true);
  };

  const startEdit = (task) => {
    cancelReschedule();
    setEditingId(task.id);
    setText(task.title);
    setTime(task.time || "");
    setRepeatType(isRecurring(task) ? task.repeat : "none");
    setRepeatDays(task.repeat === "weekly" ? task.days || [] : []);
    setFormDate(isRecurring(task) ? selectedDate : task.date);
    setError("");
    setFormOpen(true);
  };

  // Choosing "Custom days" pre-selects the weekday of the chosen date
  const changeRepeatType = (type) => {
    setRepeatType(type);
    if (type === "weekly" && repeatDays.length === 0) {
      setRepeatDays([weekdayOf(formDate)]);
    }
    setError("");
  };

  const toggleDay = (d) => {
    setRepeatDays((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
    );
    setError("");
  };

  // The task being edited, and whether its start date can be changed
  const editingTask = editingId ? tasks.find((t) => t.id === editingId) : null;
  const dateLocked =
    !!editingTask && isRecurring(editingTask) && repeatType !== "none";
  const lockedText = editingTask ? prettyDate(editingTask.date) : "";

  // Handles both adding a new task and saving an edit
  const submitTask = () => {
    const title = text.trim();
    if (!title) {
      setError("Please enter a task name.");
      return;
    }

    if (repeatType === "weekly" && repeatDays.length === 0) {
      setError("Pick at least one day of the week.");
      return;
    }

    if (!dateLocked) {
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(formDate) ||
        isNaN(new Date(formDate + "T00:00:00").getTime())
      ) {
        setError("Pick a valid date.");
        return;
      }
      if (formDate < todayString()) {
        setError("Choose today or a future date.");
        return;
      }
    }

    if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
      setError("Use the time format HH:MM, for example 14:30.");
      return;
    }

    // Past-time check: only for one-time tasks, and only when the time
    // or date was actually changed
    const original = editingTask;
    const changed =
      !original || time !== original.time || formDate !== original.date;
    if (
      repeatType === "none" &&
      time &&
      formDate === todayString() &&
      time < nowTimeString() &&
      changed
    ) {
      setError("That time has already passed today.");
      return;
    }

    const days = repeatType === "weekly" ? repeatDays : [];

    if (editingId) {
      updateTask(editingId, {
        title,
        time,
        repeat: repeatType,
        days,
        date: formDate,
      });
      setNotice("✏️ Task updated");
    } else {
      addTask({ title, date: formDate, time, repeat: repeatType, days });
      if (repeatType === "weekly") {
        setNotice(`✅ Task added · repeats every ${formatDays(days)}`);
      } else if (repeatType === "daily") {
        setNotice("✅ Daily task added");
      } else {
        setNotice(`✅ Task added for ${prettyDate(formDate)}`);
      }
    }

    // Show the day the task appears on (the first matching day for custom days)
    if (!dateLocked) {
      const showDate =
        repeatType === "weekly" ? nextWeeklyDate(formDate, repeatDays) : formDate;
      if (showDate !== selectedDate) setSelectedDate(showDate);
    }
    closeForm();
  };

  const handleDelete = (id) => {
    if (id === editingId) closeForm();
    if (reschedule && reschedule.taskId === id) cancelReschedule();
    deleteTask(id);
  };

    // Ask first, delete only after the user confirms
  const requestDelete = (id) => {
    const task = tasks.find((t) => t.id === id);
    if (task) setDeleteTarget(task);
  };

  const confirmDelete = () => {
    if (deleteTarget) handleDelete(deleteTarget.id);
    setDeleteTarget(null);
  };

  // ----- Reschedule actions -----
  const startReschedule = (task, occDate) => {
    if (editingId) closeForm();
    setReschedule({ taskId: task.id, occDate });
    setRDate(tomorrowString());
    setRTime(task.time || "");
    setRError("");
  };

  const cancelReschedule = () => {
    setReschedule(null);
    setRError("");
  };

  const isRescheduling = (taskId, occDate) =>
    !!reschedule &&
    reschedule.taskId === taskId &&
    reschedule.occDate === occDate;

  const saveReschedule = () => {
    if (!reschedule) return;
    const task = tasks.find((t) => t.id === reschedule.taskId);
    if (!task) {
      cancelReschedule();
      return;
    }

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(rDate) ||
      isNaN(new Date(rDate + "T00:00:00").getTime())
    ) {
      setRError("Pick a valid date.");
      return;
    }
    if (rDate < todayString()) {
      setRError("Choose today or a future date.");
      return;
    }
    if (rTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(rTime)) {
      setRError("Use the time format HH:MM, for example 14:30.");
      return;
    }
    if (rDate === todayString() && rTime && rTime < nowTimeString()) {
      setRError("That time has already passed today. Pick a later time.");
      return;
    }

    rescheduleTask(reschedule.taskId, reschedule.occDate, rDate, rTime);

    setNotice(
      `📅 "${task.title}" moved to ${prettyDate(rDate)}${
        rTime ? " at " + formatTime(rTime) : ""
      }`
    );
    cancelReschedule();
  };

  // The reschedule panel, shown under the task being rescheduled
  const renderPanel = (task, occDate) =>
    isRescheduling(task.id, occDate) ? (
      <ReschedulePanel
        date={rDate}
        time={rTime}
        error={rError}
        onDateChange={(v) => {
          setRDate(v);
          setRError("");
        }}
        onTimeChange={(v) => {
          setRTime(v);
          setRError("");
        }}
        onSave={saveReschedule}
        onCancel={cancelReschedule}
      />
    ) : null;

  // ----- Derived data -----
  const today = todayString();
  const pastView = selectedDate < today;
  const stats = getDayStats(tasks, selectedDate);
  const markedDates = buildMarkedDates(tasks, selectedDate);
  const missedTasks = getMissedTasks(tasks);
  const dayTasks = getDayTasks(tasks, selectedDate);

    // The nearest unfinished timed task today gets the "Next up" mark
  const nextUp =
    selectedDate === today
      ? dayTasks.find((t) => t.time && !isDoneOn(t, today))
      : null;

  const pastDone = pastView
    ? dayTasks.filter((t) => statusOn(t, selectedDate) === "done").length
    : 0;
  const pastMissed = pastView
    ? dayTasks.filter((t) => statusOn(t, selectedDate) === "missed").length
    : 0;

  const header = (
    <View>
      <View style={styles.headerRow}>
        <Text style={[styles.heading, { color: colors.text }]}>My To-Do</Text>
        <ThemeToggle />
      </View>

      <Clock />

      {notice !== "" && (
        <View style={[styles.noticeBox, { backgroundColor: colors.noticeBg }]}>
          <Text style={[styles.noticeText, { color: colors.noticeText }]}>
            {notice}
          </Text>
        </View>
      )}

      <MissedBox
        tasks={pastView ? [] : missedTasks}
        today={today}
        onDone={markDoneOn}
        onReschedule={startReschedule}
        onDelete={requestDelete}
        renderPanel={renderPanel}
      />

      <Calendar
        key={`${isDark ? "calendar-dark" : "calendar-light"}-${jumpCount}`}
        current={selectedDate}
        dayComponent={CalendarDay}
        onDayPress={(day) => {
          cancelReschedule();
          setSelectedDate(day.dateString);
          setError("");
        }}
        markedDates={markedDates}
        theme={{
          backgroundColor: colors.card,
          calendarBackground: colors.card,
          textSectionTitleColor: colors.muted,
          dayTextColor: colors.calendarText,
          monthTextColor: colors.text,
          todayTextColor: colors.link,
          arrowColor: colors.link,
          selectedDayBackgroundColor: colors.primary,
          selectedDayTextColor: "#ffffff",
          textDisabledColor: colors.otherMonth,
        }}
        style={[
          styles.calendar,
          { borderColor: colors.border, backgroundColor: colors.card },
        ]}
      />

      <Text style={[styles.legend, { color: colors.muted }]}>
        🟣 Upcoming   ·   Bar under a date = % completed
      </Text>

      <TouchableOpacity
        onPress={() => {
          cancelReschedule();
          setSelectedDate(todayString());
          setJumpCount((n) => n + 1);
          setError("");
        }}
      >
        <Text style={[styles.todayLink, { color: colors.link }]}>
          Jump to today
        </Text>
      </TouchableOpacity>

      {permission === "default" && (
        <TouchableOpacity
          style={[styles.notifBtn, { borderColor: colors.link }]}
          onPress={enableNotifications}
        >
          <Text style={[styles.notifText, { color: colors.link }]}>
            🔔 Enable notifications
          </Text>
        </TouchableOpacity>
      )}

      <Text style={[styles.dateTitle, { color: colors.text }]}>
        {prettyDate(selectedDate)}
      </Text>
      <Text style={[styles.count, { color: colors.muted }]}>
        {dayTasks.length} {dayTasks.length === 1 ? "task" : "tasks"}
        {pastView && dayTasks.length > 0
          ? `  ·  ✅ ${pastDone} completed  ·  ❌ ${pastMissed} missed`
          : ""}
      </Text>

      {selectedDate <= today && (
        <ProgressCard stats={stats} isToday={selectedDate === today} />
      )}

      {pastView && (
        <Text style={[styles.hint, { color: colors.muted }]}>
          📜 Past day, view only. You can reschedule missed tasks.
        </Text>
      )}
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={styles.container}>
        <ReminderAlerts alerts={alerts} onDismiss={dismissAlert} />

        <FlatList
          data={dayTasks}
          extraData={{ reschedule, rDate, rTime, rError, selectedDate, isDark }}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={header}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={[styles.empty, { color: colors.muted }]}>
              {pastView ? "No tasks on this day." : "No tasks for this day."}
            </Text>
          }
          renderItem={({ item }) => {
            if (pastView) {
              return (
                <PastTaskItem
                  task={item}
                  status={statusOn(item, selectedDate)}
                  onMarkDone={() => markDoneOn(item, selectedDate)}
                  onReschedule={() => startReschedule(item, selectedDate)}
                  panel={renderPanel(item, selectedDate)}
                />
              );
            }
            return (
              <TaskItem
                task={item}
                done={isDoneOn(item, selectedDate)}
                locked={selectedDate > today}
                remaining={getRemaining(item, selectedDate)}
                isNext={!!nextUp && nextUp.id === item.id}
                onToggle={
                  selectedDate > today
                    ? undefined
                    : () => toggleTask(item.id, selectedDate)
                }
                onEdit={() => startEdit(item)}
                onDelete={() => requestDelete(item.id)}
              />
            );
          }}
        />

        {/* Floating button: today and future days only */}
        {!pastView && <AddTaskButton onPress={openAdd} />}
      </View>

      <TaskModal
        visible={formOpen}
        isEditing={!!editingId}
        text={text}
        date={formDate}
        time={time}
        repeatType={repeatType}
        days={repeatDays}
        dateLocked={dateLocked}
        lockedText={lockedText}
        error={error}
        onTextChange={(v) => {
          setText(v);
          setError("");
        }}
        onDateChange={(v) => {
          setFormDate(v);
          setError("");
        }}
        onTimeChange={(v) => {
          setTime(v);
          setError("");
        }}
        onRepeatTypeChange={changeRepeatType}
        onToggleDay={toggleDay}
        onSubmit={submitTask}
        onClose={closeForm}
      />
        <ConfirmDeleteDialog
          task={deleteTarget}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={confirmDelete}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, width: "100%", maxWidth: 600, alignSelf: "center", paddingHorizontal: 20, paddingTop: 40 },
  listContent: { paddingBottom: 100 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  heading: { fontSize: 28, fontWeight: "bold" },
  calendar: { borderWidth: 1, borderRadius: 12 },
  legend: { fontSize: 12, marginTop: 8 },
  todayLink: { textAlign: "right", marginTop: 4, fontWeight: "600" },
  notifBtn: { alignSelf: "flex-start", borderWidth: 1, borderRadius: 16, paddingVertical: 6, paddingHorizontal: 14, marginTop: 8 },
  notifText: { fontWeight: "600" },
  dateTitle: { fontSize: 18, fontWeight: "bold", marginTop: 12 },
  count: { marginBottom: 12 },
  hint: { marginBottom: 12 },
  empty: { textAlign: "center", marginTop: 20 },
  noticeBox: { borderRadius: 12, padding: 12, marginBottom: 12 },
  noticeText: { fontWeight: "600" },
});