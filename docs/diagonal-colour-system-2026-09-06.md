# Diagonal Colour and Motion Extension

Date: 2026-09-06. Implemented-state documentation, including the final verification handoff. This extends Expressive Financial Learning; it is not a redesign plan or a whole-website Stripe-parity verdict. [DESIGN.md](../DESIGN.md) is the applied visual authority and [PRODUCT.md](../PRODUCT.md) governs product truth.

## Scope and History

Web now has original CSS colour ribbons, a backdrop behind the existing MoneySculpture, and background-only diagonal sections. Native now has compact DiagonalSection joins on Home, Learn, Marketplace, and Simulators. Existing learning, comparison, calculation, privacy, and no-execution boundaries remain. Native Land was not changed by this extension, even though it may contain unrelated work in the shared worktree. No backend change, package addition, copied Stripe product asset, generated-image change, or produced PesaRoute video belongs to this extension.

Earlier records remain intact and describe their own earlier 2026-09-06 passes:

- [Stripe interaction study](stripe-interaction-study-2026-09-06.md): "no angled section was added in this shared-style pass" applied before this extension. Angled sections are now implemented at the placements below.
- [Visual system adaptation](visual-system-adaptation-2026-09-06.md): its native-unchanged scope and earlier 130/55-check evidence are historical, not current diagonal verification.
- [Photography/3D record](photography-3d-implementation-2026-09-06.md): the original scene and its earlier direct-pixel checks predate the new background stage. Those checks are not a new pixel result for this extension.
- The earlier native-unchanged statement is superseded only for the four native placements below. Native 3D and a new native Inter rollout remain unimplemented here.

## Colour Recipe

The four component artwork colours are turquoise `#32D8CB`, coral `#FF836B`, amber `#FFC168`, and violet `#8063F3`, joined by cyan bridges. They do not encode financial status, yield, risk, suitability, safety, or product ranking. Indigo actions and labelled semantic warning/error/completion colours keep their existing roles.

| Recipe | Implemented stops |
| --- | --- |
| Web spectrum, 115-degree linear gradient | `#33D8CB` 0%, `#5ACBE5` 20%, `#8063F3` 42%, `#EC75B6` 59%, `#FF836B` 78%, `#FFC168` 100% |
| Web cool | `#4CCACA` 0%, `#83E9DC` 26%, `#49B5E5` 48%, `#8063F3` 70%, `#F0A2CE` 100% |
| Web warm | `#73D7D0` 0%, `#9EE1DB` 20%, `#FFC168` 43%, `#FF836B` 68%, `#DE70B0` 85%, `#8063F3` 100% |
| Native LinearGradient | Turquoise 0%, cyan `#55CAF0` 24%, violet 46%, coral 70%, amber 100%; coordinates `(0%,75%)` to `(100%,25%)` |

The web spectrum's `#33D8CB` is a local source variation, not an exact match to native/separator `#32D8CB`. The web light layer combines translucent warm-white and cyan; native overlays a second white gradient with 0.24/0.12/0.02 opacity. These are CSS/SVG recipes, not imported images.

## Web Placement

| Surface | Implemented placement |
| --- | --- |
| Home `/` | Full-width spectrum transition after the photo hero, then MoneySculpture; warm stage behind its existing model; solid decision-start panel next. Second full-width warm transition immediately before the final CTA. |
| Home narratives | Dark diagonal backgrounds around the simulator and privacy sections; content stays upright. |
| Learn `/learn` | Spectrum title-area accent; cool diagonal background around the costs LearningFigure example. |
| Markets `/marketplace`, `/marketplace/categories/[slug]` | Cool title-area accent shared through MarketsWorkspace, including category routes. |
| Simulate `/simulate` | Warm title-area accent in SimulatorWorkspace. |
| Land `/land` | Warm title-area accent; cool diagonal background around generic evidence practice, retaining its non-land-document limitation. |
| Pricing `/pricing` | Warm title-area accent; cool diagonal background around the statement that paid learning is not on sale. |
| Methodology `/methodology` | Cool accent before EvidenceWalkthrough. |

Home retains its photographic hero. Its heading is 40px at base, 56px from 640px, 64px from 1024px, and 72px from 1536px, with weight 800, line-height 1.06, and zero letter spacing. These are fixed breakpoint sizes, not viewport-width typography.

