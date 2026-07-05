# PesaRoute UI Audit (Phase A)

_Date: 2026-07-04 · Scope: web (`apps/web`, Next.js 15 + Tailwind) and mobile (`apps/mobile`, Expo SDK 54 + React Native 0.81) · Method: three parallel read-only code audits (web UI, mobile UI, design tokens)._

This audit is the gate for the UI overhaul + mobile dark-mode work. **No implementation has been done yet** — per the brief, this document lands first. The one decision that blocks Phase B (the primary brand colour) is called out in [§10](#10-decision-required-primary-brand-colour).

---

## 1. Executive summary

PesaRoute already has a **mature, well-documented design language on web** ("MaliPrime Liquid": 17 canonical tokens + 27 aliases, full light/dark, Tailwind-integrated) and a **shared component library on both platforms** (`maliprime.tsx`). The product tone is on-brand: microcopy is compliant (no "best/guaranteed/buy now" violations), there is **no encoding mojibake**, and touch/keyboard/state handling on mobile is largely solid.

The gaps are concentrated and addressable:

1. **Mobile has no dark mode at all** — no `useColorScheme`, no dark tokens, `app.json` pinned to `"light"`, `StatusBar` hardcoded, and ~**128 hardcoded colour literals** across screens. This is the headline work.
2. **Design tokens are asymmetric** — web is rich; mobile is a single flat light palette whose `primary` is **black `#11110F`**, not the brand green. Three semantic slots the brief wants (`surfaceMuted`, `amberSoft`, `dangerSoft`) don't exist on either platform.
3. **Consistency debt** — loading/empty/error states are applied unevenly on web (bare `<p>Loading…</p>` vs. the `LoadingState` component); mobile scatters semantic colours (three different "amber"s, ad-hoc danger backgrounds).
4. **A brand-colour question** — the brief specifies a **blue** primary (`#2457FF`); the app currently ships **green** (`#1A6B45`). Decision required before Phase B.

Overall grade: **web B+ (polish + consistency), mobile B− (good bones, needs tokenization + dark mode).**

---

## 2. Current UI strengths

**Web**
- Clean token architecture in `apps/web/app/globals.css` + `apps/web/tailwind.config.ts` — CSS-variable channels with alpha support, full `html.dark` theme, no-flash theme script in the root layout.
- Homepage (`app/page.tsx`) is polished and intentionally fixed-light (navy skyline band, animated reveals, market-rate strip).
- Most core flows are polished: Learn hub, Explore, Tracks/Courses, Marketplace hub + products + product detail + compare, Simulate hub + product simulation (SVG projection curve), Land Explore (real Kenya choropleth), Product Passports, Provider dashboard.
- Parameterized badge system (`TrustBadge` tones → `RiskBadge`/`LiquidityBadge`).
- **Microcopy is compliant** — "risk-free" appears only for the *virtual/educational* simulator; "guaranteed" appears only inside explicit disclaimers; `CompareBuilder` literally says "We do not pick a winner."
- **No mojibake** — the 43 `·` characters are intentional content separators.

**Mobile**
- Sound navigation architecture (custom drawer, 5 primary + 14 secondary destinations, animated scrim).
- A real shared component library (`src/components/maliprime.tsx`): Screen, PremiumCard, Primary/SecondaryButton, Risk/Liquidity/Trust badges, ProductPassportCard, ProfessionalCard, Empty/Loading/Error states.
- **Accessibility basics are good**: touch targets ≥44px, `KeyboardAvoidingView` in `App.tsx`, loading/empty/error states imported across most screens.
- **No mojibake, no `TODO/FIXME`** markers.
- Most screens (Home, Practice, Simulators, Assessments, Scam checker, Journal, Portfolio, Route result, Terms, Auth) are polished and already lean on `maliPrime` tokens.

---

## 3. Current UI weaknesses

| Area | Weakness | Evidence |
|---|---|---|
| Mobile theming | No dark mode; single light palette | `maliprime.tsx:5–52`, `app.json:9` |
| Token symmetry | Mobile `primary` is black, web is green; slots missing (`surfaceMuted`/`amberSoft`/`dangerSoft`) | token audit §5 |
| State consistency (web) | Mixed `LoadingState`/`ErrorState`/`EmptyState` vs. inline `<p>` | `learn/page.tsx:52`, `marketplace` browser, `simulate` form |
| Semantic colour drift (mobile) | 3 "amber"s (`#A86500`,`#8D6A2E`,`#7A5B22`), ad-hoc danger bg (`#FFF1F0`,`#FFF7E8`), placeholder `#7D8794` | Journal, Portfolio, ScamChecker, Pricing, Checkout |
| Off-brand screen | `LandDecisionSafetyScreen` (1562 lines) carries a bespoke palette + 31 hardcodes | `LandDecisionSafetyScreen.tsx:34–45, 1200–1510` |
| Drawer chrome | Hardcoded dark `#10182B` in an otherwise light app; won't theme | `App.tsx:814` |
| Unfinished pages | Several web + mobile screens are placeholder/partial (see §4, §5) | — |
| Typography scale | Web has 7 levels; mobile has 4 informal ones — cross-platform size drift | token audit §3 |

---

## 4. Web issues (detail)

**Unfinished / partial pages** (functional but sparse styling, safe to polish later): `learn/lessons/[id]`, `learn/assessments/[slug]`, `learn/practice` + `[id]`, `learn/my-activity`, `learn/resources`, `learning/[trackSlug]/[lessonSlug]`, `marketplace/finder`, `marketplace/watchlist`, `marketplace/brief`, `simulate/virtual-portfolio`, `land/before-you-pay`, `land/checklist`, `land/opportunities/[id]`, most of `professional/*`, `provider/products`, `provider/product-passport-editor`, `payments/status`, `terms`.

**Hardcoded colours that should be tokens** (distinct from intentional marketing hardcodes on `page.tsx`/`BrandLockup.tsx`):
- `app/learning/page.tsx:152` — `bg-[#11110f]` → should be `bg-surfaceInk`.
- `app/professional/settings/page.tsx:68` — `bg-[#D9D5CC]` toggle-off → needs a token.
- `app/land/explore/page.tsx:14–26` — 5-step choropleth scale + text literals → extract to a config/scale.

**Inconsistent states** — standardize on `LoadingState`/`ErrorState`/`EmptyState`:
- Land Explore map: plain-text "Loading the map of Kenya…" (`land/explore/page.tsx:138`).
- Marketplace browser: bare "Loading…" (`marketplace/products` browser ~:143).
- Simulate form: no loading state while calculating.
- Watchlist / Brief / Virtual portfolio / Provider pages: crude or missing.

**Responsiveness**
- `marketplace/compare/CompareBuilder.tsx:240` — `min-w-[640px]` table → wrap in `overflow-x-auto`.
- `learn/page.tsx:82` — `grid-cols-3` on mobile → `grid-cols-1 sm:grid-cols-3`.
- Homepage uses many arbitrary `text-[14.5px]`-style sizes (functional, not ideal).

**Font** — `page.tsx` references `'Manrope'` but the font is loaded via a runtime `<link>` only; on slow networks it falls back. Acceptable, but note for Phase H.

---

## 5. Mobile issues (detail)

**Placeholder / partial screens**: `PricingScreen`, `CheckoutScreen`, `HealthDebugScreen` (dev-only), plus partial polish on `NotificationsScreen`, `PrivacySettingsScreen` (biometric/reset/export placeholders), and `MarketplaceScreen` detail.

**Highest-priority screen**: `LandDecisionSafetyScreen.tsx` — off-brand bespoke palette (`#1A6B45`, `#9FCBB0`, `#2E8659`, `#5FAE81`…), 25+ `#FFFFFF` surfaces, custom shadow/overlays, SVG map colour scale — all need tokenization + dark variants. Also a keyboard-overlap risk in its bottom-sheet form (no local `KeyboardAvoidingView`).

**Semantic-colour consolidation targets** (extract to tokens):
- Placeholder text `#7D8794` → `textTertiary` (5+ screens).
- Danger surfaces `#FFF1F0`, `#FDECEC` → `dangerSoft` (Journal, Portfolio, ScamChecker, PrivacySettings).
- Warning surfaces `#FFF7E8`, `#F7F2E7`, `#FBF7EF` → `amberSoft` (ScamChecker, Passports, Pricing, Land).
- Warning text `#A86500`, `#8D6A2E`, `#7A5B22` → one `warning`/`warningText` token (Checkout, Pricing, Passports, ScamChecker).
- Success surfaces `#E8F0EA`, `#E9F8F1`, `#E6F2EA` → `emeraldSoft`.

**Counts**: ~110 hex + ~18 rgba = ~128 literals. Worst offenders: `LandDecisionSafetyScreen` (31), `maliprime.tsx` (28), `App.tsx` (12), `ScamCheckerScreen` (9), `PricingScreen` (8).

---

## 6. Accessibility issues

- **Missing input labels** (web): `marketplace/products/[slug]/ProductActions.tsx:89` (numeric input, no label/aria/placeholder); `simulate/[productSlug]/SimulationForm.tsx` (contribution, top-up, rate, month slider). ✔ `land/compare/LandCompare.tsx` does it right (use as the pattern).
- **Focus-visible coverage** (web): only Primary/Secondary buttons ring; sidebar links, search, filter chips, the settings toggle lack visible focus. `globals.css:178` has a global `:focus-visible` — ensure interactive elements actually receive it.
- **SVG map keyboard nav** (web `land/explore`): paths are click-only; add keyboard affordance or an alternative list.
- **Mobile**: touch targets and keyboard handling are good; main dark-mode a11y risk is contrast once dark tokens exist (must verify text ≥ AA on dark surfaces, and that risk/warning badges stay legible).

---

## 7. Inconsistent / duplicated components

- **Buttons & chips diverge across platforms** because mobile `primary` is **black** while web is **green**: `PrimaryButton`, `GoalChip`/`LiquidPill` render different fills. Aligning primary resolves this.
- **Error state** background differs (web `danger/0.06` vs. mobile `#FFF1F0`).
- **Web loading/empty/error** used inconsistently (component vs. inline) — pick the component everywhere.
- **Badges are already aligned** (Risk/Liquidity/Trust share logic on both platforms) — good baseline.
- **Inputs have no shared component** on web (one-offs in `ProductActions`, `LandCompare`) → introduce `Input`/`Select`/`FilterChip`.

Standardization targets (brief's component lists) mostly already exist as `maliprime.tsx` exports; this is an **extend-and-tokenize** job, not a rewrite. Net-new needed: `Input`, `Select`, `FilterChip`, `CompareTray`, `SourceBadge`, `FreshnessBadge`, `PracticeCard`, `SimulationResultCard`, `JournalCard`, `PortfolioCard`, `DataSharingCard`, mobile `SafeAreaScreen`/`AppHeader`/`BottomTabs`.

---

## 8. Hardcoded-colour risks

| Platform | Risk | Notes |
|---|---|---|
| Web | **Low–medium** | Most hardcodes are intentional marketing (`page.tsx`, `BrandLockup.tsx`). Real offenders: `learning/page.tsx:152`, `professional/settings:68`, `land/explore` scale. Everything else routes through `--c-*` tokens. |
| Mobile | **High** | ~128 literals, no dark variants → these are exactly what breaks dark mode. Must tokenize before/with dark mode. |

**Important upside:** because web colours flow through `--c-primary` etc., re-theming is mostly a **variable-value change**, not 127 edits. The only true web edits for a primary change are ~4 literal `#1A6B45` in `page.tsx`, `BrandLockup.tsx:20`, and the `land/explore` scale — plus decoupling the `emerald/success/leaf/teal` aliases (which currently point at `primary`) so "success" stays green if primary moves.

---

## 9. Dark-mode blockers (mobile)

**Infrastructure**
1. `app.json:9` `"userInterfaceStyle": "light"` → `"automatic"`.
2. `App.tsx:669` `StatusBar style="dark"` → conditional on scheme.
3. `maliprime.tsx:5–52` — no dark palette; tokens are literal light hex.
4. No `useColorScheme()` / theme context / persistence anywhere.

**UI**
5. `App.tsx:814` drawer bg `#10182B` fixed (needs light/dark).
6. `LandDecisionSafetyScreen` — 25+ white surfaces + custom palette + SVG scale + shadow.
7. Conditional card backgrounds (`#FFF1F0`, `#FFF7E8`, `#E9F8F1`, `#F7F2E7`) — no dark variants.
8. Borders `rgba(17,17,15,0.10)` (dark-on-light) become invisible on dark.
9. Shadows `#11110F`/`#000` need dark-mode softening.

**Plan**: introduce a `ThemeProvider` + `useTheme()` returning a token object; move all `maliPrime.colors` reads through it; add a dark palette; persist `system|light|dark` via AsyncStorage; add the Settings control; then sweep screens worst-first (Land → App drawer → conditional cards → the rest).

---

## 10. Decision required: primary brand colour

The brief's Phase B palette specifies **`primary #2457FF` (blue)**. The app currently ships **`#1A6B45` (green)**. Notably, the canonical `docs/design-system.md` documents MaliPrime's original primary as **Apple-blue `#0071E3`** — so the green is itself a later drift, and the brief's blue is closer to the *documented* MaliPrime identity.

**Blast radius (measured):**
- Web: ~127 usages of `bg/text/border-primary` across ~30 files — but they resolve through `--c-primary`, so the switch is mostly **one variable value** + decoupling the green-text aliases + ~4 literal fixes.
- Mobile: only **3** green references (mobile primary is black today); trivial.

**Options**
- **A — Adopt the brief's blue** (`#2457FF` primary; keep a distinct `emerald #0FA36B` for success). Matches the spec and the original MaliPrime doc; changes the brand we most recently shipped in green.
- **B — Keep green** (`#1A6B45` primary; adopt the brief's *structure* — bluer neutrals, `surfaceMuted`/`amberSoft`/`dangerSoft`, mobile dark mode — and use blue only as the info/learning accent). Zero brand risk; deviates from the literal spec.

This is a brand call, not a technical one — surfaced to you before any repaint.

---

## 11. Proposed overhaul plan (maps to brief Phases B–J)

1. **Phase B — Tokens (foundation).** Finalize the light palette per the chosen primary; add `surfaceMuted`/`amberSoft`/`dangerSoft` to web (`globals.css` + `tailwind.config.ts`); build the **mobile token system**: `theme/tokens.ts` (light + dark), typography/spacing/radius/shadow scales aligned to web.
2. **Phase E — Mobile dark mode (headline).** `ThemeProvider` + `useTheme()` + `system/light/dark` persistence; Settings control; `app.json` → `automatic`; conditional `StatusBar`. _Done alongside B because they're inseparable._
3. **Phase D — Mobile sweep.** Replace the ~128 literals with tokens, worst-first (Land, drawer, conditional cards); standardize the remaining components; verify no small-screen overflow.
4. **Phase C — Web polish.** Standardize loading/empty/error usage; fix the 3 token hardcodes; add `Input`/`Select`/`FilterChip`; compare-table overflow; learn grid breakpoint.
5. **Phase F — Microcopy/encoding.** Already largely compliant; light pass for casing/labels and the brief's approved phrasings.
6. **Phase G/H — A11y & perf.** Input labels + focus-visible sweep (web); confirm dark contrast (mobile); memoize long lists; keep libraries lean (no new heavy deps).
7. **Phase I/J — QA + docs.** Run lint/typecheck/build/tests per platform; write `design-system.md` (update), `mobile-dark-mode.md`, `ui-overhaul-summary.md`, `ui-qa-report.md`.

**Recommended first implementation chunk:** **B + E together** (mobile token system + real dark mode) — it's the explicit priority, self-contained, and unblocks the mobile sweep. Web polish (C) follows.

---

## 12. Commands to run in QA (discovered)

- Backend tests: `apps/api` Django test suite (via the venv python).
- Web: `npm --prefix apps/web run lint` · `typecheck` · `build`.
- Mobile: `npm --prefix apps/mobile run typecheck` · `test:logic` (tsx node tests). _(No mobile lint script defined; note in QA.)_

_Exact commands verified against `package.json` in Phase I before running; results will be recorded in `docs/ui-qa-report.md`._
