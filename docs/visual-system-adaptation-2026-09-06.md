# Visual system adaptation

## Scope and brief

The user approved dimensional illustrations and animated product examples, supported by real photography, across the website. The later supplied enterprise-analytics brief is interpreted as a design-system reference, not a change of PesaRoute's product domain. There are no Ask, Insights, MCP authorisation, or AI-query features in this repository to redesign; none have been invented. Routes, authentication, APIs, calculations, catalog data, privacy, and no-execution boundaries remain intact.

The initial code-first adaptation extended Expressive Financial Learning, informed by the saved whole-site critique at `.impeccable/critique/2026-09-06T16-48-54Z__apps-web-app.md`. The subsequent user brief makes Stripe the primary visual authority, particularly Elements' interactive product presentation. See [the live interaction study](stripe-interaction-study-2026-09-06.md) and the refreshed root `DESIGN.md`. This is not a Stripe clone or a claim of whole-product parity. No Stripe assets, screenshots, proprietary fonts, or copy have been copied.

## Direction contract

- **Thesis:** Explain the financial relationship on the page, not through a repeated stock-photo substitute.
- **Own world:** PesaRoute's neutral canvas and indigo actions, multicolour sculpted teaching objects, live readable explanations, genuine Kenyan landscape context, and visible evidence boundaries. The follow-up replaces the system font fallback with bundled Inter Variable; zero letter spacing remains.
- **Story:** Learn the relationship, test assumptions, compare the evidence, then record unresolved questions. These are educational tools, not investment execution.
- **First viewport:** Shared navigation and page-title rails; a subject-specific cover in learning discovery; task controls before secondary context in decision tools. Lesson pages pair actual teaching content with an inspectable scene. Mobile keeps instructional media and complete values rather than shrinking a desktop UI.
- **Form:** Existing discovery, teaching, and decision-work families; open sections, stable illustration dimensions, limited card framing, shared 1280px outer rail with 20/32/48px gutters. This is refinement of the user-confirmed world, not a new concept lottery. No generated comp was requested; the project preference remains code-first.

## Implementation

- `learningVisuals.ts` defines eight teaching subjects and their labelled, illustrative stages: pooling, access, costs, buffer, evidence, credit, allocation, and agreements.
- `LearningVisualScene.ts` models original Three.js geometry. It is used both for lightweight WebP editorial covers and lazy-loaded live lesson scenes. Eight covers total approximately 124 KB before Next image optimisation. Their provenance records code origins, not AI prompts or stock-photo identities.
- `TopicArt` now resolves descriptive subjects to those models. Land retains the licensed Kenyan landscape. Unknown subjects use evidence documents, not a stock photograph of someone studying. This remains a subject-family mapping, not bespoke content for every lesson.
- `LearningFigure` provides three explicit stages, play/pause, camera rotation/reset, near-viewport loading, reduced-motion/data-saving opt-in, static posters, and readable captions when WebGL is unavailable. Model blocks are conceptual units, not currency, returns, or personal account balances. The cost example explicitly states 12 gross units, 3 cost units, and 9 remaining units, not a fee rate.
- Learn overview, tracks, courses, lesson player, resources, Home learning previews, Markets categories, Pricing, and shared deep-link page headers use the illustration family. The existing homepage allocation scene remains; it was not replaced by a screenshot.
- `EvidenceWalkthrough` uses a clearly fictional teaching document with selectable source, figure-date, and withdrawal fields. It is used in Methodology, populated Markets Verify, and Land with an explicit non-land-document limitation. It does not mark real user checks complete.
- Shared page container/title styles align principal web page families. `PageBanner` becomes an open header with subject media instead of a dark rounded rectangle with generic line art. `PremiumCard` loses its default shadow.
- Simulator context is expandable, full values wrap, and the calculator's duplicate plan summary is disclosed on demand. The result and validation logic are preserved.
- Full comparison restores the existing session plan vocabulary for purpose, timeline, and access. Absent or invalid requirements remain `Not set`; downside is not guessed. No financial inputs are sent to a new service.
- Land brings real landscape context earlier and uses a flat reference checklist rather than repeated floating surfaces.

## Verification record

The initial implementation checks and visual review are recorded in `.impeccable/review/visual-system-2026-09-06/` (generated locally, not kept in Git). That browser harness covered 1440, 1280, 1024, 768, and 390px widths across 26 principal routes/states, with focused interaction checks at 1440, 390, and 320px. Those 130 checks predate the Inter/microstyle follow-up and are not evidence for its final appearance.

### Elements-informed shared-style follow-up

- Bundled `@fontsource-variable/inter/wght.css` supplies Inter from local application assets; the Latin upright variable file is 48,256 bytes. Marketing surfaces use the same font variable. Main hero/page/lesson headings gain stronger weight while body text and supporting headings remain differentiated.
- Shared action controls use explicit-property transitions, a 2px fine-pointer hover lift, subtle layered hover elevation, disabled-state exclusions, and reduced-motion handling. Primary and secondary shared buttons retain visible global keyboard focus and use 6px corners.
- Primary navigation uses a left-origin animated underline with a persistent active state. Real dialogs and mobile navigation use the overlay shadow token. Only the focused dialog backdrop receives 20px blur, with a reduced-transparency fallback; dense task surfaces remain opaque.
- The three finish-review corrections are implemented: Find fields stack below 640px, Land requests an appropriately sized responsive photograph, and lesson headings no longer have the redundant eyebrow. An observed income-gap scenario now maps to the buffer graphic, covered by a regression assertion.
- Fresh CUA browser measurements covered 11 page families at each of the five requested widths: 55 checks, all with the expected viewport, loaded Inter, no horizontal page overflow, and no broken visible images. These are DOM checks, not 55 full visual screenshot approvals.
- Representative inline screenshots were inspected for Markets phone layout, the Land desktop photograph, a lesson, and the sign-in dialog. Early captures immediately following viewport changes were clipped; no complete new saved screenshot matrix was produced. No credentials were entered or submitted. Dialog Escape restores the login trigger; mobile-menu Tab wraps and Escape restores its trigger.
- The independent reviewer found the three corrections structurally addressed but withheld full visual approval without fresh captures available to that reviewer. The learning eyebrow is resolved in code; selected-value fit and delivered photograph quality remain partial in the independent verdict. Do not describe this as a whole-product ship verdict.
- Lint, TypeScript/build checks and the eight focused editorial/illustration logic tests passed during this pass. The production-only npm audit reported no vulnerabilities; the complete audit reported one high-severity transitive development dependency finding in Browserslist, left outside this design change.

Commands:

```powershell
npm --prefix apps/web run lint
npm --prefix apps/web run typecheck
npm --prefix apps/web run build
.\apps\mobile\node_modules\.bin\tsx.cmd --test scripts/editorial.test.ts
$env:NODE_PATH='C:/Users/USER/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules'
node scripts/render-learning-art.cjs
node scripts/verify-visual-system.cjs
node scripts/visual-review-sheets.cjs
```

No native app code, backend code, payments, live integrations, or produced video is part of this change. Browser viewport tests are not physical-device, screen-reader, complete contrast, or authenticated-role conformance testing. Shared primitives affect additional routes beyond the visual sample; no claim is made that every private or catalog-dependent state was manually inspected.
