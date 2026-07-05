// PesaRoute mobile design tokens — "MaliPrime Kenya" (light + dark).
//
// These mirror the web canonical tokens in apps/web/app/globals.css so both
// platforms speak one visual language. Primary is Kenya Green (#0C8A57 light /
// #12A462 dark) on warm paper neutrals; danger is Kenya Red (risk/destructive
// ONLY); success shares the green family. Never hardcode colours in screens —
// read them from useTheme() so light/dark both work.
// Direction: docs/pesaroute-kenyan-design-direction.md.
//
// Note on readability: `amber` and `danger` are tuned to stay legible as text.
// The brief's bright amber (#F59E0B) is unreadable as body text on white, so the
// light amber is a slightly deeper, AA-friendlier tone; the bright value still
// lives on soft backgrounds via `amberSoft`.

export type ColorTokens = {
  // surfaces
  page: string; // app background behind all panels
  surface: string; // cards, panels, sheets, inputs
  surfaceAlt: string; // insets, hover fills, secondary panels
  surfaceMuted: string; // quietest surface / disabled / tracks
  // text
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  // lines
  border: string;
  borderStrong: string;
  // brand + semantic
  primary: string; // CTAs, links, active states (white text)
  primaryPressed: string; // pressed / hover CTA
  onPrimary: string; // text/icon on primary fills
  navy: string; // deep chrome (hero bands, drawer)
  onNavy: string; // text/icon on navy chrome
  emerald: string; // success / positive
  emeraldSoft: string; // success tint background
  amber: string; // caution / medium-risk (text-safe)
  amberSoft: string; // caution tint background
  danger: string; // errors / destructive / high-risk
  dangerSoft: string; // error tint background
  purple: string; // learning / XP accent
  info: string; // informational accents & secondary links
  // chrome helpers
  overlay: string; // scrim behind drawers / bottom sheets
  shadow: string; // shadow colour
};

export const lightColors: ColorTokens = {
  page: "#F8F7F2",
  surface: "#FFFFFF",
  surfaceAlt: "#F1F4F2",
  surfaceMuted: "#EAEFEA",
  textPrimary: "#0B1220",
  textSecondary: "#4D5A57",
  textTertiary: "#74807C",
  border: "#E4E7E2",
  borderStrong: "#C9D0CB",
  primary: "#0C8A57",
  primaryPressed: "#0A6E46",
  onPrimary: "#FFFFFF",
  navy: "#0B1220",
  onNavy: "#EDF1F8",
  emerald: "#0C8A57",
  emeraldSoft: "#E7F4EC",
  amber: "#A16207",
  amberSoft: "#FEF3C7",
  danger: "#C1121F",
  dangerSoft: "#FDE8E8",
  purple: "#6D5DFB",
  info: "#0284C7",
  overlay: "rgba(11,18,32,0.45)",
  shadow: "#0B1220"
};

export const darkColors: ColorTokens = {
  page: "#07111F",
  surface: "#0D1B2E",
  surfaceAlt: "#12233A",
  surfaceMuted: "#182B45",
  textPrimary: "#F8FAFC",
  textSecondary: "#B6C2D2",
  textTertiary: "#8795A8",
  border: "#24364F",
  borderStrong: "#38506D",
  primary: "#12A462",
  primaryPressed: "#0E8A52",
  onPrimary: "#FFFFFF",
  navy: "#0B1220",
  onNavy: "#EDF1F8",
  emerald: "#18C77A",
  emeraldSoft: "#0F2F25",
  amber: "#FBBF24",
  amberSoft: "#3A2A0A",
  danger: "#F87171",
  dangerSoft: "#3A1114",
  purple: "#8B7CFF",
  info: "#38BDF8",
  overlay: "rgba(0,0,0,0.62)",
  shadow: "#000000"
};

// Shared, theme-independent scales (match the web Tailwind config where sensible).
export const radius = { sm: 8, md: 10, lg: 14, xl: 16, xxl: 22, pill: 999 } as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 } as const;

// Type scale — sizes/weights only (colour is applied separately from tokens).
export const typography = {
  display: { fontSize: 32, fontWeight: "700", lineHeight: 38, letterSpacing: -0.5 },
  title: { fontSize: 24, fontWeight: "700", lineHeight: 30, letterSpacing: -0.3 },
  heading: { fontSize: 18, fontWeight: "700", lineHeight: 24 },
  subtitle: { fontSize: 16, fontWeight: "400", lineHeight: 24 },
  body: { fontSize: 15, fontWeight: "400", lineHeight: 22 },
  small: { fontSize: 13, fontWeight: "400", lineHeight: 18 },
  caption: { fontSize: 12, fontWeight: "600", lineHeight: 16, letterSpacing: 0.3 },
  eyebrow: { fontSize: 12, fontWeight: "800", lineHeight: 16, letterSpacing: 0.6, textTransform: "uppercase" }
} as const;

// Themed elevation. RN shadows (iOS) + elevation (Android). Dark uses deeper,
// softer shadows so cards separate from the near-black page without a halo.
export function makeShadow(shadowColor: string, isDark: boolean, level: "card" | "soft" = "card") {
  if (level === "soft") {
    return {
      shadowColor,
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: isDark ? 0.5 : 0.12,
      shadowRadius: 24,
      elevation: 8
    };
  }
  return {
    shadowColor,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: isDark ? 0.45 : 0.06,
    shadowRadius: isDark ? 3 : 2,
    elevation: 1
  };
}
