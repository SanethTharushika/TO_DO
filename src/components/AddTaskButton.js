import { useState } from "react";
import { View, Text, Pressable, StyleSheet, Platform } from "react-native";
import { useTheme } from "../context/ThemeContext";

// Floating round "+" button at the bottom right of the screen
export default function AddTaskButton({ onPress }) {
  const { colors } = useTheme();
  const [hovered, setHovered] = useState(false);

  return (
    <View style={styles.wrap}>
      {/* Tooltip: desktop web only */}
      {Platform.OS === "web" && hovered && (
        <View style={[styles.tooltip, { backgroundColor: colors.text }]}>
          <Text style={[styles.tooltipText, { color: colors.background }]}>
            Add task
          </Text>
        </View>
      )}

      <Pressable
        onPress={onPress}
        onHoverIn={() => setHovered(true)}
        onHoverOut={() => setHovered(false)}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: colors.primary },
          hovered && styles.buttonHover,
          pressed && styles.buttonPressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Add task"
      >
        <Text style={styles.plus}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    right: 20,
    bottom: 24,
    flexDirection: "row",
    alignItems: "center",
  },
  button: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  buttonHover: { transform: [{ scale: 1.08 }] },
  buttonPressed: { transform: [{ scale: 0.95 }] },
  plus: {
    color: "#ffffff",
    fontSize: 32,
    lineHeight: 34,
    fontWeight: "bold",
    textAlign: "center",
    includeFontPadding: false,
  },
  tooltip: {
    marginRight: 10,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  tooltipText: { fontSize: 13, fontWeight: "600" },
});