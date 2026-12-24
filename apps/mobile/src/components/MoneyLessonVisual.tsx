import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Pressable, Text, View } from "react-native";
import { useTheme } from "../theme/ThemeProvider";

export function MoneyLessonVisual({ subject = "return" }: { subject?: string }) {
  const c = useTheme().colors;
  const kind = /emergency|buffer/i.test(subject) ? "buffer" : /maturity|timeline|holding period|withdrawal/i.test(subject) ? "access" : /return|fees|tax|yield|net outcome/i.test(subject) ? "return" : /liquid|treasury|access/i.test(subject) ? "access" : "buffer";
  const [values, setValues] = useState({ return: 250, access: 60, buffer: 20000 });
  const [reducedMotion, setReducedMotion] = useState(true);
  const value = values[kind];
  const maximum = kind === "return" ? 1000 : kind === "access" ? 120 : 60000;
  const increment = kind === "return" ? 50 : kind === "access" ? 1 : 5000;
  const progress = useRef(new Animated.Value(value / maximum)).current;
  const title = kind === "return" ? "What do you actually keep?" : kind === "access" ? "Will your money be ready?" : "Give your buffer a job.";
  const label = kind === "return" ? "Annual costs" : kind === "access" ? "Day you need the money" : "Unexpected expense";
  const remaining = kind === "access" ? Math.max(0, 91 - value) : maximum - value;
  const amount = (number: number) => `KES ${number.toLocaleString("en-KE")}`;

  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => { if (active) setReducedMotion(enabled); }).catch(() => {});
    const listener = AccessibilityInfo.addEventListener("reduceMotionChanged", setReducedMotion);
    return () => { active = false; listener.remove(); };
  }, []);
  useEffect(() => {
    const animation = Animated.timing(progress, { toValue: value / maximum, duration: reducedMotion ? 0 : 450, useNativeDriver: false });
    animation.start();
    return () => animation.stop();
  }, [maximum, progress, reducedMotion, value]);

  return <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.border, paddingVertical: 20, gap: 14 }}>
    <Text style={{ color: c.textPrimary, fontSize: 22, lineHeight: 28, fontWeight: "600" }}>{title}</Text>
    <Text style={{ color: c.textSecondary, fontSize: 13, lineHeight: 19 }}>Illustrative example, not a product quote.</Text>
    {kind === "access" ? <View style={{ height: 74 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={{ height: 6, backgroundColor: c.borderStrong, top: 34 }} />
      <View style={{ position: "absolute", left: "75.83%", top: 8, height: 58, borderLeftWidth: 3, borderColor: c.primary }}><Text style={{ color: c.textPrimary, fontSize: 12, right: 22 }}>Day 91</Text></View>
      <Animated.View style={{ position: "absolute", left: progress.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }), transform: [{ translateX: -9 }], top: 27, width: 18, height: 18, backgroundColor: "#F28C6F", borderRadius: 3 }} />
    </View> : <View style={{ flexDirection: "row", height: 52, borderRadius: 4, overflow: "hidden", backgroundColor: "#139F9B" }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={{ marginLeft: "auto", height: "100%", width: progress.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }), backgroundColor: "#F28C6F" }} />
    </View>}
    {kind !== "access" ? <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}><View style={{ width: 12, height: 12, backgroundColor: "#139F9B" }} /><Text style={{ color: c.textSecondary, fontSize: 13 }}>{kind === "return" ? "Return after costs" : "Buffer remaining"}</Text></View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}><View style={{ width: 12, height: 12, backgroundColor: "#F28C6F" }} /><Text style={{ color: c.textSecondary, fontSize: 13 }}>{kind === "return" ? "Costs" : "Expense"}</Text></View>
    </View> : null}
    <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 12 }}>
      <Text style={{ color: c.textSecondary, fontSize: 14, lineHeight: 21 }}>{kind === "access" ? "Example maturity: day 91" : `${kind === "return" ? "Gross return" : "Starting buffer"}: ${amount(maximum)}`}</Text>
      <Text accessibilityLiveRegion="polite" style={{ color: c.textPrimary, fontSize: 15, lineHeight: 22, fontWeight: "600" }}>{kind === "access" ? `${remaining} days before maturity` : `${kind === "return" ? "Return after costs" : "Buffer remaining"}: ${amount(remaining)}`}</Text>
    </View>
    <Text style={{ color: c.textSecondary, fontSize: 14 }}>{label}</Text>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      {([-1, 0, 1] as const).map((direction) => direction === 0 ? (
        <Text key="value" style={{ flex: 1, color: c.textPrimary, fontSize: 18, fontWeight: "600" }}>{kind === "access" ? `Day ${value}` : amount(value)}</Text>
      ) : (
        <Pressable
          key={direction}
          accessibilityRole="button"
          accessibilityLabel={`${direction < 0 ? "Decrease" : "Increase"} ${label.toLowerCase()}`}
          disabled={direction < 0 ? value === 0 : value === maximum}
          accessibilityState={{ disabled: direction < 0 ? value === 0 : value === maximum }}
          onPress={() => setValues((current) => ({ ...current, [kind]: Math.max(0, Math.min(maximum, current[kind] + increment * direction)) }))}
          style={({ pressed }) => ({ width: 48, height: 48, borderWidth: 1, borderColor: c.borderStrong, borderRadius: 6, alignItems: "center", justifyContent: "center", opacity: pressed || (direction < 0 ? value === 0 : value === maximum) ? 0.45 : 1 })}
        >
          <Ionicons name={direction < 0 ? "remove" : "add"} size={20} color={c.textPrimary} />
        </Pressable>
      ))}
    </View>
    <Text style={{ color: c.textSecondary, fontSize: 14, lineHeight: 22 }}>{kind === "return" ? "KES 10,000 at an illustrative 10% gross annual return earns KES 1,000 before these costs. Tax is excluded." : kind === "access" ? value < 91 ? `You need the money ${remaining} days before this example matures. Check actual withdrawal terms.` : "The need date is at or after this example's maturity. Check settlement and withdrawal terms too." : "An expense draws down the money you set aside. No investment growth is assumed."}</Text>
  </View>;
}
