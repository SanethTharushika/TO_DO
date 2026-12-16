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
        {/* Plus drawn with two bars, so it is exactly centered on every device */}
        <View style={styles.plus}>
          <View style={styles.barHorizontal} />
          <View style={styles.barVertical} />
        </View>
      </Pressable>
    </View>
  );
}

const PLUS_SIZE = 24;
const BAR = 4;
const OFFSET = (PLUS_SIZE - BAR) / 2; // 10, a whole number, so the edges stay sharp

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
  plus: { width: PLUS_SIZE, height: PLUS_SIZE },
  barHorizontal: {
    position: "absolute",
    left: 0,
    top: OFFSET,
    width: PLUS_SIZE,
    height: BAR,
    borderRadius: BAR / 2,
    backgroundColor: "#ffffff",
  },
  barVertical: {
    position: "absolute",
    top: 0,
    left: OFFSET,
    width: BAR,
    height: PLUS_SIZE,
    borderRadius: BAR / 2,
    backgroundColor: "#ffffff",
  },
  tooltip: {
    marginRight: 10,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  tooltipText: { fontSize: 13, fontWeight: "600" },
});