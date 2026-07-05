# MaliPrime Liquid Design System

MaliPrime Liquid is PesaRoute's UI direction for web and mobile. It is Apple HIG-inspired, quiet, and trust-oriented — premium and professional without looking like a crypto dashboard, trading terminal, betting app, or AI product. It ships **light and dark** on both platforms.

_Last updated 2026-07-05 (blue-primary migration + mobile dark mode)._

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

**Primary is PesaRoute blue.** "Success/positive" is a distinct **emerald** — kept decoupled from primary so "up/good" reads green while brand actions read blue.

| Token | Light | Dark | Role |
|---|---|---|---|
| page | `#F7F8FB` | `#07111F` | app background |
| surface | `#FFFFFF` | `#0D1B2E` | cards, panels, navbar, inputs |
| surfaceAlt | `#F1F4F9` | `#12233A` | insets, secondary panels |
| surfaceMuted | `#EEF2F6` | `#182B45` | quietest surface / tracks / disabled |
| textPrimary | `#0B1220` | `#F8FAFC` | headings, primary text |
| textSecondary | `#5B6472` | `#B6C2D2` | body copy |
| textTertiary | `#7A8493` | `#8795A8` | captions, eyebrows |
| border | `#E5EAF0` | `#24364F` | hairline dividers |
| borderStrong | `#CBD5E1` | `#38506D` | emphasized dividers |
| **primary** | `#2457FF` | `#4F7CFF` | CTAs, links, active (white text) |
| primaryPressed | `#1D46CC` | `#3A63DB` | hover / pressed |
| navy (surfaceInk) | `#0B1B33` | `#0B1B33` | sidebar/banner/hero chrome (fixed) |
| emerald | `#0FA36B` | `#18C77A` | success / positive |
| emeraldSoft | `#E7F7EF` | `#0F2F25` | success tint bg |
| amber | `#B4791C` | `#FBBF24` | caution (text-safe) |
| amberSoft | `#FEF3C7` | `#3A2A0A` | caution tint bg |
| danger | `#E5484D` | `#F87171` | error / destructive |
| dangerSoft | `#FEE2E2` | `#3A1114` | error tint bg |
| info | `#0284C7` | `#38BDF8` | informational accents |
| violet/purple | `#6D5DFB` | `#8B7CFF` | learning / XP accent |

> Note: the brief's bright amber `#F59E0B` fails AA as body text on white, so the token is a deeper text-safe amber; the bright value survives as the `amberSoft` background family.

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
