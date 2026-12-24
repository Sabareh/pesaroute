# Homepage Redesign Plan

_2026-07-05 · Plan only. Replaces the current `app/page.tsx` story upon approval. Palette + rules: `docs/pesaroute-kenyan-design-direction.md`._

## The 5-second test (what a cold visitor must grasp above the fold)

**What:** the platform Kenyans use to understand an investment before money moves. **Who:** first salary → chama → SACCO → land → diaspora. **Why it matters:** avoid losing money you can't afford to lose. **Why trust:** never holds money, never asks for PINs, source-linked. **Do next:** *Start with my amount.*

## Page anatomy (14 sections)

### 1. Hero
- **H1 (the only H1):** `Before you invest, understand the route.`
- **Sub:** `PesaRoute helps Kenyans learn, compare, simulate, journal, and get verified guidance before moving money into MMFs, SACCOs, Treasury bills, stocks, land, chamas, and global investments.`
- **Primary CTA:** `Start with my amount` → interactive amount-range picker (KES 1k–5k / 5k–20k / 20k–100k / 100k–500k / 500k+ / *Prefer not to say*) rendered **in the hero itself** (mirrors the mobile Home flow) → routes into the guided route result. This replaces "Start Learning Free" — the amount is the hook, the dignity option builds trust instantly.
- **Secondary CTA:** `Explore investment products` → /marketplace/products.
- **Trust strip (designed component, directly under CTAs):** `No M-Pesa PIN · No bank passwords · We never hold or move money · Use ranges if you prefer · Source-linked data · Verified professionals`.
- **Visual (right):** the real product — a genuine simulator screenshot-composition (MMF vs T-bill comparison card + freshness labels + "Educational estimate" stamp), on paper-white with a thin green route-line motif. Sample data explicitly labelled `Sample`. *(Phase 2 option: swap in commissioned photo of a Kenyan professional reviewing the app, per visual-asset plan.)*
- Background: warm paper `#F8F7F2` → white; **no gradient hero, no fake dashboard.**

### 2. Problem section — "Deciding is still hard"
- **H2:** `Kenya has more investment options than ever. Deciding is still the hard part.`
- Two-column: left = the honest list (30+ MMF providers with different fees · SACCO shares vs deposits confusion · T-bills feel technical, DhowCSD is new · land deals that go wrong · US stocks from Kenya — how? · influencers who contradict each other). Right = a quiet red-accented card: `The cost of guessing` — one land-deposit cautionary framing (no fake story, statistical/educational tone). This is the **only** red on the page.

