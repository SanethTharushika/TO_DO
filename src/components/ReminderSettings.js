import { useEffect, useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Platform,
} from "react-native";
import { useTheme } from "../context/ThemeContext";
import { VAPID_PUBLIC_KEY } from "../constants/push";
import {
  isIOS, isStandalone, isPushSupported, getSubscription,
  subscribeToPush, unsubscribeFromPush,
} from "../utils/push";

export default function ReminderSettings() {
  const { colors } = useTheme();
  // "loading" | "needs-install" | "unsupported" | "denied" | "off" | "on"
  const [status, setStatus] = useState("loading");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [json, setJson] = useState("");

  useEffect(() => {
    if (Platform.OS !== "web") return;
    let cancelled = false;

    (async () => {
      if (isIOS() && !isStandalone()) {
        if (!cancelled) setStatus("needs-install");
        return;
      }
      if (!isPushSupported()) {
        if (!cancelled) setStatus("unsupported");
        return;
      }
      if (Notification.permission === "denied") {
        if (!cancelled) setStatus("denied");
        return;
      }
      const sub = await getSubscription();
      if (!cancelled) {
        setStatus(sub && Notification.permission === "granted" ? "on" : "off");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  if (Platform.OS !== "web" || status === "loading") return null;

  const enable = async () => {
    setBusy(true);
    setMessage("");
    try {
      await subscribeToPush(VAPID_PUBLIC_KEY);
      setStatus("on");
    } catch (e) {
      if (Notification.permission === "denied") setStatus("denied");
      else setMessage(`Could not enable reminders: ${e && e.message ? e.message : "unknown error"}`);
    }
    setBusy(false);
  };

  const disable = async () => {
    setBusy(true);
    try {
      await unsubscribeFromPush();
      setStatus("off");
      setJson("");
    } catch (e) {
      setMessage("Could not turn off reminders.");
    }
    setBusy(false);
  };

  // TEMPORARY (stage 1 test): copy the subscription so a test push can be sent
  const copyTestData = async () => {
    const sub = await getSubscription();
    if (!sub) return;
    const text = JSON.stringify(sub);
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Copied. Paste it into subscription.json on your computer.");
      setJson("");
    } catch (e) {
      setMessage("Copy it manually from the box below.");
      setJson(text);
    }
  };

  const Button = ({ label, onPress, primary }) => (
    <TouchableOpacity
      style={[
        styles.button,
        primary
          ? { backgroundColor: colors.primary }
          : { borderColor: colors.border, borderWidth: 1 },
      ]}
      onPress={onPress}
      disabled={busy}
    >
      <Text style={{ color: primary ? "#ffffff" : colors.text, fontWeight: "600" }}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      {status === "needs-install" && (
        <Text style={[styles.text, { color: colors.muted }]}>
          📲 For reminders when the app is closed, add this app to your Home
          Screen (Share → Add to Home Screen) and open it from the icon.
        </Text>
      )}

      {status === "unsupported" && (
        <Text style={[styles.text, { color: colors.muted }]}>
          Background reminders are not supported in this browser.
        </Text>
      )}

      {status === "denied" && (
        <Text style={[styles.text, { color: colors.muted }]}>
          🔕 Notifications are blocked. Allow them in your browser or phone
          settings, then reload the app.
        </Text>
      )}

      {status === "off" && (
        <Button
          primary
          label="🔔 Enable background reminders"
          onPress={enable}
        />
      )}

      {status === "on" && (
        <View>
          <Text style={[styles.text, { color: colors.text }]}>
            ✅ Background reminders are on for this device.
          </Text>
          <View style={styles.row}>
            <Button label="Copy test data" onPress={copyTestData} />
            <Button label="Turn off" onPress={disable} />
          </View>
        </View>
      )}

      {message !== "" && (
        <Text style={[styles.message, { color: colors.muted }]}>{message}</Text>
      )}

      {json !== "" && (
        <TextInput
          style={[
            styles.json,
            { borderColor: colors.border, color: colors.text },
          ]}
          value={json}
          multiline
          editable={false}
          selectTextOnFocus
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 12, padding: 12, marginTop: 8 },
  text: { fontSize: 14, lineHeight: 20 },
  row: { flexDirection: "row", marginTop: 10 },
  button: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: "center",
    marginRight: 8,
  },
  message: { fontSize: 13, marginTop: 8 },
  json: { borderWidth: 1, borderRadius: 8, padding: 8, marginTop: 8, fontSize: 11, maxHeight: 140 },
});