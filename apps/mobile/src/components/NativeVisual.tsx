import { Ionicons } from "@expo/vector-icons";
import { GLView, type ExpoWebGLRenderingContext } from "expo-gl";
import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  AppState,
  Image,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import {
  createGLVisual,
  type VisualKind,
} from "../../../../shared/graphics/glRenderer";
import land from "../../../../shared/graphics/land-points.json";

type Props = { kind: VisualKind; compact?: boolean };

export function NativeVisual({ kind, compact = false }: Props) {
  const root = useRef<View>(null);
  const scene = useRef<ReturnType<typeof createGLVisual> | null>(null);
  const context = useRef<ExpoWebGLRenderingContext | null>(null);
  const alive = useRef(true);
  const resizeFrame = useRef(0);
  const clock = useRef({ time: 0, rotation: -0.55 });
  const [mounted, setMounted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [foreground, setForeground] = useState(
    AppState.currentState === "active",
  );
  const [visible, setVisible] = useState(true);
  const { width, height, scale } = useWindowDimensions();
  const ratio = useRef(scale);
  ratio.current = scale;
  const globe = kind === "globe";

  useEffect(() => {
    alive.current = true;
    const state = AppState.addEventListener("change", (next) =>
      setForeground(next === "active"),
    );
    const preference = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      () => setPlaying(false),
    );
    return () => {
      alive.current = false;
      cancelAnimationFrame(resizeFrame.current);
      state.remove();
      preference.remove();
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    if (!playing || !foreground) return;
    const check = () =>
      root.current?.measureInWindow((x, y, w, h) => {
        if (alive.current)
          setVisible(y + h > 0 && y < height && x + w > 0 && x < width);
      });
    check();
    const timer = setInterval(check, 500);
    return () => clearInterval(timer);
  }, [foreground, height, playing, width]);

  useEffect(() => {
    if (!mounted || ready || failed) return;
    const timeout = setTimeout(() => {
      setFailed(true);
      setPlaying(false);
    }, 10000);
    return () => clearTimeout(timeout);
  }, [mounted, ready, failed]);

  const draw = () => {
    const gl = context.current;
    if (!gl || !scene.current) return;
    scene.current.render(
      clock.current.time,
      gl.drawingBufferWidth,
      gl.drawingBufferHeight,
      0,
      clock.current.rotation,
      Math.min(ratio.current, 2),
    );
    gl.flush();
    gl.endFrameEXP();
  };

  useEffect(() => {
    if (!playing || !foreground || !visible || !ready) return;
    let frame = 0,
      previous = 0;
    const tick = (now: number) => {
      const delta = previous ? Math.min((now - previous) / 1000, 0.05) : 0;
      previous = now;
      clock.current.time += delta;
      clock.current.rotation += delta * 0.065;
      draw();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [foreground, playing, ready, visible]);

  const redrawAfterLayout = () => {
    cancelAnimationFrame(resizeFrame.current);
    // GLView updates its framebuffer after React Native's layout event.
    resizeFrame.current = requestAnimationFrame(() => {
      resizeFrame.current = requestAnimationFrame(() => {
        if (alive.current) draw();
      });
    });
  };
  useEffect(() => {
    if (ready) redrawAfterLayout();
  }, [height, width, ready]);

  const create = (gl: ExpoWebGLRenderingContext) => {
    if (!alive.current) return;
    try {
      scene.current?.dispose();
      scene.current = createGLVisual(gl, kind, globe ? land : undefined);
      context.current = gl;
      draw();
      setReady(true);
    } catch {
      setFailed(true);
      setPlaying(false);
    }
  };
  const toggle = () => {
    if (!mounted) {
      setMounted(true);
      setPlaying(true);
    } else setPlaying((value) => !value);
  };

  return (
    <View ref={root} style={[styles.root, !globe && styles.fluid]}>
      <View
        style={{
          height: globe ? Math.min(360, width * 0.85) : compact ? 76 : 116,
          overflow: "hidden",
        }}
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
      >
        {!globe ? (
          <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
            <Defs>
              <LinearGradient
                id="fluid-poster"
                x1="0%"
                y1="100%"
                x2="100%"
                y2="0%"
              >
                <Stop offset="0%" stopColor="#26DEE3" />
                <Stop offset="30%" stopColor="#6629EF" />
                <Stop offset="55%" stopColor="#FA3BA6" />
                <Stop offset="80%" stopColor="#FF8238" />
                <Stop offset="100%" stopColor="#FFCF6B" />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#fluid-poster)" />
          </Svg>
        ) : (
          <Image
            source={require("../../assets/editorial/globe-land.webp")}
            resizeMode="contain"
            style={[
              StyleSheet.absoluteFill,
              {
                width: "100%",
                height: "100%",
                opacity: ready && !failed ? 0 : 1,
              },
            ]}
          />
        )}
        {mounted && !failed ? (
          <GLView
            style={[StyleSheet.absoluteFill, { opacity: ready ? 1 : 0 }]}
            msaaSamples={0}
            onLayout={redrawAfterLayout}
            onContextCreate={create}
          />
        ) : null}
      </View>
      <View style={[styles.controls, !globe && styles.fluidControls]}>
        {globe ? (
          <Text style={styles.caption}>Geographic illustration</Text>
        ) : null}
        <View style={styles.buttons}>
          {globe ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Rotate globe left"
              accessibilityState={{ disabled: !ready }}
              disabled={!ready}
              style={styles.button}
              onPress={() => {
                setPlaying(false);
                clock.current.rotation -= 0.35;
                draw();
              }}
            >
              <Ionicons name="arrow-back" size={18} color="#D7EEFF" />
            </Pressable>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              playing
                ? `Pause ${globe ? "globe" : "colour motion"}`
                : `Play ${globe ? "globe" : "colour motion"}`
            }
            accessibilityState={{ disabled: failed || (mounted && !ready) }}
            disabled={failed || (mounted && !ready)}
            style={styles.button}
            onPress={toggle}
          >
            <Ionicons
              name={playing ? "pause" : "play"}
              size={18}
              color="#D7EEFF"
            />
          </Pressable>
          {globe ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Rotate globe right"
              accessibilityState={{ disabled: !ready }}
              disabled={!ready}
              style={styles.button}
              onPress={() => {
                setPlaying(false);
                clock.current.rotation += 0.35;
                draw();
              }}
            >
              <Ionicons name="arrow-forward" size={18} color="#D7EEFF" />
            </Pressable>
          ) : null}
          {globe ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Reset globe to Africa"
              accessibilityState={{ disabled: !ready }}
              disabled={!ready}
              style={styles.button}
              onPress={() => {
                setPlaying(false);
                clock.current.rotation = -0.55;
                draw();
              }}
            >
              <Ionicons name="refresh" size={18} color="#D7EEFF" />
            </Pressable>
          ) : null}
        </View>
      </View>
      {failed ? (
        <Text style={styles.error} accessibilityRole="alert">
          Showing static artwork. 3D is unavailable on this device.
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: "#050A17", overflow: "hidden" },
  fluid: { backgroundColor: "#6629EF" },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    padding: 12,
  },
  fluidControls: { position: "absolute", right: 8, bottom: 8, padding: 0 },
  buttons: { flexDirection: "row", gap: 4 },
  button: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#34475C",
    borderRadius: 6,
    backgroundColor: "#102135",
  },
  caption: { color: "#B5CDE4", fontSize: 12, flexShrink: 1 },
  error: { color: "#D7EEFF", fontSize: 12, lineHeight: 18, padding: 12 },
});