### 3. The loop — how PesaRoute works
- **H2:** `One route, five steps.` Route-line connector through: **Learn** (plain-language, Kenya-specific lessons) → **Practice** (scenarios, no real money) → **Simulate** (your amount, real product data) → **Journal** (save your reasoning, privately) → **Review** (verified professional when it's serious). Each step links to its hub. This is the differentiation section — competitors have pieces; we have the route.

### 4. Segment doors — "Built for your situation"
- **H2:** `Whatever the money moment, start where you are.`
- Six door-cards (link → future landers; interim → mapped existing pages): **First salary** ("I don't want to waste it") · **Chama** ("structure and accountability for group money") · **SACCO member** ("deposits, shares, dividends, guarantor risk") · **Land buyer** ("verify before the deposit") · **Diaspora** ("invest back home without being conned") · **Student** ("learn money before mistakes"). Each: emotional one-liner + one concrete KES amount + arrow. This section is the Kenyan heart of the page.

### 5. Product categories
- **H2:** `Learn and simulate the products Kenyans actually use.`
- Chip/card grid: MMFs · Treasury Bills · Treasury Bonds · SACCOs · Chamas · NSE Stocks · US Stocks & ETFs · Land · REITs · Fixed Deposits · Pensions · Crypto Risk Education (last one deliberately framed as risk education). Links → marketplace category filters (interim) / SEO category pages (Phase 3).

### 6. Simulator showcase
- **H2:** `Practise with your amount before risking real money.`
- Real comparison composition: e.g. `Etica MMF vs Stanbic MMF vs 91-Day T-Bill` at KES 50,000/12mo — net-after-tax rows, per-product freshness labels + source names, `Educational estimate — not advice · Verify with the provider` stamp. Data from the live marketplace endpoint when available; until then clearly-marked sample. CTA: `Run my own comparison`.

### 7. Learning showcase
- **H2:** `Structured learning for Kenyan money decisions.` (drops the "DataCamp-style" name-check in copy; the layout says it)
- Track cards with lesson counts + XP: Money Foundations · MMFs · Treasury Bills · SACCO Smart Member · Land Due Diligence · Global Investing from Kenya · Scam Defense · First Salary Money Plan. Micro-line: `Learning progress earns XP. Investment returns never do.` CTA: `Start learning free`.

### 8. Journal
- **H2:** `Remember why you made every money decision.`
- Journal-entry UI mock: decision, range-based amount ("KES 20k–100k"), reasoning, review-reminder date. Copy: `Private by default. Ranges welcome. Yours alone until you choose to share.`

### 9. Professional review
- **H2:** `When the decision is serious, get verified guidance.`
- Adviser categories (investment advisers · tax professionals · SACCO/chama specialists · land lawyers · diaspora advisers) with the gold **Verified** seal treatment + scoped-sharing explainer (`They see only what you grant. Access expires automatically.`). CTA: `Request a review`. Secondary link: `Are you a professional? Meet clients →` (/professionals lander).

### 10. Land decision safety
- **H2:** `Before you pay a land deposit, check the route.`
- The real Kenya county map render (our best visual asset) + checklist teaser (title search · seller verification · surveyor · lawyer · payment staging) + `Compare land vs MMF vs T-bill honestly`. CTA: `Open the land checklist`. This flagship differentiator finally gets homepage real estate.

### 11. Privacy pledge
- **H2:** `Plan privately. Share only when ready.`
- The six pledges as a designed checklist on a charcoal band (`#0B1220`, white text, green checks): no M-Pesa PIN · no bank passwords · no broker credentials · ranges instead of exact amounts · you control what professionals see · we never hold or execute investments.

### 12. Social proof (placeholder architecture — nothing faked)
- **H2:** `Trusted by early users.` Ships as: beta-programme framing + professional-verification explanation + logos/count of covered providers & sources ("Data from CBK, provider fact sheets, official filings"). Testimonial slots defined (name, segment, county, quote, consent flag) but rendered only when real ones exist.

### 13. Pricing teaser
- **H2:** `Free to learn. Premium when you're deciding.` Free: basic learning · product browsing · limited simulations. Premium: unlimited simulations · advanced tracks · private journal · checklists · watchlists · review prep. Gold badge on Premium (sole gold use). Anchor line: `Spend less than a lunch before you risk a salary.` CTA → real `/pricing` page (must be built — currently 404).

### 14. Final CTA + footer
- Charcoal or deep-green band: **H2** `Start before you send money.` + `Start with my amount`. Footer: existing 4-col + new links (Advertise · Methodology · Sources · About) + the standing disclaimer.

## Copy rules
Voice: plain, direct, specific; short sentences; Kenyan referents in every section (KES amounts, DhowCSD, chama, SACCO, deposit). Swahili as seasoning with `lang="sw"`: hero eyebrow `Jifunze kwanza.` and section micro-accents — never full sentences that gate comprehension. Forbidden vocabulary list enforced (no best/guaranteed/winner/etc.).

## SEO spec (this page)
- Convert to a server component wrapper (metadata cannot export from the current `"use client"` page) with the interactive pieces as client islands.
- `title`: `PesaRoute — Understand the route before you invest | Kenya` (≤60 chars). `description`: ~155 chars on learn/simulate/compare/journal/professional-review for Kenyan investments. `metadataBase: https://pesaroute.co.ke`, canonical `/`.
- OG + Twitter card (1200×630, paper-white, green route motif, headline) — see visual-asset plan.
- One H1 (hero); every section headline an H2; semantic `<section>`/`<nav>`/`<footer>`; descriptive alts; `next/image` for photos; internal links to every hub + segment lander + trust pages.
- Schema: `Organization` (+logo, sameAs) and `WebSite`; FAQ schema deferred to landers where real FAQs live. No keyword stuffing — the section copy already carries the terms naturally (money market funds Kenya, treasury bills, SACCO, chama, land due diligence).
- Perf: hero is text-first (LCP = H1), images lazy below fold, no new JS libraries.

## Acceptance criteria
5-second test passes with naive users; one H1; trust strip above fold; every CTA resolves (no 404s — `/pricing` built or link removed); Lighthouse SEO ≥ 95, perf ≥ 85 mobile; all sample data labelled; zero forbidden phrases; AA contrast.
