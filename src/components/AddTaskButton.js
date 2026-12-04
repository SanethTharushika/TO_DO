import { Text, TouchableOpacity, StyleSheet } from "react-native";
import { useTheme } from "../context/ThemeContext";

// Floating button at the bottom right of the screen
export default function AddTaskButton({ onPress }) {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: colors.primary }]}
      onPress={onPress}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel="Add task"
    >
      <Text style={styles.plus}>+</Text>
      <Text style={styles.label}>Add task</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    position: "absolute",
    right: 20,
    bottom: 24,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 28,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  plus: { color: "#ffffff", fontSize: 22, fontWeight: "bold", marginRight: 8 },
  label: { color: "#ffffff", fontSize: 16, fontWeight: "bold" },
});