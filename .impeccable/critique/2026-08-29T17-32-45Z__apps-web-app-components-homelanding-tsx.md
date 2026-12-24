---
target: homepage system (/ and /home)
total_score: 28
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 4
timestamp: 2026-08-29T17-32-45Z
slug: apps-web-app-components-homelanding-tsx
---
# Homepage Critique and Audit

## Why Two Homepages

`/` is the public acquisition homepage and owns canonical SEO metadata. `/home` is the operational comparison workspace registered as the app shell's Home section. The architecture is intentional, but the naming is ambiguous: both are called Home, both inherit the same title, and the app logo exits `/home` for `/`.

Recommendation: keep `/` as the only route named Home. Rename `/home` to `/workspace`, label it Workspace, give it unique metadata, and point the app-shell logo to `/workspace`.

## Design Health Score

| # | Heuristic | Score | Key issue |
|---|---|---:|---|
| 1 | Visibility of system status | 3 | Selected amount and navigation states are clear |
| 2 | Match with the real world | 4 | Strong Kenya-specific language, products, and boundaries |
| 3 | User control and freedom | 2 | Mobile public navigation disappears; Home destinations conflict |
| 4 | Consistency and standards | 2 | Two Homes and duplicated Compare intent |
| 5 | Error prevention | 4 | Boundaries and evidence-first framing are strong |
| 6 | Recognition rather than recall | 3 | Tasks are plain-language, route ownership is not |
| 7 | Flexibility and efficiency | 2 | Returning users lack a clearly named workspace destination |
| 8 | Aesthetic and minimalist design | 3 | Strong first viewport; full page is overlong |
| 9 | Error recovery | 2 | Limited explicit recovery or fallback behavior |
| 10 | Help and documentation | 3 | Good explanations, methodology, and boundary copy |
| **Total** | | **28/40** | **Good foundation, major IA and accessibility fixes needed** |

## Design Specificity Verdict

The public homepage is authored for PesaRoute rather than interchangeable fintech. The amount-range entry, MMF/T-bill evidence panel, Kenya-specific vocabulary, privacy boundaries, and decision-before-product structure provide real product character. `/home` is coherent but too close to generic comparison onboarding and does not justify the name Home.

The detector returned zero findings for both targets. Browser evidence nevertheless found route ambiguity, contrast failures, undersized touch targets, a missing landmark, and a product-boundary claim the pattern detector cannot understand. No reliable overlay was available because browser script injection was blocked; fresh screenshots, computed contrast, geometry, interaction tests, and console logs were used.

## What Works

- The public first viewport builds trust before asking for action.
- The evidence mockup shows the real product mechanism.
- `/home` is responsive, and its mobile drawer has strong focus and Escape behavior.

## Priority Issues

### P1: Competing Home destinations

Returning users cannot form a stable navigation model. Keep `/` as Home; migrate `/home` to `/workspace`; rename the app tab; give the route unique metadata; point the app logo to `/workspace`.

### P1: Public mobile navigation disappears

At 390px, the header exposes only the logo and Log in. Add an accessible mobile menu using the proven AppFrame drawer pattern.

### P1: Professional-review claims exceed the milestone

Claims that professionals are real and verified, a named CMA-licensed sample, and the review CTA imply live capabilities the current milestone does not provide. Preview-label or remove them.

### P1: WCAG and touch-target failures

Footer copy measures 3.65:1 to 4.24:1, the mobile active Home item about 3.00:1, and the shared focus outline about 2.54-2.60:1. The public page has 38 rendered mobile targets below 44px. Strengthen colors and enlarge targets.

### P2: Public page lacks a main landmark

AppFrame bypasses its main wrapper for `/`, while HomeLanding starts with a generic div. Add a semantic main region.

### P2: First-viewport choice density is high

Users see more than four simultaneous decision points. Reduce visible amount options or quiet the secondary comparison action.

### P3: Scroll reveal lacks an unsupported-browser fallback

Twenty-five regions begin hidden; make content visible by default and apply reveal hiding only after successful feature detection.

## Audit Health Score

| Dimension | Score | Key finding |
|---|---:|---|
| Accessibility | 2/4 | Contrast, landmark, focus, and target-size failures |
| Performance | 3/4 | Optimized imagery and stable geometry; large client homepage |
| Responsive design | 2/4 | No overflow, but missing mobile nav and small targets |
| Theming | 2/4 | App tokens are coherent; marketing duplicates hard-coded colors |
| Implementation integrity | 3/4 | Product-specific and detector-clean, weakened by IA and claims |
| **Total** | **12/20** | **Acceptable; significant pre-release work remains** |

## Persona Red Flags

- First-time Kenyan investor: six amount choices and two starts increase interpretation; mobile navigation cannot reach Learn or Markets.
- Returning learner: Home, Compare, and the logo lead to competing destinations.
- Keyboard or low-vision user: weak focus contrast, undersized controls, and no public main landmark.

## Minor Observations

- `/home` needs unique metadata after renaming.
- Hidden mobile boundary descriptions should remain reachable through disclosure.
- The public page needs one editorial cut through its long middle.
- `.impeccable/design.json` is stale relative to `DESIGN.md`.

## Questions

- Is the operational route a workspace, a plan, or simply the first step of Compare?
- Should the app logo keep users in the app or return them to the public website?
- Which four amount ranges are important enough to remain immediately visible?
