import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useTheme } from "../context/ThemeContext";
import { formatTime } from "../utils/dateUtils";
import { isRecurring, repeatLabel } from "../utils/taskUtils";

export default function TaskItem({
  task,
  done,
  locked,
  onToggle,
  onEdit,
  onDelete,
}) {
  const { colors } = useTheme();

  return (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <TouchableOpacity
        style={{ flex: 1 }}
        onPress={locked ? undefined : onToggle}
        disabled={locked}
        activeOpacity={locked ? 1 : 0.2}
      >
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
          {task.time ? `⏰ ${formatTime(task.time)}  ` : ""}
          {locked ? "Available on this day" : ""}
        </Text>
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
  done: { textDecorationLine: "line-through" },
  icon: { fontSize: 20, paddingLeft: 12 },
});