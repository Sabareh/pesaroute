# PesaRoute Kenyan Design Direction

_2026-07-05 · Direction only — no implementation. Supersedes the blue palette in `docs/design-system.md` **upon approval**; the token architecture (CSS vars + mobile ThemeProvider) is retained exactly, so this is a value change, not a system change._

## 1. Brand positioning

**PesaRoute is the guided money-decision platform for Kenya.** Not a marketplace, not a calculator, not a course, not a broker — the place a Kenyan goes *before* money moves: Learn → Practice → Simulate → Compare → Journal → Professional review. The brand promise is **clarity before commitment**, delivered with the seriousness of a bank and the warmth of a good chachu (mentor). Tagline stays: **"Before you invest, understand the route."**

Positioning against competitors: Serrari is noisy, Yield is a table, calculators are single-use, Centonomy is a classroom, Hisa/Ndovu/Chumz execute money. PesaRoute is the only one that owns the *decision* itself — and the only one whose visual identity should feel like it was designed **in Nairobi, for Kenya**, not localized into it.

## 2. Visual principles

1. **Kenyan by palette and voice, not by decoration.** The flag lives in the colour system and the copy's specificity — never as bunting, watermarks, or safari clichés.
2. **Grounded premium.** Deep charcoal-black authority + warm paper white + one confident green. Quiet, dense, exact — a well-made passbook, not a fintech carnival.
3. **Real things over abstractions.** Real product screens, real amounts (KES 5,000 / 50,000 / 500,000), real photography of Kenyans. No blobs, no robots, no 3-D coins.
4. **One accent at a time.** A section earns green *or* red *or* gold — never a rainbow.
5. **Honesty is the aesthetic.** Freshness labels, source links, "educational estimate" stamps, and disclaimers are styled as first-class UI, because they are the product.

## 3. Colour system — "MaliPrime Kenya"

Keeps the token names and light/dark architecture; changes values. Primary moves from blue to **Kenya Green**; black/charcoal carries authority; red is *strictly* semantic; gold is Premium-only.

### Light theme
| Token | Value | Role / rationale |
|---|---|---|
| page | **#F8F7F2** | Warm off-white paper (replaces cool #F7F8FB) — instantly de-SaaSes the product |
| surface | #FFFFFF | Cards, nav, inputs |
| surfaceAlt / surfaceMuted | #F1F4F2 / #EAEFEA | Green-warmed greys (replace blue-greys) |
| ink / ink2 / ink3 | #0B1220 · #4D5A57 · #74807C | Charcoal text ramp, warmed toward green-grey |
| **primary** | **#0C8A57** | Kenya Green 600 — CTAs, links, active. White text = ~5.0:1 ✅; as text on page ≈ 4.6:1 ✅. (User-suggested #0FA36B fails AA both ways — kept as `accent`.) |
| primaryPressed | #0A6E46 | Hover/pressed |
| accent | #0FA36B | Bright Kenya green — rings, badges, tiles, focus, data-viz (non-text) |
| emerald / greenSoft | #0C8A57 / #E7F4EC | Success family = primary family (deliberate: growth *is* the brand) |
| deepGreen (new alias → navy slot ok) | **#064E3B** | Hero bands, footer alt, "forest" sections |
| navy/surfaceInk | #0B1220 → charcoal-black chrome | Sidebar/banners: black authority instead of navy |
| warning / amberSoft | #A16207 / #FEF3C7 | Caution (text-safe) |
| **danger / dangerSoft** | **#C1121F** / #FDE8E8 | Kenya Red — risk flags, scam alerts, destructive ONLY. Never decorative, never CTAs. (Dark mode uses #F87171/#E5484D family.) |
| gold | **#C49A3A** | Premium tier badge + professional "Verified" seal ONLY. Hard cap: those two uses. |
| info | #0284C7 | Demoted to links-in-content and info toasts only |
| border / borderStrong | #E4E7E2 / #C9D0CB | Warm hairlines |

### Dark theme
page **#07111F**, surface #0D1B2E, surfaceAlt #12233A (already shipped — the suggested deep black/navy IS our current dark theme); **primary #18C77A** (existing dark emerald), pressed #12A462; danger #F87171; text #F8FAFC/#B6C2D2/#8795A8. Rule: dark mode = deep night + green signal; **no neon saturation walls, no betting-app glow** — green appears as accents and CTAs, never as large fills.

**Migration note:** this maps 1:1 onto existing tokens (`--c-primary`, `--c-accent`, `mobile tokens.ts`). Web is a variable-value change + homepage/advertise literal constants + BrandLockup + raster-logo re-recolour (blue→green hue rotation, same pipeline as last time). Mobile is `tokens.ts` values. Estimated blast radius: ~6 files + assets.

## 4. Typography

