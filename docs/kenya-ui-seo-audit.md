# Kenya UI + SEO Audit

_2026-07-05 · Audit only — no implementation. Basis: full code inspection of `apps/web` (~46 routes) and `apps/mobile` (23 screens), the shipped blue MaliPrime token system, and the metadata/SEO layer._

## 1. What feels generic or AI-generated

- **The blue.** `#2457FF` primary is the single most common fintech/SaaS colour on earth (Stripe, Revolut, Wise, every AI startup). It says "venture-backed app", not "Kenyan money". Nothing in the palette is ours.
- **Template marketing anatomy.** Homepage = badge → big headline → two CTAs → stat strip → 4 pillar cards → 4 step cards → 3 product cards → CTA band → footer. It is *competent*, and it is also the exact skeleton of ten thousand AI-generated landing pages. Same for `/advertise`.
- **Copy cadence.** "Practice today. Invest better tomorrow.", "A calmer way to learn money", "From curious to confident" — clean, rhythmic, and placeless. Swap the logo and this could sell HR software in Austin.
- **Illustrative-fake data presented as product.** The hero simulation card (125,430 KES, +8.45%, conic-gradient donut) and the MARKETS rates are hardcoded placeholders (`TODO(api)` in the source). Polished fake numbers are the signature AI-page tell — and a trust risk for a product whose whole pitch is source-linked honesty.
- **Zero photography of people.** One Nairobi skyline photo is the only real image in the product. No Kenyans appear anywhere on a platform about Kenyan money decisions.
- **Icon-in-tinted-square card grids** repeated on every marketing surface (pillars, WHY, WHO) — the default Tailwind-page pattern.

## 2. What does not resonate with Kenyan users

- **No Kenyan voice.** The mobile app has exactly two Swahili words ("Karibu!", "Jifunze") — the web has zero. No "chama" on the homepage. No "first salary". No "black tax". No "before you send a deposit".
- **The money is abstract.** Kenyan buyers think in concrete amounts and concrete fears: *KES 10,000 first salary; KES 50,000 chama contribution; KES 300,000 land deposit that might be a con.* The homepage sells "confidence" and "routes" — feelings, not situations.
- **The audience is invisible.** First-jobbers, chamas, SACCO members, diaspora, land buyers, jua kali — none are named on any marketing surface. The product actually serves them (the screens exist!), but the story never says so.
- **Trust is asserted, not demonstrated.** "Safe & Private" is a bullet with a lock icon. The Kenyan-specific promises that actually convert — *no M-Pesa PIN, no bank passwords, use ranges, we never touch your money* — exist in the footer disclaimer and mobile onboarding, but not above the fold where the fear lives.
- **The flag strip** (the tiny black/red/green rectangle labelled "Kenya-First") is currently the *only* Kenyan visual cue — decoration standing in for substance.

## 3. Pages lacking conversion focus

| Page | Problem |
|---|---|
| Homepage | Hero CTA "Start Learning Free" sells homework, not outcomes. No amount-first entry ("Start with my amount") although the mobile app leads with exactly that flow. No segment paths. No pricing teaser. No professional-review story. No land story (a flagship differentiator!). |
| `/marketplace`, `/simulate`, `/learn` hubs | App-shell pages that assume intent; no acquisition framing, fine for logged-in users, dead ends for a cold visitor who lands there from search. |
| `/land-decision-safety` | The single most emotionally charged offer in the product ("don't lose your deposit") is presented as a feature page, not a landing page. |
| `/pricing` | Linked in the homepage nav — **the route does not exist** (goes 404 via `/pricing`). Conversion-killing. |
| `/advertise` | Good bones (just shipped) but same generic-blue anatomy; will inherit the rebrand. |
| No `/start`, no segment landers | Zero pages built for paid traffic; every ad click would land on the generic homepage. |

## 4. Pages lacking SEO structure

**Technical layer — effectively absent:**
- No `sitemap.xml`, no `robots.txt`, no `metadataBase`, no canonical URLs, no OG/Twitter images (zero share cards anywhere), no favicon-manifest set beyond `icon.png`, no structured data of any kind (Organization, FAQ, SoftwareApplication, BreadcrumbList — none).
- Root metadata is one generic title/description. **The homepage and `/advertise` are `"use client"` pages with no metadata export** — they can't have one without a layout/refactor; they inherit the generic root tag.
- 18 of ~46 routes export metadata (marketplace, land, simulate, passports, learning) — titles only; no descriptions on several, no OG anywhere.

