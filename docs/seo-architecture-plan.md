# SEO Architecture Plan

_2026-07-05 · Plan only. Current state: no sitemap/robots/OG/canonicals/schema; one generic root title; 18/46 routes with partial metadata; homepage & /advertise are client components with no metadata. Domain assumed `https://pesaroute.co.ke` (confirm before implementation)._

## 0. Technical SEO floor (do first — everything else builds on it)

| Item | Implementation |
|---|---|
| `metadataBase` | Set in root layout → all relative OG/canonical URLs resolve |
| Title template | Root: `%s | PesaRoute` + strong default; every route provides its own title |
| `app/sitemap.ts` | Generated: static routes + dynamic (marketplace products, passports, learning tracks/lessons, land opportunities, future SEO pages). Excludes portals (professional/provider) and app-auth surfaces |
| `app/robots.ts` | Allow all public; disallow `/professional`, `/provider`, `/payments`, API; point to sitemap |
| Canonicals | Self-canonical on every public page via metadata; query-param pages (`?county=`) canonicalize to base |
| OG/Twitter | Default site card + per-group cards (see visual-asset plan); `summary_large_image` |
| Schema | `Organization` + `WebSite` (root); per-type below. JSON-LD via script tags in server components |
| Client-page fix | `/` and `/advertise` (and future landers) get server wrappers exporting metadata, with client islands for interactivity |
| Hygiene | Fix dead `/pricing` nav link (build page or retarget); readable URLs (already good); breadcrumbs component on deep content (with `BreadcrumbList` schema); `lang="en"` + `lang="sw"` spans; compressed hero images; lazy loading below fold |

## A. Product category pages — `/investments/*`

`money-market-funds-kenya · treasury-bills-kenya · treasury-bonds-kenya · saccos-kenya · chamas-kenya · nse-stocks-kenya · us-stocks-from-kenya · reits-kenya · fixed-deposits-kenya · land-investment-kenya · pension-products-kenya`

- **Purpose:** own the head terms ("money market funds Kenya"). Educational + live-data hybrid — the page competitors can't fake because ours is backed by the real catalog.
- **Template:** H1 (`Money Market Funds in Kenya`) → plain-language explainer (what/how/who-for/risks) → **live product table from the marketplace API** (rates, fees, minimums, freshness + source per row) → net-after-tax mini-calculator (client island) → honest comparisons links → track CTA → FAQ (schema) → sources + `Last updated` + reviewed-by line → disclaimer.
- **Data:** marketplace categories endpoint + product list; content blocks in code/MDX (versioned, review-dated).
- **Metadata:** dynamic from category (title ≤60, desc ≤160, OG card per group). **Schema:** `FAQPage` + `BreadcrumbList`; `ItemList` for the product table. **Internal links:** related comparisons, tools, track, 3 provider pages. **CTA:** `Simulate your amount`. **Disclaimer:** standard educational block.

## B. Provider pages — `/providers/*`

`etica-capital · stanbic-unit-trusts · standard-investment-bank-mansa-x · cic-asset-management · britam · old-mutual · ncba · kcb · …` (generated from the provider entities already in the catalog)

- **Purpose:** capture brand-name searches ("Etica MMF rate"); highest-intent organic traffic that exists.
- **Template:** H1 (`{Provider} — products, rates & fact-check`) → who they are (neutral, sourced) → their products from the catalog (live rows + freshness) → simulate CTA per product → how to verify (regulator/registry links) → FAQ → sources/updated → disclaimer. **Strictly neutral: facts + sources, zero endorsement language** — this neutrality is also the legal shield.
- **Data:** provider + products from API. **Schema:** `BreadcrumbList`; FAQ where real. **Metadata:** dynamic per provider. **Guard:** only publish providers with ≥1 sourced product (no thin pages).

## C. Comparison pages — `/compare/*`

`mmf-vs-treasury-bills · mmf-vs-fixed-deposit · sacco-vs-mmf · land-vs-reit · treasury-bills-vs-treasury-bonds · nse-stocks-vs-global-etfs`

- **Purpose:** decision-stage queries; our "no winner, same facts" stance is the differentiator — say it on-page.
- **Template:** H1 (`MMF vs Treasury Bills in Kenya — an honest comparison`) → verdict-free summary table (liquidity, minimums, tax, risk, effort) → side-by-side live simulation at 3 canonical amounts (10k/100k/1M) → "when each fits" scenarios → `We don't pick a winner` integrity block → FAQ → sources/updated → CTA `Run this with your amount`.
- **Schema:** FAQ + Breadcrumb. **Internal links:** both category pages + relevant tools + tracks.

