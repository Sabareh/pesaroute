# Kenyan Brand + SEO Implementation Roadmap

_2026-07-05 · Roadmap only — implementation starts on approval. Companion docs: kenya-ui-seo-audit, pesaroute-kenyan-design-direction, homepage-redesign-plan, advertising-landing-pages-plan, seo-architecture-plan, mobile-kenyan-redesign-plan, conversion-psychology-plan, visual-asset-plan._

## Phase 1 — Design tokens + brand assets (the pivot commit)
- **Goal:** blue → Kenya Green "MaliPrime Kenya" palette on both platforms; assets re-recoloured; docs updated in the same commit (no doc drift this time).
- **Files:** `apps/web/app/globals.css`, `tailwind.config.ts`, `app/page.tsx` + `app/advertise/page.tsx` literal constants, `BrandLockup.tsx`, logo/icon PNG set (hue-rotate pipeline), `apps/mobile/src/theme/tokens.ts`, `App.tsx` NAV_ACCENT, `docs/design-system.md`.
- **Risks:** AA contrast regressions (mitigate: values pre-checked in direction doc; verify computed-style probe both themes); stale blue remnants (grep `2457FF|4F7CFF|5B8CFF|1D46CC|3A63DB` → 0); third palette change fatigue — this one is final barring brand-level decisions.
- **Accept:** both platforms render light+dark correctly (emulator + preview walkthrough); no blue greps; web tsc/lint/build + mobile tsc/tests green.

## Phase 2 — Homepage rebuild
- **Goal:** ship the 14-section story (homepage-redesign-plan) with real metadata.
- **Files:** `app/page.tsx` → server wrapper + client islands (new `app/(marketing)` components: TrustStrip, AmountPicker, RouteLoop, SegmentDoors, FaqBlock…), `app/layout.tsx` (metadataBase, title template), new `/pricing` page (or CTA retarget), footer links.
- **Risks:** client→server refactor breaking auth-aware nav (isolate auth bits into islands); scope creep (sections are specced — build to spec).
- **Accept:** 5-second test with 3 naive users; one H1; no 404 CTAs; Lighthouse SEO ≥95 / mobile perf ≥85; metadata + OG render in validators; forbidden-vocab grep clean.

## Phase 3 — Technical SEO floor + trust pages + first landers
- **Goal:** sitemap/robots/canonicals/OG/schema live; trust pages (G-group) shipped; `/start`, `/mmf`, `/land` landers live (priority 1–3).
- **Files:** `app/sitemap.ts`, `app/robots.ts`, OG asset set, `app/(marketing)/{start,mmf,land}/`, `app/{methodology,sources,data-freshness,privacy,disclaimers,about,contact}/`, breadcrumbs component, JSON-LD helpers.
- **Risks:** thin-content on rushed trust pages (write real methodology from the simulation code); dynamic sitemap perf (static-generate).
- **Accept:** Search Console verified + sitemap accepted; rich-results tests pass (Organization, FAQ); landers fire conversion events; every public route has unique title+description.

## Phase 4 — Mobile redesign
- **Goal:** bottom tabs restored (Home·Learn·Simulate·Journal·Profile), amount-first Home, microcopy warmth, checkout reassurance (mobile-kenyan-redesign-plan §§2–7).
- **Files:** `App.tsx` (tab bar + nav wiring), `HomeScreen.tsx` (re-hierarchy), copy passes across screens, `PricingScreen/CheckoutScreen` framing, empty-state strings.
- **Risks:** nav-state regressions (per-tab root reset rules; test drawer+tabs interplay); Home refactor touching data hooks (UI-only discipline).
- **Accept:** typecheck + logic tests; light+dark emulator walkthrough (8 key screens) attached to PR; no user-visible "placeholder" strings; XP demoted below actions.

## Phase 5 — Marketplace + SEO content engine
- **Goal:** remaining landers (4–10); category/comparison/tool/provider page templates powered by the catalog; learning overview pages (pending content-gating decision); marketplace polish (freshness dots on all cards).
- **Files:** `app/(marketing)` landers, `app/investments/[category]`, `app/compare/[pair]`, `app/tools/*`, `app/providers/[slug]`, template components, catalog API additions if needed (read-only).
- **Risks:** thin/duplicate pages (publish-guards per SEO plan); rate-data staleness on public pages (freshness labels mandatory + `Last updated`).
- **Accept:** each template validated on 2 instances before batch-generation; internal-link graph connected (no orphans); schema tests pass.

## Phase 6 — Imagery + OG assets
- **Goal:** UI-composition set (assets 8–13) + OG card set live; photo shoot commissioned and integrated (assets 2–7).
- **Files:** `public/images/*`, `public/og/*`, image swaps in marketing pages.
- **Risks:** shoot logistics/budget (interim policy: UI shots only — never stock); oversized assets (AVIF/WebP + `next/image` enforced).
- **Accept:** no marketing page ships a stock/AI placeholder; CLS unaffected; alts audited.

## Phase 7 — Conversion tracking + analytics
- **Goal:** event pipeline for the canonical funnel (`amount_selected → simulation_run → journal_saved → premium_paid` + professional branch), privacy-respecting analytics (no PII, aligns with the brand promise), Search Console + rank tracking on ~30 seed queries.
- **Files:** lightweight analytics util (web+mobile), event calls at CTA sites (named in landing-pages plan), dashboard doc.
- **Risks:** over-collection contradicting the privacy brand (data-minimal spec, document what's collected on /privacy); event-name drift (single constants module).
- **Accept:** funnel visible end-to-end in the dashboard; events fire on all ten landers + app loop; /privacy updated truthfully.

## Phase 8 — A/B testing
- **Goal:** structured experiments on the biggest levers: hero CTA copy, trust-strip position, pricing anchor line, segment-door order, /mmf headline.
- **Files:** minimal flag/variant util (no heavy SDK), experiment log doc.
- **Risks:** underpowered tests (min sample rules; one experiment at a time per surface); SEO cloaking risk (variants content-equivalent, no metadata testing).
- **Accept:** experiment log with hypothesis → result → decision; winning variants merged and flags removed (no permanent flag debt).

## Sequence & dependencies
1 → 2 → 3 form the launch spine (each independently shippable; 2 depends on 1; 3 on 2's layout kit). 4 parallel after 1. 5 after 3. 6 progressive from Phase 2 (UI shots) with photos landing whenever ready. 7 with the first landers (3). 8 last.

## Standing checks (every phase)
`npm --prefix apps/web run typecheck && lint && build` · `npm --prefix apps/mobile run typecheck && test:logic` · backend pytest untouched-green · forbidden-vocab grep · blue-hex grep (post-Phase-1) · Lighthouse on changed marketing pages · light+dark visual spot-check · docs updated in-commit.
