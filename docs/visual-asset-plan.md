# Visual Asset Plan

_2026-07-05 · Plan only. Current inventory: one Nairobi-skyline photo, the logo set, in-app SVG. Everything else below must be produced. Global rules: real Kenyan photography (commissioned or vetted local sources) — no uncanny AI humans, no foreign stock, no handshake-laptop clichés, no robots/crypto/casino visuals, no flag-plastering. Product-UI screenshots are first-class marketing assets (real screens, sample-labelled data). All photos colour-graded warm to sit on `#F8F7F2`. Format: AVIF/WebP with JPG fallback via `next/image`; kebab-case descriptive filenames; alt text carries information, not vibes._

## A. Photography (7 hero-grade assets — the commissioned shoot list)

| # | Asset / file | Page(s) | Purpose | Style notes | Alt text | Sizes | Meaning |
|---|---|---|---|---|---|---|---|
| 1 | `nairobi-skyline.jpg` *(have)* | Homepage navy band, /about | Place anchor | Keep; warm re-grade to match palette | `Nairobi city skyline at dusk` | 1920/1280/768 | Decorative-supportive |
| 2 | `kenyan-professional-reviewing-investments-phone.jpg` | Homepage hero (Phase-2 option), /first-salary, OG | The core customer, dignified | Natural light, office/matatu-window/home desk; mid-30s or mid-20s; phone showing our UI if staged | `A young Kenyan professional reviewing an investment comparison on their phone` | 1600/1024/640 | Meaningful — hero |
| 3 | `chama-meeting-planning-investments.jpg` | /chama, homepage segment door | Group money is normal money | 4–6 people, notebooks + one phone, home/hall setting, candid warmth | `Members of a chama reviewing an investment plan together` | 1600/1024/640 | Meaningful |
| 4 | `student-learning-money-basics-phone.jpg` | /start, learning showcase | Start early, no shame | Campus/hostel context, casual | `A Kenyan student taking a money-basics lesson on a phone` | 1280/768 | Meaningful |
| 5 | `land-title-deed-verification-kenya.jpg` | /land, land sections, land OG | The deposit-protection moment | Hands + title document + phone checklist; neutral desk; no faces needed | `Checking a Kenyan land title document against a due-diligence checklist` | 1600/1024/640 | Meaningful — highest-converting image we'll own |
| 6 | `jua-kali-tradesperson-mobile-money.jpg` | /start, conversion sections | Irregular income belongs here | Workshop/market context, dignity-first framing, no poverty-gaze | `A jua kali tradesperson checking mobile-money savings on a phone` | 1280/768 | Meaningful |
| 7 | `diaspora-video-call-family-kenya.jpg` | /diaspora | Investing home, verified | Split-context video call, warm | `A Kenyan abroad on a video call reviewing a land checklist with family in Kenya` | 1280/768 | Meaningful |

*(M-Pesa trust messaging is expressed in copy + a generic mobile-money visual context — never reproduce M-Pesa branding/UI.)*

## B. Product-UI compositions (screenshots, real screens, `Sample` badge burned in)

| # | Asset | Page(s) | Contents |
|---|---|---|---|
| 8 | `simulator-mmf-vs-tbill-comparison.png` | Homepage hero + §6, /mmf, /treasury-bills | 3-product net-after-tax comparison @ KES 50,000, freshness dots + sources visible |
| 9 | `journal-decision-entry.png` | Homepage §8, /chama | Entry with range amount + reasoning + review reminder |
| 10 | `land-county-map-explorer.png` | Homepage §10, /land | Real choropleth + county sheet |
| 11 | `professional-review-scoped-sharing.png` | Homepage §9, /professionals, /diaspora | Scoped-consent UI + gold Verified seal |
| 12 | `learning-track-cards.png` | Homepage §7, /learn overviews | Track grid w/ XP + lesson counts |
| 13 | `mobile-home-amount-first.png` (device frame) | Homepage, app-store, /start | New amount-first mobile Home, light + dark variants |

Alt pattern: describe the data shown (`Comparison of two money market funds and a 91-day Treasury bill showing net returns on KES 50,000`). All meaningful; lazy-loaded below fold; hero variant preloaded.

## C. Illustration / diagram kit (flat, ink+green, 2px route-line language)

| # | Asset | Use |
|---|---|---|
| 14 | `route-loop-diagram.svg` — Learn→Practice→Simulate→Journal→Review with waypoint dots | Homepage §3, landers, docs |
| 15 | `kenya-county-silhouette.svg` (from existing GeoJSON) | Land surfaces, OG accents |
| 16 | Spot glyph set: checklist, shield-check, range-slider, document-seal, freshness-dot legend | Section markers, empty states |

Decorative (`alt=""`, `aria-hidden`) unless conveying sequence — the route diagram gets descriptive alt.

## D. OG / share cards (1200×630, template-generated per group)

Template: paper-white ground, charcoal headline (Manrope 800), green route-line motif, logo lockup, optional right-slot image (UI shot or photo). One default + per-group variants:

| File | Scope | Headline |
|---|---|---|
| `og-default.png` | Site root/fallback | Before you invest, understand the route. |
| `og-mmf.png` | /mmf, MMF category | Compare Kenyan MMFs — net, honest, sourced. |
| `og-land.png` | /land, land pages | Before you pay a land deposit, check the route. |
| `og-learn.png` | learning pages | Structured learning for Kenyan money decisions. |
| `og-tools.png` | calculators | Simulate before you invest. |
| `og-professionals.png` | pro/advertise pages | Meet clients who already want guidance. |
| `og-diaspora.png` | /diaspora | Verify before you send money home. |

SEO value: high (CTR on shares/WhatsApp forwards — primary Kenyan distribution channel). Generated via a single design template (Figma or `@vercel/og` later); static exports first.

## E. Production notes

Priority order: **8–13 (UI shots — free, today) → D (OG set) → 5, 2, 3 (photo shoot core) → rest.** Photography budget: one half-day Nairobi shoot covers assets 2–6 (single photographer, 2 locations, model releases mandatory, consent stored). Interim policy until the shoot: UI compositions + skyline only — never stock stand-ins. Every asset PR must include: file, sizes, alt, page placement, `meaningful|decorative` flag.
