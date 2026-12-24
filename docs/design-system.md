# MaliPrime Kenya Design System

MaliPrime Kenya is PesaRoute's UI direction for web and mobile — a Kenya-inspired premium fintech identity: Kenya Green primary on warm paper white, charcoal-black authority chrome, red strictly for risk, gold capped to Premium/Verified. Quiet, trust-oriented, and grounded — never a crypto dashboard, trading terminal, betting app, government portal, or generic AI product. It ships **light and dark** on both platforms.

_Last updated 2026-07-05 (Kenya Green pivot — supersedes the blue palette; direction rationale in `docs/pesaroute-kenyan-design-direction.md`)._

## Product boundaries

PesaRoute helps users learn, simulate, compare investment routes, keep a private journal, manually mirror a portfolio, and request review from verified professionals. It does **not** hold user money, execute investments, act as a broker/fund manager, ask for M-Pesa PINs / bank / broker credentials, promise returns, rank providers as "best", or give unlicensed advice.

## Visual language

- Soft grey page backgrounds; white (light) / deep-navy (dark) elevated panels; thin borders; subtle shadows.
- Rounded cards, generous spacing, readable system typography.
- Calm financial trust over decorative spectacle. No neon, casino, robot/neural, or trading-terminal visuals.
- Clear source/freshness badges; strong privacy messaging; calm upgrade prompts.

## Typography

System fonts only — never bundle or redistribute Apple SF/New York font files. iOS uses the native system font; Android uses Roboto; the homepage additionally loads **Manrope** at runtime via a Google-Fonts `<link>` (graceful fallback to the system stack).

Web stack: `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", "Geist", "Segoe UI", Roboto, Helvetica, Arial, sans-serif`.

## Color tokens (single source of truth)

**Primary is Kenya Green** on warm paper neutrals; success shares the green family (growth *is* the brand); red is Kenya Red, strictly risk/destructive; gold is capped to Premium/Verified.

| Token | Light | Dark | Role |
|---|---|---|---|
| page | `#F8F7F2` | `#07111F` | warm paper app background / deep night |
| surface | `#FFFFFF` | `#0D1B2E` | cards, panels, navbar, inputs |
| surfaceAlt | `#F1F4F2` | `#12233A` | insets, secondary panels |
| surfaceMuted | `#EAEFEA` | `#182B45` | quietest surface / tracks / disabled |
| textPrimary | `#0B1220` | `#F8FAFC` | headings, primary text |
| textSecondary | `#4D5A57` | `#B6C2D2` | body copy (green-warmed) |
| textTertiary | `#74807C` | `#8795A8` | captions, eyebrows |
| border | `#E4E7E2` | `#24364F` | warm hairline dividers |
| borderStrong | `#C9D0CB` | `#38506D` | emphasized dividers |
| **primary** | `#0C8A57` | `#12A462` | Kenya Green — CTAs (white text), links, active |
| primaryPressed | `#0A6E46` | `#0E8A52` | hover / pressed |
| accent | `#0FA36B` | `#18C77A` | bright green — rings, badges, tiles (non-text) |
| navy (surfaceInk) | `#0B1220` | `#0B1220` | charcoal-black sidebar/banner/hero chrome (fixed) |
| deepGreen | `#064E3B` | `#064E3B` | forest bands, footer alt surfaces |
| emerald | `#0C8A57` | `#18C77A` | success / positive (green family) |
| emeraldSoft | `#E7F4EC` | `#0F2F25` | success tint bg |
| amber | `#A16207` | `#FBBF24` | caution (text-safe) |
| amberSoft | `#FEF3C7` | `#3A2A0A` | caution tint bg |
| **danger** | `#C1121F` | `#F87171` | Kenya Red — risk/destructive ONLY, never decorative |
| dangerSoft | `#FDE8E8` | `#3A1114` | error tint bg |
| gold | `#C49A3A` | `#D9B45C` | Premium badge + Verified seal ONLY |
| info | `#0284C7` | `#38BDF8` | informational accents (demoted) |
| violet/purple | `#6D5DFB` | `#8B7CFF` | learning / XP accent |

> Contrast notes: `#0C8A57` carries white text at ~5:1 and works as text on paper (~4.6:1). The brighter `#0FA36B` fails AA as text, so it lives in the non-text `accent` role. Dark primary `#12A462` doubles as readable green text on the night background (~5.3:1); the bright `#18C77A` is the dark-mode accent/success signal.

**Web** (`apps/web`): tokens are CSS variables in `app/globals.css` (`:root` light, `html.dark` dark), space-separated RGB channels so Tailwind alpha modifiers work (`bg-primary/40`). `tailwind.config.ts` maps them to utility classes. Legacy aliases (`emerald`/`success`/`leaf`/`teal` → emerald; `amber`→warning; `sky`→info; etc.) keep old code compiling. Class-based dark mode (`html.dark`) with a no-flash script in the root layout.

**Mobile** (`apps/mobile`): tokens in `src/theme/tokens.ts` (`lightColors`, `darkColors`). Read them via `useTheme().colors` — never hardcode. Back-compat `maliPrime.colors` (light, derived from `lightColors`) still exists for any un-migrated code.

## Scales

- **Radius** — control/sm 8–10, card/lg-xl 14–16, panel 22, pill 9999.
- **Spacing** — 4px base: xs 4, sm 8, md 12, lg 16, xl 20, xxl 24, xxxl 32.
- **Type** — web 7-step (display 60 → caption 12); mobile `typography` (display 32 → caption 12) in tokens.ts.
- **Shadow** — hairline `card` + soft `soft` (+ web `subtle`), each with a dark-tuned variant. Mobile: `t.shadow("card"|"soft")`.

## Components

Web components live in `apps/web/app/components/maliprime.tsx`; mobile in `apps/mobile/src/components/maliprime.tsx`. Shared vocabulary: PageShell/PortalShell, PremiumCard, HeroCard, PrimaryButton/SecondaryButton, GoalChip/LiquidPill, RiskBadge, LiquidityBadge, TrustBadge, ProductPassportCard, ProfessionalCard, EmptyState, LoadingState, ErrorState (+ web ProgressRing, StatPill, IconTile, SectionHeader; + mobile AmountRangeButton, PrivacyPromiseCard, SimulatorCard).

Mobile components are theme-aware (they call `useTheme()` and cache one StyleSheet per scheme). Mobile also exports `useMaliText()` for themed text styles.

## Dark mode

See `docs/mobile-dark-mode.md` for the mobile theme architecture (ThemeProvider, `system|light|dark` with persistence, the `makeStyles(t)` per-screen pattern, and gotchas). Web dark mode is the class-based `html.dark` token set with the manual Sun/Moon toggle in the app nav; the marketing homepage is intentionally fixed-light.

## Accessibility

High text contrast; no body text over gradients/photos; large tap targets (≥44px mobile); visible keyboard focus on web (`:focus-visible` ring in globals.css); labelled inputs; clear error/empty states. Approved investment-education microcopy only — no "best/guaranteed/risk-free/buy now/winner".

## Performance

No heavy animation/chart libraries; no blur-heavy long lists; optimized images; memoized lists where large; lazy-load non-critical sections; respect pagination.
