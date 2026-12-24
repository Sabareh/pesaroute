# Mobile Kenyan Redesign Plan

_2026-07-05 · Plan only. Baseline: Expo app, 23 screens, full theme system (`src/theme/tokens.ts` + ThemeProvider, light/dark, System-Light-Dark setting) shipped this week. This plan re-aims colour, navigation, hierarchy and voice — the architecture stays._

## 1. Theme: Kenya palette via the existing tokens

One-file change (`tokens.ts` values) per the design direction:
- **Light:** page `#F8F7F2` (warm paper), surfaces white, ink charcoal `#0B1220`, **primary `#0C8A57`** (pressed `#0A6E46`), accent `#0FA36B`, danger **`#C1121F`**/`#FDE8E8`, amber `#A16207`/`#FEF3C7`, gold `#C49A3A` (Premium/Verified only), borders warmed (`#E4E7E2`).
- **Dark:** keep the shipped deep-navy night (`#07111F` page — already the suggested value); primary `#18C77A`, danger `#F87171`. **Rules:** green as accents/CTAs only — no large green fills, no neon-on-black betting feel; red strictly risk/destructive.
- Drawer/header chrome: fixed charcoal-black `#0B1220` with green active accent (replaces navy+blue `NAV_ACCENT`).
- Every screen inherits automatically via `useTheme()`/`makeStyles(t)` — the sweep we completed makes this a token flip, not a re-sweep. Assets: re-recolour logo set blue→green (same hue-rotation pipeline).

## 2. Navigation: bring back bottom tabs

**Decision: Option A — `Home · Learn · Simulate · Journal · Profile`.**
Rationale: the loop we sell is Learn→Simulate→Journal; those three deserve thumb-level permanence. Journal is our retention + differentiation surface (competitors have none) — burying it in a drawer (today's state) kills the habit loop. "Explore/Marketplace" stays one tap away as Home's top quick action + drawer, because browsing is a means, not the loop. `App.tsx` still contains the old tabBar styles — restoration is low-cost.
- Drawer remains for secondary destinations (Assessments, Marketplace, Passports, Route, Mirror, Scam, Land, Professionals, Premium, Inbox, Help, Terms, API) — unchanged grouping, re-skinned chrome.
- Tab icons: existing Ionicons outline set; active = green pill/underline on charcoal-safe contrast.

## 3. Home screen re-hierarchy (the big UX change)

Order today: hero + XP stats → continue learning → quick actions → route builder. **New order — practical first, gamified later:**
1. **"Start with my amount"** — the amount-range cards + goal chips move to the top (this is our signature interaction; it currently sits below the fold). Header line: `Karibu{, name}. Where is your money today?`
2. **Continue learning** — resume card with progress.
3. **Check red flags** — Scam checker as a first-class tile (green shield, one tap).
4. **Simulate a product** — entry into product-aware simulation.
5. **Save to journal / journal nudge** — last decision surfaced with review-date reminder.
6. **Request professional review** — calm card, gold Verified seal.
7. XP/streak strip — demoted to a slim row (progress matters; it isn't the point).
- Trust micro-strip under the header on first sessions: `No M-Pesa PIN · No passwords · Ranges welcome`.

## 4. Screen-level changes (beyond the token flip)

| Screen | Change |
|---|---|
| Amount cards (shared) | Bigger, 2-col, KES ranges + `Prefer not to say` styled as an equal choice, not a footnote |
| Product cards | Add freshness dot + source name line to every card (data exists; UI omits it in places); category tint chips (greenSoft) |
| Simulator results | "Decision tool" framing: result card leads with `What you'd have` + net-after-costs; `Educational estimate — verify with provider` stamp styled-in; Save-to-journal as the primary post-result CTA |
| Learning cards | Track cards gain lesson-count + minutes + a plain `Who this is for` line (first-jobber/chama/etc.) |
| Journal | Entry composer highlights range-mode toggle; review reminder default on |
| Pricing/Checkout | Reassurance framing at the payment moment: trust strip above the phone-number field, `Cancel anytime`, gold Premium badge, calmer copy (`Spend less than a lunch before you risk a salary`) |
| Privacy screens | Already strong — re-skin only |
| Land | Choropleth stays green (now harmonized with brand); brighten low-end of dark ramp (known issue) |

## 5. Copy & voice (microcopy pass)

- Swahili as seasoning, English as spine (v1): `Karibu`, `Jifunze kwanza`, `Pole pole — no rush decisions`, section eyebrow `Njia yako` (your route). Every Swahili string has meaning-adjacent English context; wrapped for future i18n.
- Empty states become human + next-step: Journal → `Nothing here yet. Your first decision deserves a record — even a KES 5,000 one.` Watchlist → `Watch a product and we'll tell you when its rate changes.` Notifications → `All quiet. We only message when something about your money world changes.`
- Practical examples use canonical amounts everywhere: 5k / 10k / 50k / 100k / 500k.
- Kill remaining corporate phrasing ("entitlements", "placeholder" strings user-visible on Pricing/Privacy screens).

## 6. Trust surface (mobile-specific)

Trust badges component reused at: first launch (privacy onboarding — exists, re-skin), any amount entry, professional-sharing consent, checkout. Scam-checker promoted to Home. Freshness legend accessible from any product list (small `ⓘ` → sheet).

## 7. Progress without gambling

Keep XP, streaks, badges for **learning only** (already the case — preserve the guard). Never a green/red gain-loss flash on simulated returns; results presented as ranges/estimates with sources. No confetti on money screens; celebration is allowed on lesson completion only.

## 8. What does NOT change

Theme architecture, dark-mode plumbing, screen inventory, API layer, KeyboardAvoiding/ScrollView structure, accessibility wins (44px+ targets), the maliprime component library (values re-skin only), the no-payments/no-execution boundaries.

## 9. Acceptance criteria

Token flip renders every screen correctly in light+dark (spot-walk: Home, Learn, Simulate, Journal, Land, Pricing, Auth, drawer); bottom tabs functional with state preserved per tab root; Home leads with amount-first flow; no blue remnants (`grep -i 2457FF|4F7CFF|5B8CFF` → 0); no neon-on-black surfaces in dark; copy pass merged (no user-visible "placeholder"); typecheck + logic tests green; emulator screenshots light+dark attached to PR.
