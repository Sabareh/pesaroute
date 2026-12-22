---
name: PesaRoute
description: Kenya-first investment education and decision support, with shared fluid WebGL colour and geographic particle graphics.
colors:
  primary: "rgb(83 58 253)"
  primaryStrong: "rgb(68 52 212)"
  primaryText: "rgb(83 58 253)"
  primarySoft: "rgb(233 231 255)"
  page: "rgb(246 249 252)"
  surface: "rgb(255 255 255)"
  surfaceSubtle: "rgb(238 243 247)"
  ink: "rgb(10 37 64)"
  ink2: "rgb(66 84 102)"
  ink3: "rgb(105 115 134)"
  border: "#e3e8ee"
  borderStrong: "#a8c3de"
  emerald: "rgb(8 122 77)"
  warning: "rgb(161 98 7)"
  danger: "rgb(193 18 31)"
  info: "rgb(2 132 199)"
  surfaceInk: "rgb(28 30 84)"
  ribbonTurquoise: "#32D8CB"
  ribbonCoral: "#FF836B"
  ribbonAmber: "#FFC168"
  ribbonViolet: "#8063F3"
typography:
  display:
    fontFamily: '"Inter Variable", Inter, "Segoe UI", sans-serif'
    fontSize: "40px"
    fontWeight: 800
    lineHeight: 1.06
    letterSpacing: "0"
  headline:
    fontFamily: '"Inter Variable", Inter, "Segoe UI", sans-serif'
    fontSize: "28px"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "0"
  title:
    fontFamily: '"Inter Variable", Inter, "Segoe UI", sans-serif'
    fontSize: "20px"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "0"
  body:
    fontFamily: '"Inter Variable", Inter, "Segoe UI", sans-serif'
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0"
  control:
    fontFamily: '"Inter Variable", Inter, "Segoe UI", sans-serif'
    fontSize: "14px"
    fontWeight: 600
    lineHeight: "20px"
    letterSpacing: "0"
  label:
    fontFamily: '"Inter Variable", Inter, "Segoe UI", sans-serif'
    fontSize: "13px"
    fontWeight: 600
    letterSpacing: "0"
rounded:
  control: "6px"
  card: "8px"
  panel: "8px"
  pill: "9999px"
spacing:
  control-gap: "8px"
  field-inline: "12px"
  action-inline: "20px"
  content-gap: "24px"
  gutter-phone: "20px"
  gutter-tablet: "32px"
  gutter-desktop: "48px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    typography: "{typography.control}"
    rounded: "{rounded.control}"
    padding: "0 20px"
  button-primary-hover:
    backgroundColor: "{colors.primaryStrong}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.control}"
    padding: "0 20px"
  button-secondary-hover:
    backgroundColor: "{colors.surfaceSubtle}"
  card-standard:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "20px"
  field-standard:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "8px 12px"
  filter-chip:
    textColor: "{colors.ink2}"
    rounded: "{rounded.pill}"
    padding: "7px 14px"
  filter-chip-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.pill}"
  app-navigation:
    textColor: "{colors.ink2}"
    padding: "0 12px"
  dialog:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "24px 48px 24px 24px"
---

# Design System: PesaRoute

## Overview

**Creative North Star: "Expressive Financial Learning"**

