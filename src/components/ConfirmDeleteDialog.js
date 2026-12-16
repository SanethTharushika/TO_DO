import { useEffect, useRef, useState } from "react";
import {
  Modal, View, Text, TouchableOpacity, Pressable, Animated, Easing,
  StyleSheet, Platform,
} from "react-native";
import { useTheme } from "../context/ThemeContext";
import { isRecurring } from "../utils/taskUtils";

const USE_NATIVE_DRIVER = Platform.OS !== "web";
const DELETE_RED = "#dc2626"; // white text on this has good contrast in both themes

// Compact delete confirmation. Pass the task to delete, or null to hide it.
export default function ConfirmDeleteDialog({ task, onCancel, onConfirm }) {
  const { colors } = useTheme();

  // Keep the last task while the closing animation plays
  const [shown, setShown] = useState(null);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (task) {
      setShown(task);
      Animated.timing(progress, {
        toValue: 1,
        duration: 180,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }).start();
    } else if (shown) {
      Animated.timing(progress, {
        toValue: 0,
        duration: 140,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }).start(({ finished }) => {
        if (finished) setShown(null);
      });
    }
  }, [task]); // eslint-disable-line react-hooks/exhaustive-deps

  // Esc cancels on web
  useEffect(() => {
    if (!task || Platform.OS !== "web" || typeof document === "undefined") {
      return;
    }
    const onKey = (e) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [task, onCancel]);

  if (!shown) return null;

  const scale = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.9, 1],
  });
  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [12, 0],
  });

  return (
    <Modal
      visible
      transparent
      animationType="none"
      onRequestClose={onCancel} // Android back button
      statusBarTranslucent
    >
      <View style={styles.root}>
        {/* Dimmed background */}
        <Animated.View
          style={[StyleSheet.absoluteFill, styles.dim, { opacity: progress }]}
        />

        {/* Tapping outside the card cancels */}
        <Pressable
          style={styles.center}
          onPress={onCancel}
          accessibilityLabel="Cancel and close"
        >
          <Animated.View
            style={[
              styles.card,
              { backgroundColor: colors.background, borderColor: colors.border },
              { opacity: progress, transform: [{ translateY }, { scale }] },
            ]}
          >
            {/* Taps inside the card do not close it */}
            <Pressable
              onPress={() => {}}
              style={styles.content}
              accessibilityRole="alert"
              accessibilityViewIsModal
            >
              <View style={[styles.iconCircle, { backgroundColor: colors.missedBg }]}>
                <Text style={styles.icon}>🗑️</Text>
              </View>

              <Text style={[styles.title, { color: colors.text }]}>
                Delete task?
              </Text>

              <Text
                style={[styles.taskName, { color: colors.text }]}
                numberOfLines={2}
              >
                “{shown.title}”
              </Text>

              <Text style={[styles.warning, { color: colors.muted }]}>
                This action cannot be undone.
              </Text>
              {isRecurring(shown) && (
                <Text style={[styles.warning, { color: colors.muted }]}>
                  All repeats and history of this task will be removed.
                </Text>
              )}

              <View style={styles.buttons}>
                <TouchableOpacity
                  style={[styles.button, styles.cancelBtn, { borderColor: colors.border }]}
                  onPress={onCancel}
                  accessibilityRole="button"
                  accessibilityLabel="Cancel"
                >
                  <Text style={[styles.cancelText, { color: colors.text }]}>
                    Cancel
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.button, styles.deleteBtn]}
                  onPress={onConfirm}
                  accessibilityRole="button"
                  accessibilityLabel="Delete task"
                >
                  <Text style={styles.deleteText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </Pressable>
          </Animated.View>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  dim: { backgroundColor: "rgba(0,0,0,0.5)" },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    width: "100%",
    maxWidth: 320,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  content: { padding: 20, alignItems: "center" },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  icon: { fontSize: 24 },
  title: { fontSize: 18, fontWeight: "bold", marginBottom: 6 },
  taskName: {
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 8,
  },
  warning: { fontSize: 13, textAlign: "center", marginBottom: 2 },
  buttons: { flexDirection: "row", marginTop: 18, width: "100%" },
  button: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: "center",
  },
  cancelBtn: { borderWidth: 1, marginRight: 10 },
  cancelText: { fontWeight: "600" },
  deleteBtn: { backgroundColor: DELETE_RED },
  deleteText: { color: "#ffffff", fontWeight: "bold" },
});