The amount picker moved out of the photo hero into the solid `#decision-start` panel. All six choices remain: KES 1k-5k, 5k-20k, 20k-100k, 100k-500k, 500k+, and Prefer not to say. Selection updates the route heading, explanatory stops, polite feedback, and finder link; private mode uses `/marketplace/finder?range=private` and does not require an exact balance. It does not personalize investment advice.

## Geometry and Motion Budgets

| Component | Implemented geometry and motion |
| --- | --- |
| ColorRibbon transition | 184px high, 110px below 640px; full containing width, clipped isolated plane, background-only `skewY(-6deg)`. Colour layer: 16s alternating loop; light: 13s alternating loop; both use `cubic-bezier(.45,0,.55,1)`. Only the two Home transitions use these loops. |
| ColorRibbon accent | 48px high, 28px below 640px; top margin 16px/12px; background-only `skewY(-1.5deg)`. One 900ms light pass with `cubic-bezier(.16,1,.3,1)`, no colour loop. |
| ColorRibbon stage | Absolute backdrop at z-index -1 in the isolated MoneySculpture scene; plane uses -6 degrees, inset 48%/5% vertically (52%/10% on phones). Same single 900ms light pass. Existing canvas, readable figures, and controls stay above it. Scene height remains 440px, 290px at widths up to 760px. |
| Diagonal section | Static pseudo-element background uses -6 degrees; outer section and content are not transformed. Block margin/padding 88px/56px, reduced to 44px/28px below 640px. Small turquoise/violet edge marks use the same angle. Dark plane `#0A2540`; cool plane `#EAF7F6`, changing to `#11383B` in web dark mode. |
| Native join | 28px quiet, 40px compact, 48px overview, expressed as RN layout units. Finite 620ms entry and 280ms selection transitions with cubic ease-out. Target travel spans -14 to +14 units; entry starts 16 units before its target. No native loop. |

Web ribbons begin paused. Animation runs only when the ribbon intersects the viewport, the document is foreground, reduced motion is off, the sampled `navigator.connection.saveData` is off, and local Pause is off. The transition's 44x44px Pause/Play icon button has an accessible name, title, focus outline, and 6px corners; it is shown only when motion is allowed. The artwork is aria-hidden and ignores pointer input; only the control accepts it. No accent/stage pause button is needed for their finite pass.

Reduced-motion CSS removes ribbon animations and forced-colours CSS hides ribbons. `data-motion` describes animation eligibility/play state, not measured movement or an unfinished finite pass. saveData is sampled at initialization and preference reevaluation, with no connection-change subscription. Web transition bands and MoneySculpture retain local light surfaces; dark separators do not establish universal dark-theme parity.

The extension adds no raster/video downloads, new rendering engine, or package. CSS layers animate transforms; native reuses RN Animated and react-native-svg. Existing Three.js loading/fallback controls remain intact. These are implementation budgets, not measured frame-rate, battery, memory, network, or page-performance guarantees. Earlier raster targets (250KB phone hero/poster, 450KB desktop hero, 150KB course cover) remain historical targets, not newly measured results.

## Native Placement and Behaviour

| Screen | Join and selection source |
| --- | --- |
| HomeScreen | Compact 40px greeting join; position follows the labelled goal selection. |
| LearnScreen | Overview 48px header join; position follows the active learning panel. |
| MarketplaceScreen | Compact 40px home/Compare introduction; position follows the selected purpose. This does not mean every marketplace detail view gained a stripe. |
| SimulatorsScreen | Quiet 28px introduction; fixed default position, entry only. |

DiagonalSection offsets the default 18-unit screen gutter to reach the edges, then restores the gutter for upright children on the existing themed surface. Clipped SVG polygons form the join on the themed page colour. Each instance has unique gradient IDs. Decorative layers have no pointer interaction or accessibility descendants; normal content remains outside them.

Animated.timing uses `useNativeDriver: true` and `isInteraction: false`. AppState and AccessibilityInfo Reduce Motion listeners stop motion and settle at the target while backgrounded or reduced motion is enabled. Artwork is already settled while preference resolution is pending; a failed preference read chooses reduced motion. Resume alone does not replay an entry. There is no native viewport observer, continuous loop, 3D port, new font rollout, or native Land change.

## Reference Provenance