## D. Learning pages — `/learn/*` (public editorial versions)

`money-foundations · money-market-funds · treasury-bills · sacco-smart-member · land-due-diligence · scam-defense · global-investing · first-salary-money-plan`

- **Purpose:** unlock the 62-lesson asset for crawlers. Public **track overview pages** (what you'll learn, lesson list, first lesson open) with the interactive player behind the app — teaser-plus-substance, not hollow gates.
- **Template:** H1 → who this track is for (segment hooks) → syllabus with lesson descriptions → first lesson readable inline → outcomes → XP/streak explainer (`learning is gamified; returns never are`) → CTA `Start free`. **Schema:** `Course` + Breadcrumb. **Data:** learning API (tracks/lessons exist).

## E. Tools pages — `/tools/*`

`mmf-calculator · treasury-bill-calculator · sacco-simulator · land-deposit-checklist · scam-checker · investment-product-finder`

- **Purpose:** "calculator" queries are the biggest under-served volume (Kenya MMF Calculator ranks on a fraction of our capability). Standalone, no-login, instantly usable.
- **Template:** H1 (`Kenya MMF Calculator — net returns after fees & tax`) → the tool immediately (client island; works without account) → methodology accordion (formulas, tax assumptions, sources) → `Save this to your journal` (account hook) → related category/comparison links → FAQ → disclaimer + updated date.
- **Data:** existing simulation endpoints/logic. **Schema:** `WebApplication`/`SoftwareApplication` + FAQ. **Guard:** each tool page must expose its methodology — trust and E-E-A-T in one move.

## F. Professional pages — `/professionals/*`

`investment-advisers · tax-consultants · sacco-chama-specialists · land-lawyers · diaspora-advisers`

- **Template:** H1 (`Verified investment advisers in Kenya`) → what verified means (checks performed) → how scoped sharing protects the client → category-relevant scenarios → request-review CTA → `Are you a professional?` cross-link → FAQ. **Schema:** FAQ + Breadcrumb (no fake aggregate ratings — none exist). **Data:** professional categories from API; individual profiles NOT indexed until consented.

## G. Trust pages — the E-E-A-T backbone

| Page | Content |
|---|---|
| `/methodology` | How simulations compute (formulas, tax, fee handling), what "educational estimate" means |
| `/sources` | Every data source (CBK, provider fact sheets, filings), how often refreshed, what freshness labels mean |
| `/data-freshness` | Live freshness dashboard from the catalog (fresh/aging/stale counts + per-product stamps) — a page no competitor can copy |
| `/privacy` | Plain-language privacy: PIN/passwords never asked, ranges, scoped sharing, retention |
| `/disclaimers` | The standing educational/no-advice text, expanded |
| `/about` | Who builds PesaRoute, why, contact, company identity |
| `/contact` | Real channels |

All: static, fast, in sitemap, linked from the footer of every page. `AboutPage`/`ContactPage` schema where apt. **These pages are ranking infrastructure for YMYL — not legal filler.**

## Content operations rules

Every SEO page carries: `Last updated` (real), `Sources` (linked), review owner; quarterly review cycle for rate-sensitive pages; no page ships below ~400 words of genuinely useful content (thin-page guard); no doorway duplicates (each category/comparison has one canonical home); FAQ answers written from real user questions only.

## Image SEO

Real, context-relevant images per visual-asset plan; descriptive kebab-case filenames (`mmf-net-returns-comparison-kenya.png`); alt text that describes information, not vibes; `next/image` with responsive `sizes`; per-group OG images (1200×630); no decorative-AI hero assets as SEO images.

## Measurement

Search Console from day one (sitemap submit, coverage watch); rank tracking on ~30 seed queries (per lander topics above); organic conversions wired to the same events as paid (`docs/conversion-psychology-plan.md` CTAs).

## Build order

1. Technical floor (§0) — one PR, immediate effect on existing 46 routes.
2. Trust pages (G) — small, static, high E-E-A-T leverage.
3. Tools (E) — reuse existing simulators; fastest traffic win.
4. Categories (A) → Comparisons (C) → Providers (B) — template-driven, catalog-backed.
5. Learning overviews (D) — needs a public-content decision (see approval questions).
