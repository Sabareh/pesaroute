// Shared expressive financial-learning palette; see DESIGN.md.
// Primary actions use indigo. Green remains a semantic completion colour.
// Read colours through useTheme; primary fills pair with onPrimary in each theme.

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
  primary: string; // CTAs, links, active states; pair fills with onPrimary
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
  page: "#F6F9FC",
  surface: "#FFFFFF",
  surfaceAlt: "#EEF3F7",
  surfaceMuted: "#E6EDF3",
  textPrimary: "#0A2540",
  textSecondary: "#425466",
  textTertiary: "#697386",
  border: "#DCE6EE",
  borderStrong: "#AFC2D4",
  primary: "#533AFD",
  primaryPressed: "#4434D4",
  onPrimary: "#FFFFFF",
  navy: "#0A2540",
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
  page: "#051424",
  surface: "#0A2540",
  surfaceAlt: "#10304E",
  surfaceMuted: "#173B5C",
  textPrimary: "#F4F6F2",
  textSecondary: "#BECBD8",
  textTertiary: "#8FA1B3",
  border: "#244A6A",
  borderStrong: "#41698A",
  primary: "#A69BFF",
  primaryPressed: "#B8AFFF",
  onPrimary: "#171B36",
  navy: "#051424",
  onNavy: "#F1F5F1",
  emerald: "#3CC58A",
  emeraldSoft: "#163126",
  amber: "#E6B84D",
  amberSoft: "#382F18",
  danger: "#EE7777",
  dangerSoft: "#381D1D",
  purple: "#A097E8",
  info: "#6AAFC4",
  overlay: "rgba(8,10,8,0.68)",
  shadow: "#000000"
};

// Shared, theme-independent scales (match the web Tailwind config where sensible).
export const radius = { sm: 6, md: 8, lg: 8, xl: 12, xxl: 16, pill: 999 } as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 } as const;

// Type scale — sizes/weights only (colour is applied separately from tokens).
export const typography = {
  display: { fontSize: 32, fontWeight: "600", lineHeight: 38, letterSpacing: 0 },
  title: { fontSize: 24, fontWeight: "600", lineHeight: 30, letterSpacing: 0 },
  heading: { fontSize: 18, fontWeight: "600", lineHeight: 24 },
  subtitle: { fontSize: 16, fontWeight: "400", lineHeight: 24 },
  body: { fontSize: 15, fontWeight: "400", lineHeight: 22 },
  small: { fontSize: 13, fontWeight: "400", lineHeight: 18 },
  caption: { fontSize: 12, fontWeight: "600", lineHeight: 16, letterSpacing: 0.3 },
  eyebrow: { fontSize: 12, fontWeight: "600", lineHeight: 16, letterSpacing: 0, textTransform: "uppercase" }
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
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0
  };
}
