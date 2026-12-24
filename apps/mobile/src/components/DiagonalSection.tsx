import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo, Animated, AppState, Easing, StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Polygon, Stop } from "react-native-svg";
import { useTheme } from "../theme/ThemeProvider";
import { NativeVisual } from "./NativeVisual";

// Illustration colours are separate from financial status and action colours.
const ribbonColors = {
  turquoise: "#32D8CB",
  cyan: "#55CAF0",
  coral: "#FF836B",
  amber: "#FFC168",
  violet: "#8063F3"
} as const;

function useRibbonPosition(position: number) {
  const target = (Math.max(0, Math.min(1, position)) - 0.5) * 28;
  const offset = useRef(new Animated.Value(target)).current;
  const lastTarget = useRef(target);
  const presented = useRef(false);
  const [reduceMotion, setReduceMotion] = useState<boolean | null>(null);
  const [foreground, setForeground] = useState(AppState.currentState === "active");

  useEffect(() => {
    let mounted = true;
    let preferenceChanged = false;
    const preference = AccessibilityInfo.addEventListener("reduceMotionChanged", (enabled) => {
      preferenceChanged = true;
      setReduceMotion(enabled);
    });
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted && !preferenceChanged) setReduceMotion(enabled);
    }).catch(() => {
      if (mounted && !preferenceChanged) setReduceMotion(true);
    });
    const appState = AppState.addEventListener("change", (state) => setForeground(state === "active"));
    return () => {
      mounted = false;
      preference.remove();
      appState.remove();
    };
  }, []);

  useEffect(() => {
    offset.stopAnimation();
    // The settled artwork is visible while the OS preference is being read.
    if (reduceMotion === null) {
      offset.setValue(target);
      return;
    }
    const entrance = !presented.current;
    const selectionChanged = lastTarget.current !== target;
    presented.current = true;
    lastTarget.current = target;
    if (reduceMotion || !foreground || (!entrance && !selectionChanged)) {
      offset.setValue(target);
      return;
    }
    if (entrance) offset.setValue(target - 16);
    const motion = Animated.timing(offset, {
      toValue: target,
      duration: entrance ? 620 : 280,
      easing: Easing.out(Easing.cubic),
      isInteraction: false,
      useNativeDriver: true
    });
    motion.start();
    return () => motion.stop();
  }, [foreground, offset, reduceMotion, target]);

  return offset;
}

type DiagonalSectionProps = {
  children: ReactNode;
  /** Position follows a labelled selection, never an amount or performance value. */
  position?: number;
  size?: "compact" | "overview" | "quiet";
  /** Match the containing screen gutter to join the section to the page edges. */
  gutter?: number;
};

export function DiagonalSection({ children, position = 0.5, size = "compact", gutter = 18 }: DiagonalSectionProps) {
  const { colors } = useTheme();
  const offset = useRibbonPosition(position);
  const gradientId = `ribbon-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const height = size === "overview" ? 48 : size === "quiet" ? 28 : 40;

  return (
    <View style={{ marginHorizontal: -gutter }}>
      <View style={[styles.content, { backgroundColor: colors.surface, paddingHorizontal: gutter }]}>
        {children}
      </View>
      {size === "quiet" ? <View
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        style={[styles.join, { height, backgroundColor: colors.page }]}
      >
        <Svg width="100%" height="100%" viewBox="0 0 480 64" preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
          <Polygon points="0,0 480,0 480,4 0,20" fill={colors.surface} />
        </Svg>
        <Animated.View style={[styles.ribbonLayer, { transform: [{ translateX: offset }] }]}>
          <Svg width="100%" height="100%" viewBox="0 0 480 64" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id={gradientId} x1="0%" y1="75%" x2="100%" y2="25%">
                <Stop offset="0%" stopColor={ribbonColors.turquoise} />
                <Stop offset="24%" stopColor={ribbonColors.cyan} />
                <Stop offset="46%" stopColor={ribbonColors.violet} />
                <Stop offset="70%" stopColor={ribbonColors.coral} />
                <Stop offset="100%" stopColor={ribbonColors.amber} />
              </LinearGradient>
              <LinearGradient id={`${gradientId}-light`} x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.24} />
                <Stop offset="50%" stopColor="#FFFFFF" stopOpacity={0.12} />
                <Stop offset="100%" stopColor="#FFFFFF" stopOpacity={0.02} />
              </LinearGradient>
            </Defs>
            <Polygon points="-64,24 544,4 544,48 -64,68" fill={`url(#${gradientId})`} />
            <Polygon points="-64,44 544,12 544,30 -64,62" fill={`url(#${gradientId}-light)`} />
          </Svg>
        </Animated.View>
      </View> : <NativeVisual kind="fluid" compact={size === "compact"} />}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 8, paddingBottom: 12 },
  join: { overflow: "hidden" },
  ribbonLayer: { position: "absolute", top: 0, bottom: 0, left: -32, right: -32 }
});
