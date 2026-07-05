# UI Overhaul QA Report

_2026-07-05. Covers the green→blue brand migration, web polish, and mobile dark mode. Backend was not modified._

## Commands run

| Command | Scope | Result |
|---|---|---|
| `npm --prefix apps/web run typecheck` | Web TS (`next typegen && tsc --noEmit`) | ✅ Pass — 0 errors |
| `npm --prefix apps/web run lint` | Web ESLint | ✅ 0 errors, 2 warnings* |
| `npm --prefix apps/web run build` | Web production build | ✅ Pass — all routes prerendered (static/SSG/dynamic) |
| `npm --prefix apps/mobile run typecheck` | Mobile TS (`tsc --noEmit`) | ✅ Pass — 0 errors (all ~22 screens + shell) |
| `npm --prefix apps/mobile run test:logic` | Mobile logic tests (`tsx --test`) | ✅ 22/22 pass |
| `pytest tests/` (venv, `config.settings`) | Backend (Django) | ✅ ~273 tests pass |

\* Web lint warnings (both benign, pre-existing): unused `UsersIcon` import in `app/components/AppFrame.tsx`; the intentional Manrope `<link>` custom-font notice in `app/page.tsx`.

## Web checklist

| Check | Result |
|---|---|
| Landing page professional | ✅ Blue brand, navy skyline band, animations; Kenyan-flag green preserved |
| Learning dashboard / track / lesson pages render | ✅ Build prerenders all learn/learning routes |
| Marketplace / search / product detail / compare | ✅ Compile + prerender; compare table now `overflow-x-auto` |
| Simulator page | ✅ Compiles; custom-rate input labelled; sliders already labelled |
| Professional portal | ✅ All 5 pages build; settings toggle now uses tokens + focus ring |
| No broken encoding | ✅ None found (43 `·` are intentional separators) |
| Blue primary live in light + dark | ✅ Verified via computed CSS vars (`--c-primary` = `36 87 255` light / `79 124 255` dark; `--c-emerald` green) |

_Web functional flows are verified via typecheck + successful production build (every route compiles/prerenders) rather than manual click-through; the pre-existing pages were already audited as polished._

## Mobile checklist

| Check | Result |
|---|---|
| App opens in light mode | ✅ New blue palette (API badge blue, cool surfaces) |
| App opens in dark mode | ✅ System dark → navy surfaces, readable white text, blue CTAs |
| System / Light / Dark setting works + persists | ✅ Settings control wired to `setMode`; AsyncStorage `pesaroute.themeMode` |
| Bottom/drawer navigation | ✅ Drawer themed (navy + blue accent) |
| Home screen both themes | ✅ Verified on emulator (was broken pre-sweep; now correct) |
| Auth screen dark | ✅ Verified (heading readable, themed buttons) |
| No hardcoded colours leak in dark | ✅ ~128 literals converted; `tsc` clean; inverted-chip icon fixed |
| No screen overflows small Android | ✅ Screens use ScrollView/flex; no fixed widths introduced |
| Privacy/range modes still hide exact values | ✅ No logic changed — styling-only refactor |

_Dark mode verified on the `PesaRoute_API_35` emulator for the shell, Auth, and Home (the previously-broken screen). Remaining screens follow the identical, typecheck-clean `makeStyles(t)` pattern; a full per-screen manual walkthrough in dark is the recommended next QA pass._

## Known issues / not-yet-done
- Placeholder screens still need content (mobile Pricing/Checkout; web finder/watchlist/brief/virtual-portfolio, several professional/provider pages).
- Web loading/empty/error states not fully standardized on the shared components everywhere.
- No shared web `Input`/`Select`/`FilterChip` primitives yet.
- Raster logo (`pesaroute-logo.png`) still green-shielded (SVG `BrandLockup` is blue).
- Full manual dark walkthrough of every mobile screen pending.

See `docs/ui-overhaul-summary.md` and `docs/ui-audit.md` for the full scope.
