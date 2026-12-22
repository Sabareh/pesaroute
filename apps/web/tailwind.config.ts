import type { Config } from "tailwindcss";

// Tokens are backed by CSS variables defined in app/globals.css so the whole UI
// flips between light and dark with the OS/browser preference. Solid colours use
// the `rgb(var(--x) / <alpha-value>)` form so Tailwind alpha modifiers still work
// (e.g. bg-primary/40). Borders carry baked alpha and use the variable directly.
function channel(name: string) {
  return `rgb(var(--c-${name}) / <alpha-value>)`;
}

const config: Config = {
  // Class-based so the manual light/dark toggle (html.dark) drives theming.
  darkMode: "class",
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // --- 17 canonical MaliPrime Liquid tokens (prefer these in new code) ---
        page: channel("page"),
        surface: channel("surface"),
        surfaceSubtle: channel("surfaceSubtle"),
        ink: channel("ink"),
        ink2: channel("ink2"),
        ink3: channel("ink3"),
        primary: channel("primary"),
        primaryStrong: channel("primaryStrong"),
        primaryText: channel("primaryText"),
        primarySoft: channel("primarySoft"),
        accent: channel("accent"),
        greenSoft: channel("greenSoft"),
        warning: channel("warning"),
        danger: channel("danger"),
        info: channel("info"),
        infoSoft: channel("infoSoft"),
        violet: channel("violet"),
        stagePlan: channel("stagePlan"),
        stagePlanSoft: channel("stagePlanSoft"),
        stageSimulate: channel("stageSimulate"),
        stageSimulateSoft: channel("stageSimulateSoft"),
        stageResearch: channel("stageResearch"),
        stageResearchSoft: channel("stageResearchSoft"),
        stageCompare: channel("stageCompare"),
        stageCompareSoft: channel("stageCompareSoft"),
        stageReview: channel("stageReview"),
        stageReviewSoft: channel("stageReviewSoft"),
        surfaceInk: channel("surfaceInk"),
        surfaceMuted: channel("surfaceMuted"),
        deepGreen: channel("deepGreen"),
        gold: channel("gold"),
        emeraldSoft: channel("emeraldSoft"),
        amberSoft: channel("amberSoft"),
        dangerSoft: channel("dangerSoft"),
        navy: channel("navy"),
        border: "var(--c-border)",
        borderStrong: "var(--c-borderStrong)",
        // --- Legacy aliases (resolve to canonical tokens via CSS var()) ---
        background: channel("background"),
        surfaceElevated: channel("surfaceElevated"),
        surfaceAlt: channel("surfaceAlt"),
        textPrimary: channel("textPrimary"),
        textSecondary: channel("textSecondary"),
        textTertiary: channel("textTertiary"),
        primaryDark: channel("primaryDark"),
        emerald: channel("emerald"),
        success: channel("success"),
        accentSoft: channel("accentSoft"),
        amber: channel("amber"),
        purpleAccent: channel("purpleAccent"),
        purple: channel("purple"),
        sky: channel("sky"),
        teal: channel("teal"),
        leaf: channel("leaf"),
        mint: channel("mint"),
        clay: channel("clay"),
        sunrise: channel("sunrise"),
        // --- Dark-surface chrome (sidebar + banner) ---
        sidebar: channel("sidebarBg"),
        sidebarText: channel("sidebarText"),
        sidebarMuted: channel("sidebarMuted"),
        sidebarActive: channel("sidebarActive"),
        sidebarBorder: "var(--c-sidebarBorder)",
        bannerBg: channel("bannerBg"),
        bannerText: channel("bannerText"),
        bannerMuted: channel("bannerMuted")
      },
      // Sections are unframed; contained artifacts and controls use precise corners.
      borderRadius: {
        control: "6px", // inputs, compact controls
        card: "8px", // repeated items and modals
        panel: "8px", // genuinely contained tools
        pill: "9999px" // buttons, chips, badges, toggles
      },
      // Stripe-led editorial type scale, adapted for readable financial education.
      fontSize: {
        display: ["56px", { lineHeight: "1.04", letterSpacing: "0", fontWeight: "800" }],
        title: ["40px", { lineHeight: "1.1", letterSpacing: "0", fontWeight: "800" }],
        heading: ["28px", { lineHeight: "1.15", letterSpacing: "0", fontWeight: "400" }],
        subhead: ["20px", { lineHeight: "1.3", letterSpacing: "0", fontWeight: "500" }],
        body: ["16px", { lineHeight: "1.55" }],
        small: ["14px", { lineHeight: "1.55" }],
        caption: ["12px", { lineHeight: "1.4", letterSpacing: "0", fontWeight: "500" }]
      },
      boxShadow: {
        card: "var(--shadow-card)",
        button: "none",
        soft: "var(--shadow-soft)",
        subtle: "var(--shadow-subtle)"
      }
    }
  },
  plugins: []
};

export default config;
