import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useTheme } from "../context/ThemeContext";
import { dayLabel, formatTime } from "../utils/dateUtils";
import { isRecurring, overdueLabel } from "../utils/taskUtils";

export default function MissedBox({
  tasks,
  today,
  onDone,
  onReschedule,
  onDelete,
  renderPanel,
}) {
  const { colors } = useTheme();

  if (tasks.length === 0) return null;

  return (
    <View
      style={[
        styles.box,
        { backgroundColor: colors.missedBg, borderColor: colors.missedBorder },
      ]}
    >
      <Text style={[styles.title, { color: colors.missedAccent }]}>
        ⚠️ Missed ({tasks.length})
      </Text>

      {tasks.map((t) => {
        const occ = isRecurring(t) ? today : t.date;
        const late = overdueLabel(t, occ);

        return (
          <View
            key={t.id}
            style={[styles.row, { borderTopColor: colors.missedBorder }]}
          >
            <Text style={[styles.text, { color: colors.missedText }]}>
              {t.title}
            </Text>
            <Text style={[styles.meta, { color: colors.missedAccent }]}>
              {isRecurring(t) ? "🔁 " : ""}
              {dayLabel(occ)}
              {t.time ? ` · ${formatTime(t.time)}` : ""}
              {late ? <Text style={styles.late}> · {late}</Text> : null}
            </Text>

            <View style={styles.actions}>
              <TouchableOpacity onPress={() => onDone(t, occ)}>
                <Text style={[styles.action, { color: colors.link }]}>
                  ✅ Done
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => onReschedule(t, occ)}>
                <Text style={[styles.action, { color: colors.link }]}>
                  📅 Reschedule
                </Text>
              </TouchableOpacity>
              {!isRecurring(t) && (
                <TouchableOpacity onPress={() => onDelete(t.id)}>
                  <Text style={styles.action}>🗑️</Text>
                </TouchableOpacity>
              )}
            </View>

            {renderPanel(t, occ)}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 12 },
  title: { fontSize: 16, fontWeight: "bold", marginBottom: 8 },
  row: { paddingVertical: 8, borderTopWidth: 1 },
  text: { fontSize: 16 },
  meta: { fontSize: 12, marginTop: 2 },
  late: { fontWeight: "bold" },
  actions: { flexDirection: "row", flexWrap: "wrap", marginTop: 6 },
  action: { fontWeight: "600", marginRight: 16, marginBottom: 4 },
});