The local source is a user-recorded Stripe reference video, duration 3:13.51 (193.51 seconds), dimensions 1902x904. The handoff reports a further live Elements inspection. This is reference study, not reverse engineering of Stripe timing, assets, CSS, or internals.

Sampled study frames were saved at the following local paths. They are not kept in Git and are deliberately not embedded as product output:

- `artifacts/stripe-video-study-2026-09-06/contact-sheet.jpg`
- `artifacts/stripe-video-study-2026-09-06/elements-motion.jpg`
- `artifacts/stripe-video-study-2026-09-06/pricing-motion.jpg`

All three are Stripe reference frames, not PesaRoute screenshots. No source video is served as a PesaRoute feature. This pass neither copied Stripe assets into the build nor changed generated imagery.

## Final Verification Record

The following results were supplied by the implementation/parent handoff on 2026-09-06. This documentation-only pass inspected source and existing records; it did not rerun builds, tests, browser checks, or visual review.

- Final optimized web build after the picker fix: 26.7s compilation, 139 static pages, exit 0. Web lint/typecheck and eight editorial/3D logic tests passed.
- Native gradient owner's final typecheck passed; parent reran mobile typecheck, all 28 logic tests, and Expo dependency validation successfully after the gradient fix. There is no mobile lint script or mobile lint result.
- Initial and final DOM rounds each passed 18/18 checks: six routes at widths 390, 768, and 1440, true requested sizes, no horizontal overflow, no broken visible images, one ribbon per checked route. The exact six route names were not supplied in this handoff, so this count must not be expanded into an invented route or state inventory; it is not a screenshot matrix or a count of Home's ribbons.
- Fresh final inline Home screenshots: phone hero bottom 670.55px, then the 110px ribbon and MoneySculpture top 780.55px within the 844px viewport; desktop at 1440x1000 showed hero end 665px and MoneySculpture top 849px. Both expose a hint of the next product section.
- Final phone MoneySculpture was nonblank and ready. Clicking the expense step displayed available buffer KES 10,000, longer-term goal KES 30,000, and expense paid KES 10,000. This is illustrative allocation state, not a return or account balance.
- Pause changed ribbon `data-motion` to `paused`. Private amount selection updated the heading and Find my route link to `?range=private`.
- A desktop dark-section inline screenshot showed substantive product content with upright copy; computed background transform `matrix(1,-0.105104,0,1,0,0)` matches -6-degree skew (rounded matrix coefficient).
- Final Expo-web inline screenshots at 390px covered Home, Learn, Compare, and Simulators without overflow. Selecting Emergency fund changed ribbon translate-X from -10 toward -13.932 during motion. A native dark-theme browser preview was also inspected. These are browser previews, not Android/iOS device captures.
- Independent scoped code verdict: **SHIP**, with no actionable defects. This is not an independent visual approval, full website review, or Stripe-parity verdict.

Available CUA screenshots were inline only and could not be exported; no new screenshot files or complete captured matrix exist for this extension. The read-only CUA wrapper did not expose canvas `getContext`, so direct canvas-pixel verification was unavailable and is not claimed. Visual nonblank confirmation and DOM readiness are separate evidence. No physical Android/iOS, OS font scaling, OS Reduce Motion, full contrast/screen-reader, or performance audit is claimed. No further code change was planned at the final handoff.

## Source Map

- Web recipe: `apps/web/app/components/ColorRibbon.tsx`, `ColorRibbon.module.css`, and `apps/web/app/globals.css`.
- Home composition: `apps/web/app/components/HomeLanding.tsx`, `MoneySculpture.tsx`, and `MoneySculpture.module.css`; existing deterministic state in `apps/web/app/lib/moneyScene.ts`.
- Web placements: `apps/web/app/learn/page.tsx`, `marketplace/MarketsWorkspace.tsx`, `marketplace/categories/[slug]/page.tsx`, `simulate/SimulatorWorkspace.tsx`, `land/page.tsx`, `pricing/page.tsx`, and `methodology/page.tsx`.
- Native recipe: `apps/mobile/src/components/DiagonalSection.tsx`; consumers in `apps/mobile/src/screens/HomeScreen.tsx`, `LearnScreen.tsx`, `MarketplaceScreen.tsx`, and `SimulatorsScreen.tsx`.

This handoff owns only `DESIGN.md`, `.impeccable/design.json`, and this record. Existing studies and application source were read, not rewritten.