System stack, unchanged (never bundle SF): `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", "Geist", "Segoe UI", Roboto, Helvetica, Arial, sans-serif`. Marketing pages keep **Manrope** (runtime Google-Fonts link, graceful fallback) as the display voice — its geometric warmth suits the paper-white direction. Mobile: native system font (SF on iOS, Roboto on Android). Scale unchanged (web 7-step, mobile tokens.ts). Numbers always `tabular-nums` in tables/simulators. Headlines: tighter (-0.03em), heavier (800) on marketing; sentence case everywhere; ALL-CAPS only for 11–12px eyebrows.

## 5. Iconography

Keep the current monochrome 1.7px line system (lucide on web, Ionicons outline on mobile) — it's already right. Icons inherit `currentColor`; tinted-square icon chips move from blue-tint to `greenSoft`/`accent` at 10–12% alpha. No duotone, no filled emoji-style, no 3-D.

## 6. Image direction

**Photography-first, Kenyan-first.** Subjects: a young professional on a phone in a Nairobi setting; a chama meeting around a table with notebooks and a phone; a student; a farmer/jua kali tradesperson; hands + title deed + phone for land. Treatment: natural light, warm grade matching #F8F7F2, honest settings (offices, homes, market, boda stage), never posed-corporate. Sources: commissioned shoot or curated Kenyan photography (e.g. local photographers / vetted Unsplash-Kenya), each image audited for "does this look like us, not an ad?" **Interim rule until real photos exist: skyline photo + real product-UI screenshots only. No stock substitutes, no AI people.**

## 7. Illustration direction

Minimal and diagrammatic only: the **route motif** (the logo's road/path extended into thin 2px path-lines with waypoint dots connecting steps/sections), simple flat-colour spot maps (the Kenya county silhouette we already render is on-brand), document/checklist glyphs. Flat, 2-colour (ink + green), geometric. **No characters, no mascots, no isometric cities, no gradient blobs.**

## 8. Layout principles

12-col / 1200px max marketing container (existing); generous whitespace on paper-white; **cards keep 16–22px radius + hairline border + card shadow** (system unchanged); dark sections (charcoal #0B1220 or deepGreen #064E3B) used as full-bleed "bands" max twice per page; route-line connectors between sequential steps; sticky white top-nav with green CTA. Density increases inside the app (tables, labels), breathes on marketing.

## 9. Mobile-first rules

Design at 360×800 first (Kenyan Android median), scale up. Tap targets ≥48px. One primary action per screen. Amount-range cards are the signature control — big, thumb-first, "Prefer not to say" always present. Bottom tabs return (see mobile plan): Home · Learn · Simulate · Journal · Profile. Data-light: no marketing images inside the app, SVG over raster, no autoplaying anything (bundle + bandwidth respect).

## 10. Web rules

Marketing pages fixed-light on paper-white (as today, palette swapped). App shell: white nav + charcoal sidebar (existing structure, black instead of navy). Green = interactive; charcoal = structure; red = risk only. Every marketing page: H1 once, trust strip within first viewport, one primary CTA repeated, metadata + OG (see SEO plan). Homepage hero simulation card must show **honestly-labelled sample data** ("Sample · educational estimate") until wired to the live rates endpoint.

## 11. Accessibility

WCAG AA floor: body text ≥4.5:1, large/bold ≥3:1 (all palette values above chosen to pass on their intended grounds); never green-on-red or red-on-green adjacency for state (colour-blind safety — pair icons/labels with colour); visible `:focus-visible` ring (accent green at 25–30%) on every interactive element; keyboard-completable forms; reduced-motion respected (already implemented); alt text mandatory (see visual asset plan); Swahili phrases wrapped with `lang="sw"`.

## 12. Trust & privacy rules (visual)

The trust strip (No M-Pesa PIN · No bank passwords · We never hold money · Use ranges · Source-linked) is a **designed component**, present above the fold on every acquisition page and at every data-entry moment in-app. Freshness labels: green dot = fresh, amber = aging, red = stale — with dates. "Educational estimate, not advice" stamps on every simulation output. Professionals always shown with verification category (e.g. "CMA-licensed adviser") — gold seal, never "top rated". Payment moments (Premium) framed with the same strip + "cancel anytime".

## 13. What to avoid (hard rules)

Government-portal aesthetics (coat of arms vibes, flag banners); flag-as-decoration; safari/acacia/lion clichés; betting-app neon green on black; crypto glow, candles, coins; generic AI SaaS (blue gradients, glassmorphism, robots, blobs); foreign corporate stock photos; fake testimonials; fake "live" numbers; red CTAs; gold beyond Premium/Verified; the forbidden vocabulary (best investment, guaranteed, risk-free-as-hype, buy/trade now, winner, top pick, beat the market, get rich, AI-powered wealth).
