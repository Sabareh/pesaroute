# Photography and 3D teaching scene

## User direction

Replace generated images with relevant free internet photography and add substantive, Stripe-inspired 3D graphics and animation. Licensed sources, not AI-generated covers, are now the photographic default. This corrects and extends the incumbent Expressive Financial Learning design, not its identity or the product's financial capabilities. `PRODUCT.md` remains product truth.

## Current status

The photography replacement and both latest code fixes are implemented. The independent verdict is **ship**, with all three listed fixes resolved: stable transfer origins, camera operation while paused, and documentation accuracy. This verdict covers that fix list only, not the whole surface or whole-product Stripe parity. The named reviewer role was unavailable, so a fresh independent agent used the degraded-role review contract. The earlier editorial rollout's ship verdict concerns its own five fixes only.

This documentation-only persistence correction updates `DESIGN.md` and the existing `.impeccable/design.json` narrative direction/status. The sidecar's 2026-08-29 token metadata, preview components, and unrelated rules are preserved as historical data, not regenerated or endorsed as current runtime values; `DESIGN.md` remains authoritative.

## Implemented

- Home uses Amani Nation's photograph of Nairobi. The generated hero is no longer served.
- Four shared topic covers use licensed photographs of study, document review, practical planning, and Kenyan landscape context. Together with the hero, these are five real stock photographs. Web and native use local derivatives in `apps/web/public/editorial/photos/*-photo.webp` and `apps/mobile/assets/editorial/photos/*.jpg`. People are stock models, not testimonials or PesaRoute customers; no Kenyan nationality is asserted for them. Geographic claims are confined to source-supported Nairobi and Kenyan landscape locations.
- The source/license manifest is [editorial-photography-2026-09-06.json](editorial-photography-2026-09-06.json). Original source URLs and licensing references are also in `apps/web/public/images/free/ATTRIBUTION.md`. Pexels and Unsplash photo pages and licenses were checked on 2026-09-06.
- `scripts/prepare-editorial-assets.cjs` makes deliberate crops and optimized web/native derivatives, embeds provenance, and no longer generates assets from the retired AI-image manifest. The old AI hero, paper-sculpture covers, and unused generated return-flow image were removed from shipped directories.
- `MoneySculpture` is an unframed Three.js scene directly after the homepage hero. The hero has a `See money in 3D` anchor. Twenty modelled tiles represent an illustrative KES 50,000, at KES 2,500 per tile.
- The scene has physically shaded geometry, lighting, cast shadows, a draggable viewpoint, keyboard-accessible rotation/reset buttons, staged tile movement, replay/pause, direct step selection, and adjustable buffer/expense inputs. It is not a bitmap pretending to be 3D.
- Financial state comes from `allocationExample`: a buffer, a longer-term allocation, and an expense paid. A shortfall stays unpaid rather than silently reducing the longer-term allocation. No return, fee, tax, account, or real portfolio is implied.
- The latest transfer-origin correction uses `allocationTiles` to keep tile identities and ownership stable. During the expense step, only buffer tiles transfer to expense paid; every goal tile retains its destination and layer. The pause correction freezes allocation movement while allowing drag, rotate, and reset of the camera; camera inspection does not resume the allocation.
- Geometry loads near the viewport, rendering stops when idle/offscreen/hidden, device pixel ratio is capped at 1.5, and data-saving mode requires explicit loading. Reduced motion disables playback by default. A readable static representation and all financial controls remain usable without WebGL.

Implementation sources inspected for this record: `apps/web/app/components/MoneySculpture.tsx`, `MoneySculptureScene.ts`, `MoneySculpture.module.css`, and `HomeLanding.tsx`; `apps/web/app/lib/moneyScene.ts`, `editorial.ts`, and `siteAssets.ts`; and `apps/mobile/src/components/TopicArt.tsx`.

## Evidence

These are implementation-run checks, not checks rerun by this documentation-only pass. Source files, the six-test editorial suite, and saved browser results were inspected to reconcile the record.

- `npm run build`: passed, 139 generated web pages. Home initial JavaScript is reported as 145 kB; Three.js is in a deferred import, not that initial bundle. This is not a mobile performance benchmark.
- Web lint and TypeScript checks: passed.
- Mobile TypeScript, Expo dependency check, and 28 simulator/product/practice/calculator tests: passed. There is no mobile lint command.
- Six editorial tests in `scripts/editorial.test.ts`, including allocation conservation, shortfall boundaries, and the added transfer-origin regression: passed. The regression checks every KES 2,500 buffer/expense combination from zero to KES 50,000, ensuring expense tiles originate in the buffer and all goal tiles stay stationary.
- `scripts/verify-money-3d.cjs`: nonblank canvas checks, rendered-pixel changes for rotation and moving tiles, frozen allocation frames on pause, rotate/reset while paused without resuming allocation, reduced-motion stillness, small-screen overflow, and WebGL-unavailable fallback passed at 1440, 390, and 320px widths.
- `scripts/verify-photography.cjs`: web photo loading and overflow checks plus Expo light-phone/dark-tablet browser previews passed.
- Captures and machine-readable results: `.impeccable/review/photography-3d-2026-09-06/` (generated locally, not kept in Git). Long section captures extend capture height at the original width so sticky navigation does not cover the evidence; functional viewport checks use 1440x1000, 390x844, and 320x740.
- The Impeccable detector reported no findings on the new web scene, CSS, and asset registries. Photo derivative provenance scan: zero missing entries.

## Boundaries

The new Three.js scene is currently on the web homepage, including phone browsers. Native receives the new photographs and retains its existing `MoneyLessonVisual` compact animated lesson diagrams; native 3D has not been implemented. Expo screenshots are browser previews, not Android/iOS device evidence. No physical Android or iOS testing was performed, and no educational video was produced. Physical-device performance, a 3D scene for every lesson, and produced educational video remain future work. This focused correction does not establish whole-product Stripe parity. No third-party tracking, runtime AI, financial account connection, or money movement was added.

## Reference

The current [Stripe homepage](https://stripe.com/) and [Terminal page](https://stripe.com/terminal) were revisited for authored media, inspectable objects, and choreography. No Stripe artwork, customer identities, statistics, or payment UI was copied.
