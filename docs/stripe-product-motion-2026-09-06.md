# Product Motion, Beyond Diagonal Bands

## Reference Study

This is an incremental web implementation, following the earlier colour-ribbon pass. Stripe remains the primary visual reference; PesaRoute remains an educational product with no investment execution.

- [Elements](https://stripe.com/payments/elements): interacted with the Germany and Brazil country selectors. The demonstration changes its payment methods, language, fields, and currency inside a stable product composition. Adapt the linked selection and local product-state change, not payment functionality.
- [Billing](https://stripe.com/billing): inspected the pricing-to-usage-to-invoice composition and feature sections. The rendered product artifacts contain labels, amounts, controls, and different workflow states. The hydrated mobile feature labels differ from their initial accessibility roles, and some Chrome interactions timed out. Do not claim an exact timing analysis or a complete animation capture.
- [Radar](https://stripe.com/radar): inspected lifecycle, business-model tabs, and integration sections; selected the AI-company tab, but its screenshot timed out. This is structural reference evidence, not verified visual choreography.

No Stripe source code, images, customer claims, or product interfaces were copied. The adaptation uses the existing React, CSS, SVG geometry, and Three.js stack. No runtime dependencies or third-party integrations were added.

## Motion Thesis

The worked financial example is the focal sequence. A choice changes the artifact, the artifact explains the calculation, and the explanation stays attached to the selected evidence. Workspace motion communicates place and change rather than advertising activity.

| Layer | Implementation | Placement |
| --- | --- | --- |
| Linked product demonstration | Three example selectors change the same working surface; local values persist per example. A 480ms clipped entrance distinguishes the new artifact. | Home, ConceptShowcase |
| Staged chart explanation | Gross/cost/net or buffer/expense/remaining bars reveal in sequence. One initial 2.8-second sequence; replay, pause, skip, and direct stage selection. The access example uses a need-date marker and an access-gap band. | Home, ConceptDemo |
| Input-to-result continuity | Chart proportions ease to the new input; numeric facts update immediately, without invented intermediate amounts. Simulator result text has a short opacity change; its two-part diagram uses transforms. | Home and Simulate calculators |
| Source-to-explanation trace | Selecting a document field draws a measured connector to its explanation. The field highlight sweeps in and the explanation changes within a reserved reading area. On phones the connection becomes a compact vertical join. | Methodology, Land, populated Markets Verify |
| Shared selection marker | A single line travels to the selected control; ResizeObserver keeps it aligned. Existing tab roles, keyboard handlers, URL hashes, and mounted forms remain. | Simulate, Markets, learning illustrations and lessons, Home explanation stages |
| Local panel change | Short 240ms panel arrival without remounting forms; learning captions change with their existing 3D stage. | Simulate, Markets, Learn and lesson player |

The source document is explicitly fictional. Selecting a field never completes verification of a real product. Calculated facts use conceptNumbers or the existing calculator model, not an animation-derived number. All visible input values continue to govern the results. Future explanation stages may temporarily mask chart bars, but complete numerical facts remain available to assistive technology and are never replaced with a hidden assumption.

## Motion Budget and Accessibility

- New spatial transitions have a prefers-reduced-motion alternative. Concept autoplay also respects reduced motion and saveData. A preference change stops playback and shows the complete explanation.
- Concept playback is finite and stops when offscreen or the document is hidden. Re-entry does not restart it. Manual interaction takes precedence over the initial autoplay.
- Financial figures change immediately. Do not roll monetary digits through fictional intermediate balances.
- The evidence connector is decorative SVG geometry; real field labels, explanation, and next question remain semantic text. Missing evidence stays missing.
- Native mobile code was not changed in this pass. Responsive website testing is not native-device certification.
- No autoplaying videos, audio, global scroll reveals, pointer-following decoration, new shaders, or continuous data streams were introduced.

## Verification

Lint, TypeScript, and the existing eight visual/domain-logic tests passed during implementation. The final production build, including the transform-only access-band adjustment, compiled successfully and generated 139 static routes.

Browser checks covered the three Home examples, phone and desktop evidence selection, simulator input persistence across tab changes, invalid zero-month input (no result and disabled keep action), Markets selection visibility, Learn's existing nonblank 3D and stage captions, and Land evidence reading. Browser zoom was accounted for using actual innerWidth, including 390px and 1440px CSS viewports. Full-page captures can show sticky-header stitching artifacts and are not an exported screenshot matrix.

The static detector found a width transition on the access-gap band. It was replaced with a translate/scale transform. This does not establish physical-device performance, assistive-technology certification, or exact Stripe parity.
