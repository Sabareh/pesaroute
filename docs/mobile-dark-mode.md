# Mobile Dark Mode

The PesaRoute mobile app (`apps/mobile`, Expo SDK 54 / React Native 0.81) supports **System / Light / Dark**, designed (not merely inverted), with the palette in `docs/design-system.md`.

## Architecture

```
App.tsx
 └─ <ThemeProvider>            src/theme/ThemeProvider.tsx
      └─ <AuthProvider>
           └─ <AppShell/>      shell + all screens read useTheme()
```

- **`src/theme/tokens.ts`** — `lightColors` / `darkColors` (`ColorTokens`), plus shared `radius`, `spacing`, `typography`, and `makeShadow(shadowColor, isDark, level)`.
- **`src/theme/ThemeProvider.tsx`** —
  - `<ThemeProvider>` wraps the app root in `App.tsx`.
  - `useTheme()` → `{ mode, scheme, isDark, colors, radius, spacing, typography, shadow(level), setMode }`. `useColors()` is a shortcut.
  - **mode** = `system | light | dark` (user preference); **scheme** = resolved `light | dark` actually shown. `system` follows the OS via `useColorScheme()`.
  - Persistence: AsyncStorage key `pesaroute.themeMode`, loaded once on mount, written on `setMode`.
- **`app.json`** — `userInterfaceStyle: "automatic"` so the OS scheme reaches `useColorScheme()`.
- **`App.tsx`** — `<StatusBar style={t.isDark ? "light" : "dark"} />`; the shell `styles` come from a theme-derived `makeStyles(t)` cached per scheme; the drawer is fixed navy (`c.navy`) with a bright-blue `NAV_ACCENT` (`#5B8CFF`) and `c.overlay` scrim.

## The per-screen pattern

Every screen builds its StyleSheet from the active theme (RN `StyleSheet.create` is static, so styles are produced by a function of the theme and memoized):

```tsx
import { useMemo } from "react";
import { useTheme, type Theme } from "../theme/ThemeProvider";
import { useMaliText } from "../components/maliprime"; // themed text, optional

export function SomeScreen() {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const mt = useMaliText();
  return <Text style={mt.title}>…</Text>; // + <View style={styles.card}/>
}

function makeStyles(t: Theme) {
  const c = t.colors, r = t.radius, sp = t.spacing;
  return StyleSheet.create({
    card: { backgroundColor: c.surface, borderColor: c.border, borderRadius: r.lg, borderWidth: 1, padding: sp.lg, ...t.shadow("card") },
  });
}
```

Reference screen: **`src/screens/PrivacySettingsScreen.tsx`** — also hosts the **System / Light / Dark** control (`t.setMode(...)`). Sub-components that render styled JSX each call the hook themselves.

## Theme rules & gotchas

- **On a `primary` (blue) fill** → text/icons use `c.onPrimary` (white).
- **On a `textPrimary` fill** (the "inverted dark chip" pattern, e.g. LearnScreen active tabs) → content must use `c.surface`, NOT `onPrimary` — `surface` inverts with the theme (`onPrimary` is always white → white-on-white in dark).
- **`TextInput`** must set `color: c.textPrimary`, a themed background, and `placeholderTextColor={t.colors.textTertiary}`, or it's invisible in dark.
- **Semantic soft surfaces** use the paired tokens: warning → `amberSoft` + `amber`, error → `dangerSoft` + `danger`, success → `emeraldSoft` + `emerald`.
- **Shadows** come from `t.shadow(...)`; dark uses deeper, softer shadows (no light halo).
- **Data-viz stays data-viz**: the Land choropleth keeps a green ramp with separate light/dark `SCALE` arrays chosen via `t.isDark`; the Kenyan-flag colours are literal by design.

## Coverage

All ~22 screens + the shell + the shared component library are theme-aware. Verified with `npm --prefix apps/mobile run typecheck` (clean) and a light+dark emulator walkthrough (Auth, Home, and others render correctly in both).
