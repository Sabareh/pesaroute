// PesaRoute mobile theme system.
//
// Provides the active palette + scales to the whole app and lets the user pick
// System / Light / Dark (persisted locally). Screens read colours via useTheme()
// so both themes render from one set of semantic tokens.
//
//   const t = useTheme();
//   const s = useMemo(() => makeStyles(t), [t]);   // build StyleSheet from tokens
//   ...
//   <View style={s.card} />
//
// `mode` is the user preference (system|light|dark); `scheme` is the resolved
// light|dark actually shown (system follows the OS via useColorScheme()).

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { ColorTokens, darkColors, lightColors, makeShadow, radius, spacing, typography } from "./tokens";

export type ThemeMode = "system" | "light" | "dark";
export type Scheme = "light" | "dark";

export type Theme = {
  mode: ThemeMode;
  scheme: Scheme;
  isDark: boolean;
  colors: ColorTokens;
  radius: typeof radius;
  spacing: typeof spacing;
  typography: typeof typography;
  shadow: (level?: "card" | "soft") => ReturnType<typeof makeShadow>;
  setMode: (mode: ThemeMode) => void;
};

const STORAGE_KEY = "pesaroute.themeMode";

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme(); // "light" | "dark" | null
  const [mode, setModeState] = useState<ThemeMode>("system");

  // Load the saved preference once on mount.
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((value) => {
        if (active && (value === "light" || value === "dark" || value === "system")) {
          setModeState(value);
        }
      })
      .catch(() => {
        /* first run / storage unavailable — keep the System default */
      });
    return () => {
      active = false;
    };
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {
      /* non-fatal: preference just won't persist this session */
    });
  }, []);

  const scheme: Scheme = mode === "system" ? (systemScheme === "dark" ? "dark" : "light") : mode;
  const isDark = scheme === "dark";
  const colors = isDark ? darkColors : lightColors;

  const theme = useMemo<Theme>(
    () => ({
      mode,
      scheme,
      isDark,
      colors,
      radius,
      spacing,
      typography,
      shadow: (level: "card" | "soft" = "card") => makeShadow(colors.shadow, isDark, level),
      setMode
    }),
    [mode, scheme, isDark, colors, setMode]
  );

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a <ThemeProvider>. Wrap the app root in App.tsx.");
  }
  return ctx;
}

// Convenience for components that only need colours.
export function useColors(): ColorTokens {
  return useTheme().colors;
}
