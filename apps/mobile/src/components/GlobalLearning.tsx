import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NativeVisual } from "./NativeVisual";

export function GlobalLearning({ onOpenLearn }: { onOpenLearn?: () => void }) {
  return (
    <View style={styles.section}>
      <View style={styles.copy}>
        <Text style={styles.title} accessibilityRole="header">
          Start in Kenya. Understand the wider market.
        </Text>
        <Text style={styles.body}>
          Keep the currency, access rules, and provider checks in view when
          exploring a global product.
        </Text>
        {onOpenLearn ? (
          <Pressable
            accessibilityRole="button"
            onPress={onOpenLearn}
            style={styles.link}
          >
            <Text style={styles.linkText}>Explore learning tracks</Text>
            <Ionicons name="arrow-forward" size={18} color="#7DDCDD" />
          </Pressable>
        ) : null}
      </View>
      <NativeVisual kind="globe" />
    </View>
  );
}
const styles = StyleSheet.create({
  section: { marginHorizontal: -18, backgroundColor: "#050A17" },
  copy: { paddingHorizontal: 20, paddingTop: 32 },
  title: { color: "#E5F1FF", fontSize: 28, lineHeight: 34, fontWeight: "600" },
  body: { color: "#B5CDE4", fontSize: 15, lineHeight: 24, marginTop: 16 },
  link: {
    minHeight: 48,
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    marginTop: 12,
  },
  linkText: { color: "#7DDCDD", fontSize: 14, fontWeight: "600" },
});
