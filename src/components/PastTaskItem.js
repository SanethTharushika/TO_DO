import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useTheme } from "../context/ThemeContext";
import { formatTime } from "../utils/dateUtils";
import { isRecurring, repeatLabel } from "../utils/taskUtils";

const LABELS = {
  done: "✅ Completed",
  moved: "📅 Rescheduled",
  missed: "❌ Missed",
};

export default function PastTaskItem({
  task,
  status,
  onMarkDone,
  onReschedule,
  panel,
}) {
  const { colors } = useTheme();

  const badgeColors = {
    done: { backgroundColor: colors.noticeBg, color: colors.noticeText },
    moved: { backgroundColor: colors.panelBg, color: colors.link },
    missed: { backgroundColor: colors.missedBg, color: colors.missedAccent },
  };

  return (
    <View style={[styles.item, { borderBottomColor: colors.border }]}>
      <Text
        style={[
          styles.title,
          { color: colors.text },
          status === "done" && styles.done,
          status === "done" && { color: colors.muted },
        ]}
      >
        {task.title}
      </Text>
      <Text style={[styles.meta, { color: colors.muted }]}>
        {isRecurring(task) ? `🔁 ${repeatLabel(task)}  ` : ""}
        {task.time ? `⏰ ${formatTime(task.time)}` : ""}
      </Text>

      <Text style={[styles.badge, badgeColors[status]]}>{LABELS[status]}</Text>

      {status === "missed" && (
        <View style={styles.actions}>
          <TouchableOpacity onPress={onMarkDone}>
            <Text style={[styles.action, { color: colors.link }]}>
              ✅ Mark done
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onReschedule}>
            <Text style={[styles.action, { color: colors.link }]}>
              📅 Reschedule
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {panel}
    </View>
  );
}

const styles = StyleSheet.create({
  item: { paddingVertical: 12, borderBottomWidth: 1 },
  title: { fontSize: 16 },
  meta: { fontSize: 12, marginTop: 2 },
  done: { textDecorationLine: "line-through" },
  badge: {
    alignSelf: "flex-start",
    fontSize: 12,
    fontWeight: "600",
    borderRadius: 10,
    paddingVertical: 3,
    paddingHorizontal: 10,
    marginTop: 6,
    overflow: "hidden",
  },
  actions: { flexDirection: "row", flexWrap: "wrap", marginTop: 6 },
  action: { fontWeight: "600", marginRight: 16, marginBottom: 4 },
});