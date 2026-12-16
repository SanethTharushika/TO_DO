import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useTheme } from "../context/ThemeContext";
import { formatTime } from "../utils/dateUtils";
import { isRecurring, repeatLabel } from "../utils/taskUtils";

export default function TaskItem({
  task,
  done,
  locked,
  remaining, // { text, level, includesTime } or null
  isNext, // the nearest unfinished timed task today
  onToggle,
  onEdit,
  onDelete,
}) {
  const { colors } = useTheme();

  // neutral -> orange (under 1 hour) -> red (under 15 minutes)
  const levelColor = {
    far: colors.muted,
    soon: colors.warningText,
    urgent: colors.danger,
    now: colors.danger,
  };

  // Future days show "Tomorrow at 9:00 AM" instead of the plain clock time
  const showClock = task.time && !(remaining && remaining.includesTime);

  return (
    <View
      style={[
        styles.row,
        { borderBottomColor: colors.border },
        isNext && {
          borderLeftWidth: 3,
          borderLeftColor: colors.primary,
          paddingLeft: 10,
        },
      ]}
    >
      <TouchableOpacity
        style={{ flex: 1 }}
        onPress={locked ? undefined : onToggle}
        disabled={locked}
        activeOpacity={locked ? 1 : 0.2}
      >
        {isNext && (
          <Text style={[styles.nextBadge, { backgroundColor: colors.primary }]}>
            NEXT UP
          </Text>
        )}

        <Text
          style={[
            styles.title,
            { color: colors.text },
            locked && { color: colors.muted },
            !locked && done && styles.done,
            !locked && done && { color: colors.muted },
          ]}
        >
          {locked ? "🔒 " : done ? "✅ " : "⬜ "}
          {task.title}
        </Text>

        <Text style={[styles.meta, { color: colors.muted }]}>
          {isRecurring(task) ? `🔁 ${repeatLabel(task)}  ` : ""}
          {showClock ? `⏰ ${formatTime(task.time)}  ` : ""}
          {remaining ? (
            <Text
              style={[styles.remaining, { color: levelColor[remaining.level] }]}
            >
              {remaining.text}
            </Text>
          ) : null}
        </Text>

        {locked && (
          <Text style={[styles.meta, { color: colors.muted }]}>
            Available on this day
          </Text>
        )}
      </TouchableOpacity>
      <TouchableOpacity onPress={onEdit}>
        <Text style={styles.icon}>✏️</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={onDelete}>
        <Text style={styles.icon}>🗑️</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  title: { fontSize: 16 },
  meta: { fontSize: 12, marginTop: 2 },
  remaining: { fontWeight: "600" },
  done: { textDecorationLine: "line-through" },
  icon: { fontSize: 20, paddingLeft: 12 },
  nextBadge: {
    alignSelf: "flex-start",
    color: "#ffffff",
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 0.5,
    borderRadius: 8,
    paddingVertical: 2,
    paddingHorizontal: 8,
    marginBottom: 4,
    overflow: "hidden",
  },
});