Stripe.com remains the primary system-level design reference, specifically [Stripe Elements](https://stripe.com/payments/elements). PesaRoute remains Expressive Financial Learning, grounded in Kenyan investment education and decision support. This record documents the implemented extension, not a new whole-website redesign plan or a claim of Stripe parity.

The working product must lead. A learner changes an assumption, inspects a calculation, compares evidence, or advances an explanation inside a stable composition. Original code-rendered illustrations support those actual tasks; they do not lead every tool or substitute for a working result. Photography supplies genuine context. Warmth, substantial multi-hue media, and technical clarity belong together without making the operational interface noisy.

**Current extension, 2026-09-06:** original CSS multi-hue ribbons now separate Home's photo hero from the existing MoneySculpture and precede its final CTA; a finite gradient stage sits behind the model. Background-only diagonal light/dark sections keep content upright. Compact accents appear on Learn, Markets (including categories), Simulate, Land, Pricing, and Methodology. Home's six-choice amount picker, including private mode, now sits in the solid decision-start panel; the hero uses fixed 40/56/64/72px sizes. Native now has DiagonalSection on Home, Learn, Marketplace, and Simulators using existing Animated and react-native-svg, with no new package. Native Land is not changed by this extension; native sculpture/3D and a new native Inter rollout are not claimed.

The [diagonal colour implementation record](docs/diagonal-colour-system-2026-09-06.md) holds the exact placement, motion, budget, provenance, and evidence limits. The user-recorded Stripe video and sampled study frames are reference material, not PesaRoute build captures. Live Elements was reportedly inspected again. No Stripe assets were copied into the product and no generated images were changed.

**Latest supplied verification:** the final optimized web build after the picker fix passed (26.7s compilation, 139 static pages, exit 0), alongside lint/typecheck and eight editorial/3D logic tests. Native typecheck, 28 logic tests, and Expo dependency checks passed after the gradient fix and were reconfirmed by the parent run. Both the initial and final 18 DOM checks (six routes at 390/768/1440px) passed: true viewport sizes, no horizontal overflow or broken visible images, and one ribbon on each checked route. Fresh representative inline desktop/phone screenshots showed nonblank, ready 3D, ribbons, and upright copy across diagonal boundaries; interactions confirmed Pause, private-range heading/finder-link changes, and the expense values KES 10,000/30,000/10,000. Final Expo-web screenshots at 390px covered Home, Learn, Compare, and Simulators without overflow; a selected goal changed the ribbon transform, and an earlier native dark-theme browser preview was inspected. The independent scoped code verdict was SHIP with no actionable defects, not a visual or whole-site parity verdict. No direct canvas-pixel read, exported full screenshot matrix, physical OS font/reduce-motion verification, or new build/test run by this documentation pass is claimed.

This file is the applied design authority. Frontmatter records selected current primitives; the schema-v2 sidecar extends them with motion, depth, metadata, and framework-free previews. PRODUCT.md governs product truth. DESIGN-stripe.md and older studies are historical references, not competing authority. Their photo-only, green-primary, system-font, pill-button, homepage-only 3D, "no angled section was added," and blanket "native unchanged" statements must not override this current scope.

**Key Characteristics:**

- Elements-informed composition around real PesaRoute tasks and inspectable state.
- Neutral working surfaces and indigo actions, with turquoise, coral, amber, and violet ribbons separate from financial status.
- Bundled web Inter Variable, zero letter spacing, and fixed responsive type sizes.
- Upright content on shared rails; background-only diagonals and compact native section joins.
- Visibility-gated web loops, finite accent/native motion, readable static states, and explicit evidence limits.

**The Product State Rule.** A demonstration must expose a supported PesaRoute action and its meaningful consequence; artwork alone does not establish Elements-level composition.

### Historical baseline: earlier on 2026-09-06

The earlier Inter/sculpture documenter handoff included eight sculpture covers, live web lesson Three.js, the existing homepage allocation scene, fictional evidence walkthroughs, shared Inter Variable, stronger main titles, and updated action/navigation/overlay styles. Independent review requested the Markets Find, Land image-sizing, and redundant lesson-eyebrow corrections, present in that baseline. Its final minimal correction mapped the income-gap scenario to the buffer subject, with a regression assertion in the passing eight-test suite.

Verification supplied for that earlier baseline: the production build passed with 139 routes and lint passed. Inter Latin was 48,256 bytes, and browser document.fonts.check returned true. Fifty-five fresh CUA DOM checks covered 11 routes at 1440, 1280, 1024, 768, and 390px: /, /learn, /simulate, /marketplace, /land, /methodology, /pricing, /learn/lessons/2?step=1, /learn/courses/money-foundations-core, /learn/tracks, and /advertise. Every actual viewport matched the requested size, Inter loaded, and no horizontal overflow or broken visible images were found in those checks. Settled inline screenshots confirmed Markets at 390px with the full selected Purpose and Amount visible; Land at 1440px with currentSrc width 1200 and rendered width 1182; lesson 2, step 1 without the redundant eyebrow; and the Login dialog at 390px. Escape restored Login focus, while mobile-menu Tab wrapped last-to-first and Escape restored the trigger. Post-fix lesson HMR also confirmed the correct buffer figure.

Historical limits: the 130-case route/viewport matrix preceded the Inter/microstyle pass; the 55 DOM checks were not a complete new 130-screenshot matrix. The optimized build after the income-gap correction passed (7.7s compilation, lint/typecheck included, 139 static routes, exit 0). "Native is unchanged" described that earlier correction only. None of those earlier checks establishes the later diagonal extension's appearance, and their direct-pixel evidence must not be reused as a current pixel-check claim.

### Historical reference and acceptance target: earlier on 2026-09-06

The [live interaction study](docs/stripe-interaction-study-2026-09-06.md) records the earlier visible interactions, not Stripe internals. Its "no angled section was added in this shared-style pass" statement remains a dated historical fact, superseded for current implementation by the diagonal record above:

| Observed Stripe interaction | PesaRoute system translation and limit |
| --- | --- |
| Elements: Germany, then Brazil | Payment choices, country fields, labels, and currency changed inside one composition. A PesaRoute scenario should connect inputs, explanation, assumptions, and result with the same coherence. |
| Elements live demo: drag Payment into canvas, Appearance > Inter, expand Card | A real component and configuration state were inspected. A phone preview shell was later visible, but this is not a Stripe mobile audit. No personal/payment data was entered or submitted. Do not add payment fields to PesaRoute. |
| Home: Products menu; expanded billing tile | Aligned navigation and a capability-specific composition were inspected. Escape dismissed the billing dialog and restored focus to its originating tile. Use contextual disclosure and focus return for actual calculations or evidence. |
| Sigma: Show query, close, select Finance | Supporting SQL/comments and a changed use-case heading/active state were inspected; no query ran. Translate the evidence relationship into learner-facing definitions, calculations, and sources, not SQL, enterprise analytics, Ask/Insights, MCP, or AI functionality. |

No complete Stripe mobile, accessibility, performance, frame-rate, or animation audit was performed. Some captures were clipped or failed during page loads. This study does not establish exact dimensions, timings, CSS, implementation technology, or reverse-engineered parity.

**Earlier aspirational acceptance target, retained as history, not a new implementation plan or statement of completion:**

1. A supported scenario switch updates visible inputs, explanation, assumptions, units, and result together using existing deterministic logic. Illustrative state stays labelled.
2. A source or calculation detail opens from the relevant result, preserves context, supports dismissal and focus return, and leaves unknown fields unknown.
3. Common rails align headings, controls, graphics, metadata, and tables. Section pacing alternates product scenes and quiet explanations without turning every section into a card or a repeated illustration template.
4. Main headings, body measure, precise control feedback, animated underlines, and selective multilayer overlays form one hierarchy. A palette swap or a sculpture inventory alone does not pass.
5. Phone layouts preserve the teaching relationship and adjacent comparison facts rather than miniaturizing a desktop mockup. Text, controls, and fixed-format media cannot overlap or shift on interaction.
6. Static, reduced-motion, loading, error, and unavailable-media states expose the same product truth. WebGL, animation, or autoplay must not block a financial-learning task.

## Colors

The current web palette combines cool neutral working surfaces, confident indigo actions, labelled semantic signals, and multi-hue art. Frontmatter records selected light-mode values from CSS, not every legacy alias or local illustration swatch. Sidecar tonal ramps are synthesized OKLCH preview aids, not additional runtime tokens or contrast-approved palettes.

### Primary

- **Action Indigo** (`primary`): clear next actions and selection; **Pressed Indigo** (`primaryStrong`) supports hover/press.
- **Readable Indigo** (`primaryText`) separates small text from button fill in dark mode. **Learning Tint** (`primarySoft`) supports selected context, not broad ambient decoration.

### Secondary

- **Information Blue** (`info`): source context and explanatory graphics. It is not an approval signal.
- Sculpture materials use teal, purple, coral, gold, paper, and ink; the eight subject backgrounds vary with the concept. These are local illustration choices in `LearningVisualScene.ts` and `learningVisuals.ts`, not interchangeable status colors or a new global purple theme.
- **Ribbon Turquoise, Coral, Amber, and Violet** (`ribbonTurquoise`, `ribbonCoral`, `ribbonAmber`, `ribbonViolet`) are component artwork colours, joined by cyan and local pink bridges. The turquoise token records native/separator colour; the web spectrum locally starts at `#33D8CB`. Cool/warm stop recipes vary deliberately and are listed in the diagonal record. Ribbon amber is not caution amber; no ribbon colour represents return, risk, product ranking, safety, or account status.

### Tertiary

- **Completion Green** (`emerald`): explicitly completed learning or labelled positive state, never product endorsement.
- **Caution Amber** (`warning`) and **Risk Red** (`danger`): distinct caution, error, and destructive meanings. Keep explanatory text beside color.

### Neutral

- **Cool Canvas**, **White Surface**, and **Subtle Surface** (`page`, `surface`, `surfaceSubtle`) separate bands and working areas.
- **Decision Ink**, **Reading Ink**, and **Metadata Ink** (`ink`, `ink2`, `ink3`) establish hierarchy.
- **Hairline** and **Strong Boundary** (`border`, `borderStrong`) structure content. A hairline is not evidence that every input boundary meets required contrast.
- **Brand Dark** (`surfaceInk`) belongs to selective contrast/chrome, not a mandate to make every screen dark navy.

Class-based web dark mode is implemented in `html.dark`, with saved preference taking precedence over the OS preference. It changes surfaces, text, borders, semantic signals, and shadows. Web primary fills remain saturated with white labels; small indigo text uses the lighter `--c-primaryText`. Cool diagonal sections have an explicit dark override. Native DiagonalSection reads the existing theme's surface/page colours while its artwork colours stay fixed. Web transition bands and the model stage retain their local light surfaces; do not infer universal theme parity or mechanically invert photography.

**The Evidence Color Rule.** A supplied field, a green value, or a completed visual sequence is not proof of safety, authenticity, or a suitable investment.

## Typography

**Display and body font:** bundled Inter Variable through `@fontsource-variable/inter/wght.css` in `apps/web/app/layout.tsx`; `--font-sans` resolves to `"Inter Variable", Inter, "Segoe UI", sans-serif`. No runtime Google Fonts or Stripe font request. Fallback faces are availability fallbacks, not the display direction.

The base applies zero letter spacing, tabular numerals, normal kerning, `ss01`, and font smoothing. Smoothing does not guarantee identical pixels on different operating systems. Preserve plain second-person explanations and live numeric labels.

| Current web role | Small viewport | Breakpoint behavior |
| --- | --- | --- |
| Home hero | 40px, 800, line-height 1.06 | 56px at 640px; 64px at 1024px; 72px at 1536px |
| Shared page title | 28px, 800, line-height 1.2 | 40px, line-height 1.12 at 640px |
| Shared section title | 24px, 500, line-height 1.25 | 28px at 640px |
| Home editorial section | 38px, 400, line-height 1.08 | 48px at 640px; not a compact-tool role |
| Component title | 20px, 500, line-height 1.3 | LearningFigure uses 1.35; compact figure title is 18px |
| Body / shared action | 16px, 400 / 14px, 600 | Body utility line-height 1.55; action line-height 20px |
| Labels / metadata | 12-14px by context | No tracking; retain readable contrast |

Tailwind also exposes display (56px/800), title (40px/800), heading (28px/400), and subhead (20px/500) roles. These coexist with the source-specific CSS roles above; they do not prove a uniform whole-site type ramp. Frontmatter display/headline describe the base Home hero/shared page title. Keep the remaining hierarchy restrained rather than making every heading 800.

**Acceptance target:** reading measure around 60-75 characters, browser zoom and native text scaling without clipping, complete monetary values, and no title/control overlap at narrow widths.

**The Main Title Rule.** Give main page titles and true heroes stronger weight; do not spread hero scale or weight across sections, panels, and controls. Keep letter spacing at 0 and use explicit breakpoint sizes, never viewport-width fonts.

## Layout

The implemented `pr-page-container` is full-width, centered, with a **1280px maximum rail and 20/32/48px gutters** at base/640px/1024px. The global content frame adds side hairlines at 1280px. These are outer rails, not a 1280px inner text measure. Reused gaps and padding follow compact 8/12/20/24/32/48px steps; do not force every local layout into a single density.

Use unframed sections or full-width bands with constrained inner content. Discovery and teaching can give meaningful media substantial space; decision tools put current controls, context, and results first. Preserve learning hierarchy, deep links, global navigation destinations, comparison vocabulary, and full values. Expressiveness is not permission for a landing-page detour before every task.

For a true public hero, show the brand or literal product/category offer in the first viewport over relevant unframed subject imagery; leave a hint of the next section. Do not use a gradient hero or split text/card composition. Stable media dimensions and grid tracks must survive state changes. LearningFigure uses 4:3 media, changing to 3:2 for noncompact figures at 1000px; labels remain live outside the canvas.

**Current diagonal placement:** Home runs photo hero, full-width spectrum ribbon, existing MoneySculpture with warm background stage, then the solid decision-start panel containing the relocated six-choice amount picker. A second warm ribbon precedes the final CTA. Dark diagonal sections surround the Home simulator and privacy narratives; cool diagonal sections support Learn's costs example, Land's evidence practice, and Pricing's planned-access statement. Compact title-area accents occur on Learn, Markets/category pages, Simulate, Land, Pricing, and Methodology. These are selective placements, not an angled treatment for every section.

**Earlier corrections, 2026-09-06:** Markets Find is single-column below 640px. Land's image `sizes` follows the actual gutters and caps at 1182px, with 2:1 phone and 4:1 larger crops. The redundant visible lesson eyebrow was removed; a retained data field or legacy style is not permission to reintroduce it.

**Acceptance target:** preserve essential content at 320px and enlarged text; adjacent comparison facts, visible active tabs, and touch-friendly controls remain accessible. Native now implements compact joins on four screens, not desktop chrome or a native 3D rollout. Physical-device and enlarged-OS-text conformance remain unverified.

**The Shared Rail Rule.** Align headings, controls, results, graphics, and source metadata to the same local rails. Put the task before secondary context and preserve corresponding comparison facts on phones.

## Elevation & Depth

The flat baseline remains: `--shadow-card` and `--shadow-subtle` are `none`. A new layered overlay shadow combines an inset highlight and two ambient layers. It is applied to the shared learning dialog and mobile navigation panels. Their content surfaces remain opaque. Retained `--shadow-soft` is a legacy selective elevation token, not a license to float every section.

### Current shadow and motion vocabulary

- **Overlay, light:** `inset 0 1px 0 rgb(255 255 255 / 0.1), 0 50px 100px -20px rgb(50 50 93 / 0.25), 0 30px 60px -30px rgb(0 0 0 / 0.3)`.
- **Overlay, dark:** `inset 0 1px 0 rgb(255 255 255 / 0.1), 0 40px 80px -20px rgb(0 0 0 / 0.6), 0 20px 40px -20px rgb(0 0 0 / 0.5)`.
- **Action, light:** `0 4px 8px -2px rgb(50 50 93 / 0.18), 0 2px 4px -1px rgb(10 37 64 / 0.12)`; dark uses `0 4px 10px -2px rgb(0 0 0 / 0.4)`.
- **Control timing:** `--duration-control: 220ms`, with `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)`. Explicit transition properties keep changes local.
- **Composition timing:** `--duration-composition: 400ms` is defined in the shared CSS but has no consumer in the inspected app. It is not a claim that existing navigation, hero, or teaching sequences have been retimed; their local timings remain.

Blur is scoped to the dialog backdrop (20px over translucent ink), not navigation content or data surfaces. Reduced-transparency CSS removes that blur and uses a denser backdrop. Reduced-motion CSS suppresses action movement and underline animation; mobile navigation retains brief opacity feedback without translation.

Modelled depth belongs to the live Home and lesson teaching scenes and their code-rendered posters. Natural photographic detail stays visible; apply only the local scrim needed for text. Avoid unreadable tilted UI, decorative stacked panels, and screenshots implying unsupported capabilities.

**The Earned Depth Rule.** Keep reading and operational sections opaque and mostly flat. Use layered shadows for actual overlays and modelled depth for teaching, not decorative stacks of UI cards.

## Shapes

Shared PrimaryButton and SecondaryButton now have 6px corners. Tailwind control is 6px and card/panel tokens are 8px; all new cards and genuinely framed tools stay at or below 8px. PremiumCard currently uses the 6px `rounded-md` shape and no default shadow, while dialogs use 8px. Do not inaccurately normalize these into one existing radius.

Pill geometry remains for actual chips and selected values, not the shared primary action, navigation shell, announcement, or page section. Use existing Lucide icons for tool commands, stable icon-button dimensions, accessible names, and tooltips for unfamiliar symbols. No nested card shells, decorative orbs, or repeated rounded section containers.

**The Upright Content Rule.** Skew only background artwork: web section planes and large ribbons use -6 degrees, compact accents -1.5 degrees. Keep headings, controls, tables, model labels, and native children upright and outside the decorative transform.

## Components

### Fluid WebGL and particle geography (2026-09-07)

**Homepage refinement:** standalone decorative transition ribbons have been removed, including the band after the hero and the band before the final action. Do not restore them as section fillers. The globe, teaching scenes and their contextual graphics remain; the homepage moves directly between its substantive sections.

This is the current graphics contract and supersedes the CSS-only and native-no-3D descriptions in the earlier implementation history below. The [graphics record](docs/fluid-and-globe-2026-09-07.md) contains source paths, provenance, usage, and verification limits.

ColorRibbon now renders an original Perlin-noise fragment shader through a full-size canvas, with violet, pink, orange, cyan and gold mixing along warped coordinates. Spectrum, cool and warm variants share the same shader. Transition bands are 228px on desktop and 136px on phones, with the background-only diagonal retained. The photographic hero stays intact. Home transitions loop with Pause/Play; working-page accents and the sculpture backdrop have one finite 900ms pass. Offscreen, background-tab and reduced-motion states stop movement. CSS remains the graphics-unavailable fallback. Shader resolution follows its container, caps DPR at 2 and caps the drawing buffer at 1.8 million pixels.

ParticleGlobe is a true Three.js Points scene, not a textured sphere or a coverage map. It contains 10,774 geographic land points sampled from public-domain Natural Earth data. Oceans contain no dots. An original point shader uses ambient colour, directional lighting and a small specular highlight; the globe rotates around Y at 0.065 radians/second. It is unframed on a near-black section canvas, with labelled pause, rotation and Africa-reset controls. Home and global/ETF/diaspora learning tracks use the scene. Lazy loading, offscreen/background pauses, reduced-motion/data-saving opt-in and a data-derived WebP poster remain mandatory. Geography does not indicate product availability or endorsement.

Native Home, Learn and Marketplace now offer the shared fluid shader via Expo GL; Simulators retains its quiet finite join. Home and Learn also contain the geographic globe. Native uses the same GLSL colour/point shading and land coordinates, with a lightweight raw-GL 3D projection instead of adding Three.js to the native bundle. Motion starts only after Play, pauses offscreen/in the background, and stops when the OS motion preference changes. Graphics initialization failures and timeouts retain static artwork. Bundling was checked for Android, iOS and web; physical-device rendering and battery/frame-rate measurements are still required.

Use these authored surfaces where colour or geographic context has a clear role. Do not spread looping graphics into calculators, evidence tables, settings or private records. The supplied explicit fluid-gradient and globe brief earns these particular graphics, not a blanket permission for decorative glowing objects.

### Original diagonal extension (2026-09-06, historical)

**ColorRibbon** is a CSS-only decorative plane with colour, light, and edge layers. Transition bands are 184px high (110px below 640px); accents are 48px (28px on phones). The absolute stage stays behind the existing MoneySculpture inside its isolated scene, without replacing the canvas or its controls. Skewed section backgrounds use 88px block margins/56px padding, reduced to 44px/28px on phones, plus small turquoise/violet edge marks. The plane carries the transform, not the content.

Only transition ribbons loop: colour travels over 16s and light over 13s, alternating with `cubic-bezier(.45,0,.55,1)`. They run only while intersecting the viewport, the document is foreground, motion is allowed, the observed saveData preference is off, and local Pause is off. A 44px icon button exposes labelled Pause/Play when motion is allowed. Accents and stage have a single 900ms light pass with `cubic-bezier(.16,1,.3,1)`. CSS removes animation for reduced motion and hides ribbons in forced colours. `data-motion` reports eligibility/play state, not proof that a finite pass is still moving; saveData is sampled, not subscribed to connection changes.

**DiagonalSection** wraps native Home/Marketplace headers at 40px stripe height, Learn at 48px, and Simulators at 28px. Existing RN Animated translates an SVG LinearGradient stripe; a 620ms entry and 280ms labelled-selection change use cubic ease-out, `useNativeDriver: true`, and `isInteraction: false`. Position is clamped to a 28-unit travel span; entry starts 16 units before the target. AppState and Reduce Motion stop animation and settle the artwork, including while preference resolution is pending or fails. There is no native loop, new package, or viewport observer. The stripe ignores pointer input and is hidden from accessibility; children remain readable on themed solid surfaces. Native Land is not part of this change.

**The Motion Budget Rule.** Keep repeated ribbon motion confined to the two gated Home transitions. Accents/stage and native joins are finite; decoration never gates reading, input, private-range selection, or the existing 3D controls.

### Actions, fields, and selection

PrimaryButton uses an indigo fill, white 14px semibold label, 44px minimum height, 20px horizontal padding, and an 8px icon gap. SecondaryButton uses a white/themed surface, ink label, hairline boundary, and stronger boundary/subtle fill on hover. Both use `pr-action`: eligible fine-pointer hover lifts the action 2px with the action shadow; press returns it to rest. A child icon may shift right 2px. Disabled and `aria-disabled` states are excluded from this motion, and reduced motion suppresses it. This styling does not imply that every legacy action exposes a complete disabled API.

Shared Input/Select/Textarea have 6px corners, surface fill, 8px by 12px padding, 14px text, a labelled field wrapper, focus border/ring feedback, and disabled opacity. The compact default field and chip do not by themselves establish the 44px touch-target goal. FilterChip retains a pill-shaped selected indigo state; GoalChip is a display span, not an interactive control. Keep control semantics honest in implementation and previews.

### Cards, navigation, and dialogs

PremiumCard is a flat, bordered container with 20px padding, 24px at 640px. PageBanner is now an open, bottom-divided title area with optional subject media, not the old navy rounded banner. Repeated records and genuine tools may use containers; whole sections must not become floating cards.

Desktop navigation uses a 2px pseudo-element underline with left-origin scale animation on hover, keyboard focus, and `aria-current="page"` where supplied. AppFrame supplies the current-route attribute; do not claim every marketing header has identical active-state logic. Mobile navigation opens from the header as a layered opaque panel. Preserve destinations and focus behavior.

The shared learning Modal provides scroll locking, focus entry/trapping, Escape dismissal, backdrop dismissal, and return to previous focus. It uses the layered surface, blurred backdrop with reduced-transparency fallback, 8px corners, and a 44px close control. These are source-observed behaviors, not a new screen-reader conformance result.

### Teaching media and real product state

- **TopicArt:** eight code-rendered WebP sculpture covers are the default family across web teaching/discovery: pooling, access, costs, buffer, evidence, credit, allocation, and agreements. Unknown subjects map to evidence documents; the income-gap scenario explicitly maps to buffer, covered by its new regression assertion. Land retains the licensed Kenyan landscape. The old photo mappings still exist in `editorial.ts` but do not describe the current web default. This is a subject-family system, not bespoke artwork for every lesson.
- **LearningFigure:** live Three.js in web lessons uses the same modelled geometry as the covers, with three selectable stages, play/pause, rotation/reset, lazy near-viewport loading, reduced-motion/data-saving opt-in, posters, and readable captions when WebGL fails. The renderer caps DPR at 1.5; visibility handling stops playback offscreen/hidden. These are implemented safeguards, not measured performance guarantees. Costs show 12 gross units, 3 cost units, 9 remaining units, not quoted fees or returns.
- **Home allocation scene:** existing MoneySculpture remains genuine interactive Three.js on web, including phone browsers. Deterministic allocation and expense state is illustrative; it does not show a linked account, execute an investment, or recommend an allocation. Live web 3D is no longer homepage-only.
- **EvidenceWalkthrough:** selectable source, figure-date, and withdrawal fields reveal a specific explanation and next question in a clearly fictional document. It appears in Methodology, populated Markets Verify, and Land with a non-land-document limitation. It never marks real checks complete. This supports the Elements-led product-state direction but is not a complete connected comparison/evidence workflow.
- **Existing explanations:** ConceptDemo and input-linked calculator graphics remain; numerical assumptions and invalid-input protection must stay tied to existing deterministic logic. Native adds DiagonalSection while retaining earlier bundled photography, indigo theme work, and MoneyLessonVisual diagrams; no native sculpture/3D or new Inter rollout is claimed.

### Media delivery and remaining production

Use real photography where actual context matters; the Home Nairobi image and licensed Land context remain. Sculpture covers derive from original code, not stock photography or AI-image prompts. The [adaptation record](docs/visual-system-adaptation-2026-09-06.md) reports eight covers totaling approximately 124KB before Next image optimization; that is an asset inventory, not a new page-performance measurement. Its earlier font-stack statement is superseded by this Inter pass.

Record asset purpose, route, source/license or code origin, actual-versus-illustrative status, alt text, dimensions, responsive crop, and fallback. Photo provenance remains in `docs/editorial-photography-2026-09-06.json`; code-cover provenance follows the adaptation record and renderer. Stock people are not customers, and Kenyan landscape context is not a listing or ownership guarantee.

**Historical production targets, recorded earlier on 2026-09-06:** further connected demonstrations, worked examples, and captioned video were proposed, with media targets of 250KB for phone hero/poster, 450KB for desktop hero art, and 150KB per course cover. These remain unmeasured targets, not deliverables or performance results for this extension. The diagonal work adds no raster/video asset or package and changes no generated imagery. The local 3:13.51, 1902x904 user-recorded Stripe video is research evidence only; its study frames must never be embedded as PesaRoute output. No PesaRoute video was produced, and code playback is not video.

Maintain readable static explanations, intent-based heavy-media loading, meaningful alt text, and decorative empty alt where appropriate. Accessibility targets remain 4.5:1 normal-text contrast, 3:1 large-text/required non-text control contrast, visible focus, keyboard use, and at least 44px touch targets. No physical Android/iOS, full contrast, screen-reader, slow-network, all private-role, or all catalog-dependent state audit is established here. Do not add tracking, analytics SDKs, financial integrations, or AI-provider calls under this visual brief.

**Separate tooling limit, not a design rule or security guarantee:** the reported general npm audit found one high-severity transitive development-only Browserslist finding; `npm audit --omit=dev` reported zero vulnerabilities. This finding is not a visual acceptance criterion and was not resolved by this documentation refresh.

## Do's and Don'ts

### Product motion beyond colour bands

The [product-motion record](docs/stripe-product-motion-2026-09-06.md) extends the earlier diagonal pass with linked example selection, staged chart explanations, source-to-explanation tracing, shared selection markers, and short workspace transitions. These are implemented in Home, Simulate, Markets, Learn/lesson illustrations, Land, and Methodology through shared components. Native mobile was not changed in this pass.

Use product state as the moving material: preserve the surrounding composition, connect each selection to its specific artifact, and keep working controls stable. Financial amounts update from the actual input immediately; never animate invented intermediate balances. Evidence traces mean a reading relationship, not a completed provider check. Large choreography belongs in demonstrations; routine workspace feedback stays under 400ms. The Home explanation has one finite, visibility-aware 2.8-second autoplay with pause/skip/direct-stage controls, no replay on re-entry, and reduced-motion/data-saving alternatives.

Prefer MotionTrack for continuity between existing controls; keep native roles, keyboard handling, hash links, and mounted form state. Do not add a new dependency for selection movement, chart interpolation, masks, or line drawing. Preserve the original Three.js scenes rather than adding unrelated floating objects. This expands the motion vocabulary; it is not whole-site visual or performance parity with Stripe.

### Do

- Do treat Stripe Elements as the primary system-level acceptance reference for the whole website, not just its palette.
- Do lead decision tools with real supported inputs, results, assumptions, and source states; use sculpture art where it helps teach or discover.
- Do keep indigo action roles, labelled semantic states, neutral data surfaces, and multi-hue instructional media distinct.
- Do use bundled Inter Variable, zero letter spacing, stronger main titles, shared rails, and stable responsive dimensions.
- Do retain keyboard focus, disabled-state behavior, optional motion, readable static/error/loading states, and private offline boundaries.
- Do skew only background planes, keep all content upright, and retain solid working surfaces around controls and evidence.
- Do keep ribbon loops visibility/preference/pause gated and other new colour motion finite.
- Do label illustrative values, fictional documents, missing fields, provenance, and unproduced media honestly.
- Do verify each affected surface and state before claiming Elements-level composition or a ship verdict.

### Don't

- Don't equate a shared-style pass, an earlier route matrix, or inline visual confirmation with independent whole-site approval.
- Don't treat every page as a hero or put a sculpture beside every heading; do not nest card shells or exceed 8px card/panel corners.
- Don't replace the photographic hero with a gradient; the implemented ribbons and model backdrop are separate, bounded artwork. Avoid decorative orbs, glowing meshes, blur across working tables, negative tracking, and viewport-width fonts.
- Don't import Stripe payment interfaces, assets, proprietary fonts, copy, customer claims, SQL, analytics, MCP connectors, or AI workflows into PesaRoute.
- Don't invent returns, endorsements, completed checks, playable videos, account linking, money movement, or services that the product does not provide.
- Don't canonize leftover kickers, legacy hero cards, one-off hover effects, or stale CSS comments as the next surface's design language.
- Don't claim untested Stripe mobile/performance behavior, exact reverse engineering, native 3D, physical-device coverage, or produced video.
- Don't relabel Stripe study frames as build captures, treat inline samples as an exported matrix, or claim direct canvas-pixel verification for this extension.

**Scope test:** the extension adds readable colour and finite or gated motion around existing tasks while retaining private amounts and truthful financial boundaries. It does not establish whole-website Elements parity; prior roadmap language remains historical context only.
