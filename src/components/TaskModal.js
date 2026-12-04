import { useEffect } from "react";
import {
  Modal, View, Text, TextInput, TouchableOpacity, Pressable, ScrollView,
  KeyboardAvoidingView, Platform, StyleSheet,
} from "react-native";
import { useTheme } from "../context/ThemeContext";
import DateField from "./DateField";
import TimeField from "./TimeField";

export default function TaskModal({
  visible,
  isEditing,
  text,
  date,
  time,
  repeatDaily,
  dateLocked,
  lockedText,
  error,
  onTextChange,
  onDateChange,
  onTimeChange,
  onToggleRepeat,
  onSubmit,
  onClose,
}) {
  const { colors } = useTheme();

  // Esc closes the popup on web
  useEffect(() => {
    if (!visible || Platform.OS !== "web" || typeof document === "undefined") {
      return;
    }
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [visible, onClose]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose} // Android back button
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* Tapping the dark backdrop closes the popup */}
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityLabel="Close popup"
        >
          {/* Tapping inside the card does not close it */}
          <Pressable
            style={[
              styles.card,
              { backgroundColor: colors.background, borderColor: colors.border },
            ]}
            onPress={() => {}}
            accessibilityViewIsModal
            accessibilityLabel={isEditing ? "Edit task" : "Add task"}
          >
            <ScrollView keyboardShouldPersistTaps="handled">
              <View style={styles.header}>
                <Text style={[styles.title, { color: colors.text }]}>
                  {isEditing ? "✏️ Edit task" : "New task"}
                </Text>
                <TouchableOpacity
                  onPress={onClose}
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                >
                  <Text style={[styles.close, { color: colors.link }]}>✕</Text>
                </TouchableOpacity>
              </View>

              <TextInput
                style={[
                  styles.input,
                  {
                    borderColor: colors.border,
                    backgroundColor: colors.inputBg,
                    color: colors.text,
                  },
                ]}
                placeholder="Task name..."
                placeholderTextColor={colors.muted}
                value={text}
                onChangeText={onTextChange}
                onSubmitEditing={onSubmit}
                returnKeyType="done"
                autoFocus
              />

              <View style={styles.row}>
                <Text style={[styles.label, { color: colors.muted }]}>
                  📅 Date
                </Text>
                {dateLocked ? (
                  <Text style={[styles.locked, { color: colors.text }]}>
                    {lockedText}
                  </Text>
                ) : (
                  <DateField value={date} onChange={onDateChange} />
                )}
              </View>

              <View style={styles.row}>
                <Text style={[styles.label, { color: colors.muted }]}>
                  ⏰ Time (optional)
                </Text>
                <TimeField value={time} onChange={onTimeChange} />
                {time !== "" && (
                  <TouchableOpacity onPress={() => onTimeChange("")}>
                    <Text style={[styles.clear, { color: colors.link }]}>
                      Clear
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              <TouchableOpacity
                style={[
                  styles.chip,
                  { borderColor: colors.border },
                  repeatDaily && {
                    backgroundColor: colors.primary,
                    borderColor: colors.primary,
                  },
                ]}
                onPress={onToggleRepeat}
              >
                <Text
                  style={
                    repeatDaily
                      ? styles.chipTextActive
                      : { color: colors.text }
                  }
                >
                  🔁 Repeat daily {repeatDaily ? "(on)" : ""}
                </Text>
              </TouchableOpacity>

              {error !== "" && (
                <Text style={[styles.error, { color: colors.danger }]}>
                  {error}
                </Text>
              )}

              <View style={styles.actions}>
                <TouchableOpacity onPress={onClose}>
                  <Text style={[styles.cancel, { color: colors.link }]}>
                    Cancel
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.saveBtn, { backgroundColor: colors.primary }]}
                  onPress={onSubmit}
                >
                  <Text style={styles.saveText}>
                    {isEditing ? "Save" : "Add task"}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    width: "100%",
    maxWidth: 480,
    maxHeight: "90%",
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  title: { fontSize: 20, fontWeight: "bold" },
  close: { fontSize: 22, fontWeight: "600", paddingHorizontal: 4 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 14,
  },
  row: { flexDirection: "row", alignItems: "center", marginBottom: 14 },
  label: { marginRight: 10 },
  locked: { flex: 1, fontWeight: "600" },
  clear: { marginLeft: 10, fontWeight: "600" },
  chip: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  chipTextActive: { color: "#ffffff", fontWeight: "600" },
  error: { marginBottom: 10 },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginTop: 4,
  },
  cancel: { fontWeight: "600", marginRight: 20 },
  saveBtn: { borderRadius: 8, paddingVertical: 10, paddingHorizontal: 22 },
  saveText: { color: "#ffffff", fontWeight: "bold" },
});