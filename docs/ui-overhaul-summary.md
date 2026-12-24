# UI Overhaul Summary

_2026-07-04 → 2026-07-05. A professional UI pass across web + mobile, a green→blue brand migration, and full mobile dark mode. Backend business logic unchanged; no new product features, AI, payments, or integrations added._

## Headlines

1. **Brand palette: green → blue.** Primary moved to PesaRoute blue (`#2457FF` / dark `#4F7CFF`); "success/positive" is now a **distinct emerald** (`#0FA36B`), decoupled from primary. Aligns with the originally-documented MaliPrime direction.
2. **Mobile dark mode** (new): System / Light / Dark with persistence, designed dark surfaces, across all screens.
3. **One design language, two platforms**: web + mobile now share the same semantic tokens and component vocabulary.

## What changed

### Web (`apps/web`)
- `app/globals.css` + `tailwind.config.ts`: canonical tokens retinted to the blue palette (light + dark); `emerald/success` decoupled from `primary`; added `surfaceMuted`, `emeraldSoft`, `amberSoft`, `dangerSoft`, `navy` tokens + Tailwind keys; borders switched to opaque hex.
- `app/page.tsx` (homepage) + `app/components/BrandLockup.tsx`: brand accent green → blue (Kenyan-flag green preserved).
- Phase C polish: token hardcodes replaced (`bg-[#11110f]`→`bg-surfaceInk`, toggle off-state → `bg-borderStrong`), input `aria-label`s added (ProductActions, SimulationForm), compare table wrapped in `overflow-x-auto`, learn stat-grid made responsive, toggle focus ring.
- The 30+ `bg/text/border-primary` usages re-theme automatically via the CSS variable — no per-file repaint needed.

### Mobile (`apps/mobile`)
- New theme system: `src/theme/tokens.ts` (light+dark), `src/theme/ThemeProvider.tsx` (`useTheme`, `useColors`, `system|light|dark` + AsyncStorage), wired at the `App.tsx` root.
- `app.json` → `userInterfaceStyle: "automatic"`; `StatusBar` follows theme.
- Shared `src/components/maliprime.tsx` made theme-aware; added `useMaliText()`.
- **All ~22 screens** converted from hardcoded colours to `useTheme()`/`makeStyles(t)` (see `docs/mobile-dark-mode.md`). ~128 colour literals removed.
- Settings gained a System / Light / Dark control.
- Drawer active accent recoloured green → blue (`#5B8CFF` on the fixed navy drawer).

## Screens reviewed
Web: homepage, learn hub/explore/tracks/courses/lessons/practice/assessments/resources/my-activity, learning, marketplace hub/products/detail/compare/finder/watchlist/brief, simulate hub/product/virtual-portfolio, land safety/explore/compare/checklist/before-you-pay/opportunities, professional portal (5), provider portal (3), product passports, payments, terms. Mobile: all 23 screens in `src/screens/` + the drawer shell.

## Verification
- Mobile `tsc` — clean. Web `tsc` / `lint` / `build`, mobile `test:logic`, backend `pytest` — see `docs/ui-qa-report.md`.
- Light + dark emulator walkthrough on `PesaRoute_API_35`.

## Follow-up fixes (2026-07-05)
- **Logo/icons recoloured** green→blue across every web + mobile brand asset (selective HSL hue-rotation of green-hued pixels only, preserving navy, grey, and anti-aliased edges); refs cache-busted to `?v=3`. Verified on the main logo + mobile app icon.
- **Shared web form primitives** added — `Input` / `Select` / `Textarea` / `Field` / `FilterChip` in `app/components/maliprime.tsx` — and adopted across virtual-portfolio, land/compare, marketplace compare/products/finder, and the professional composer.
- **Web states standardized** — the professional portal's inline `<p>` loading/empty states now use `LoadingState` / `EmptyState`.
- **Placeholder screens re-audited** — watchlist, brief, virtual-portfolio, finder, scoped-context, provider/products, payments/status, and mobile Pricing/Checkout were found already content-complete (real data / educational), so no stubs remained.
- **Mobile dark walkthrough** — drawer, Land map, Auth, and Home verified correct in dark on the emulator.

## Remaining design debt
- **Backend-blocked stubs**: `professional/profile` renders mock data and `provider/product-passport-editor` can't persist — both need new backend endpoints, which are out of scope (no new features / backend unchanged). UIs are polished but not wired.
- **Land choropleth (mobile dark)**: the green data-viz ramp reads subtly on the dark map background; could brighten the low end of the dark ramp.
- **Amber token**: single text-safe amber (`#B4791C`) merges former warning tones; acceptable and AA-legible.