**Content layer:**
- No indexable editorial pages targeting the queries Kenyans actually type ("best mmf rates kenya 2026", "how to buy treasury bills dhowcsd", "sacco vs mmf", "land buying process kenya"). Competitors (Yield.co.ke, Serrari, Kenya MMF Calculator) win these today with thin content we could beat with sourced, dated, calculator-backed pages.
- Learning content (62 lessons!) is locked behind an app shell — massive unindexed SEO asset.
- No `/methodology`, `/sources`, `/about` trust pages — YMYL (finance) content ranks on demonstrated trustworthiness; we have the substance (source-linked data, freshness labels) but no crawlable proof.

## 5. Weak mobile screens (for this redesign's purpose)

- **Drawer-only navigation** hides the core loop; the 5-tab bottom bar was removed but its styles remain in `App.tsx`. Kenyan mass-market apps (M-Pesa, banking supers) train bottom-tab muscle memory.
- **Home** is functional but leads with XP stats over the amount-first question; quick-action tiles are text-only cards (no colour temperature, no product identity).
- **Pricing/Checkout** work (real billing + STK-push flow) but read as developer surfaces — no reassurance framing around the payment moment (the single scariest moment for a Kenyan user in-app).
- **Empty states** are grammatically fine but human-cold ("No entries yet."); no local warmth, no next step.
- The blue CTA everywhere reads "generic app", same as web.

## 6. Brand inconsistencies

- Marketing pages: Manrope + literal hex; app: system stack + tokens (intentional, but the seam shows in tone, not just tooling).
- The raster logo (green→blue-recoloured shield) vs SVG `BrandLockup` are near-identical but not pixel-identical.
- `docs/design-system.md` (blue, yesterday) vs the original MaliPrime doc (Apple blue) vs the first shipped green — third palette pivot incoming; tokens make it cheap but the docs must land in the same commit this time.
- Homepage hero badge still carries a stale green rgba tint (`rgba(26,107,69,0.10)`) behind blue text — leftover from the green era.

## 7. Missing trust signals

Above the fold: no "No M-Pesa PIN · No bank passwords · We never hold money" strip. Sitewide: no regulator-adjacent language (CMA-licensed professionals named as such), no methodology page, no data-source page, no "last updated" freshness stamps on marketing claims (the app has freshness labels; the marketing doesn't), no real founder/company identity on /about (doesn't exist), no testimonials (correctly none faked — but no placeholder architecture either).

## 8. Missing images/illustrations

Inventory: 1 skyline photo + logo + UI-drawn SVGs. Missing: real Kenyan people (professional on phone, chama meeting, student, farmer/jua kali), land/title-deed context imagery, diaspora context, product-UI screenshots as marketing assets (the actual simulator/journal/map screens are our best visuals and are never shown), OG share cards for every page group. Full plan: `docs/visual-asset-plan.md`.

## 9. The missing homepage story

Today's story: "practice investing, risk-free" → generic self-improvement. The missing story is **loss-avoidance + specificity + dignity**: *Kenya has more ways to invest than ever — and more ways to lose money than ever. Before your salary, your chama's fund, or your land deposit moves, PesaRoute shows you the route: learn it, simulate it with your amount, keep your reasoning private, and get a verified professional's eyes when it's serious. We never touch your money and never ask for your PIN.* Segment doors (first salary / chama / SACCO / land / diaspora) each open into that same loop.

## 10. Redesign order (first → last)

1. **Tokens**: blue → Kenya Green system (one-commit blast radius, both platforms).
2. **Homepage** rebuild around the new story (hero, segment doors, product loop, land + professional sections, trust strip, pricing teaser, real metadata).
3. **Technical SEO floor**: metadataBase, sitemap, robots, OG images, canonicals, Organization schema, fix the 404 pricing link.
4. **`/start` + segment landers** (paid + organic acquisition).
5. **Mobile**: bottom tabs + amount-first Home + copy warmth (theme flip arrives free via tokens).
6. **SEO content architecture** (category/comparison/tool/trust pages).
7. Marketplace polish, imagery rollout, analytics + A/B.

_Companion docs: design direction, homepage plan, advertising pages, SEO architecture, mobile plan, conversion psychology, visual assets, roadmap._
