# Expressive Visual Rollout: 2026-09-06

## Status

**Historical note, later on 2026-09-06:** The user's correction supersedes the generated-art delivery/build descriptions below: five licensed photographs replace the retired generated assets, and the preparation script now embeds source/licence provenance. Genuine homepage Three.js is web-only, including phone browsers; native retains photographs and `MoneyLessonVisual` diagrams, with no native 3D, physical Android/iOS testing, or produced video. Expressive Financial Learning remains the incumbent identity. See [the current photography/3D record](photography-3d-implementation-2026-09-06.md): final review of its two code fixes is pending, and the earlier ship verdict below does not apply to them.

First rollout of the user-approved Stripe-inspired Expressive Financial Learning direction is implemented. The existing brand, photographic hero, evidence interaction, workflows, and education-only boundaries remain. This record covers the visual additions, not whole-product approval.

## Implemented Surfaces

- Web Home: original topic-art learning previews and a working return-after-costs explanation in `apps/web/app/components/HomeLanding.tsx`.
- Web learning: covers on the overview, track list/detail, course detail, and lesson visuals in `apps/web/app/learn/page.tsx`, `tracks/page.tsx`, `tracks/[slug]/page.tsx`, `courses/[slug]/page.tsx`, and `lessons/[id]/page.tsx`. Lesson subjects select relevant explanations; covers reuse four topics, not bespoke art per lesson.
- Web discovery/tools: category-row artwork in `apps/web/app/marketplace/MarketsWorkspace.tsx`; input-linked savings, chama, and inflation bars in `apps/web/app/simulate/CalculatorHub.tsx`; conceptual aside art alongside the existing landscape in `apps/web/app/land/page.tsx`.
- Native: bundled covers in `apps/mobile/src/components/TopicArt.tsx`, compact interactive diagrams in `MoneyLessonVisual.tsx`, and integration in `apps/mobile/src/screens/HomeScreen.tsx` and `LearnScreen.tsx`.
- Native palette: `apps/mobile/src/theme/tokens.ts` uses light primary/pressed `#533AFD`/`#4434D4` with white `onPrimary`, and dark `#A69BFF`/`#B8AFFF` with `onPrimary: #171B36`. Green-primary observations in the earlier study describe the pre-rollout state.

## Educational Behaviour

Web `apps/web/app/components/ConceptDemo.tsx`, `Editorial.module.css`, and `apps/web/app/lib/editorial.ts` implement three deterministic teaching examples: return after costs, need date versus a 91-day maturity, and an expense drawing down an emergency buffer. These fixed examples are separate from provider rates and saved scenarios. The return example states its KES 10,000 starting amount, illustrative 10% gross annual return, and exclusion of tax.

Web controls provide sliders, real staged playback, pause/resume, replay, step selection, and show-complete. Costs enter at the cost stage; assumptions remain visible. Numerical text accompanies the graphics. Reduced motion removes transitions; offscreen/hidden-document playback pauses. Native diagrams respond to labelled 48dp steppers, include a bar legend, and respect reduced motion. Calculator bars use the same calculated values as the result; invalid inputs hide results and disable keeping a scenario.

## Art And Provenance

- Four original AI-generated paper-sculpture artworks: `foundations`, `mmf`, `time`, and `land`. They depict educational concepts, not actual documents, property listings, provider brands, or official verification.
- Web delivery: `apps/web/public/editorial/*.webp`; native delivery: bundled `apps/mobile/assets/editorial/*.jpg`. Web `TopicArt.tsx` and the native equivalent supply accessible descriptions and stable media sizing.
- `scripts/prepare-editorial-assets.cjs` builds derivatives from the generated source files recorded in `docs/editorial-assets-2026-09-06.json`, which retains the exact generation prompts. It resizes to at most 1200px wide for web and 720px for native, with quality 82.
- Prompt provenance is embedded in native JPEGs and retained in web JSON sidecars. The parent reported the eight-raster provenance scan passed. Rebuilding requires the manifest's local generated source files.

## Verification Record

The following checks were performed and reported by the parent implementation run, not rerun during this documentation-only pass. Source components, scripts, manifest, and available result files were inspected for this record.

| Check | Reported Result / Scope |
| --- | --- |
| Web quality gates | Lint, TypeScript, and production build passed; 139 statically generated pages. |
| Native checks | TypeScript passed; Expo dependencies up to date; 28 native logic tests passed. No native lint claim. |
| Editorial logic | Three new tests in `scripts/editorial.test.ts` passed: bounded amounts, maturity boundary, and topic/explanation routing. |
| `scripts/verify-editorial-ui.cjs` | Nine web routes at 1440x1000 and 390x844; sliders, playback, reduced motion, invalid input, visible image loading, and horizontal overflow checks passed. |
| Expo browser preview | Light 390x844 and dark 768x1024; Home art and Learn interaction checked, with updated legend and 48dp steppers. This is browser evidence, not native-device evidence. |
| `scripts/verify-editorial-concepts.cjs` | Access/buffer boundaries, dark lesson rendering, and reduced motion passed. |
| `scripts/verify-editorial-review.cjs` | Cost staging, pause/resume, persistent assumptions, and additional Home, Markets, and mobile endpoint captures passed. |

Screenshots are in `.impeccable/review/expressive-2026-09-06/` (generated locally, not kept in Git). The current `results.json` records the Expo-only rerun; it is not the complete web verification history. The parent used web port 3000, API 8000, and Expo 8081.

The independent finish reviewer reported **ship** for the five scored fixes, all resolved: cost staging, pause/resume, native legend, 48dp targets, and range-focus/label clearance. That verdict does not constitute whole-product or native-device approval.

## Remaining Targets And Limits

- Full per-lesson custom artwork and produced educational video remain future targets under `DESIGN.md`. No filmed videos or fake playable-video controls were produced; Play runs code-based explanations.
- `adb devices` was empty in the parent run. No physical Android or iOS testing was performed; native-device validation remains outstanding.
- No new external SDKs or integrations were added. Generated art is a production asset, not a runtime AI service. These additions do not enable financial-account linking, investment execution, money movement, or personalised advice.
