---
target: Simulate page compared with Investopedia Simulator structure
total_score: 21
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 3
timestamp: 2026-08-29T20-00-00Z
slug: apps-web-app-simulate-simulatebrowser-tsx
---
Method: dual-agent (A: 01a04f0e-6832-7743-9ef6-f80ca6caf938 | B: 01a04f0e-a7a3-7573-ae26-3185872a2ef3)

## Design Health Score

| # | Heuristic | Score | Key issue |
|---|---|---:|---|
| 1 | Visibility of system status | 2 | Counts update, but comparison status and controls disappear far above the selected products. |
| 2 | Match with the real world | 3 | Kenya-first language is strong; review status, rate types, and liquidity still need explanation. |
| 3 | User control and freedom | 2 | There is no reset-all action or removal inside comparison; a fifth selection fails without useful recovery. |
| 4 | Consistency and standards | 3 | Controls are cohesive, but status and semantic color usage are inconsistent. |
| 5 | Error prevention | 2 | The comparison cap is enforced but unexplained, and low-information comparisons are easy to create. |
| 6 | Recognition rather than recall | 2 | Users must remember selections and distinctions while navigating an extremely long catalogue. |
| 7 | Flexibility and efficiency | 1 | No category, amount, goal, source, sort, pagination, recents, or saved-scenario path. |
| 8 | Aesthetic and minimalist design | 2 | The page is visually clean but structurally overwhelmed by 300 repeated product cards. |
| 9 | Error recovery | 2 | Empty-state help is generic and there is no prominent reset path. |
| 10 | Help and documentation | 2 | Help is front-loaded in a blocking modal instead of appearing at the relevant decision. |
| **Total** |  | **21/40** | **Acceptable; substantial information-architecture work is needed.** |

## Design Specificity Verdict

**Mixed, leaning generic.** The content is unmistakably PesaRoute: KES, chamas, Kenyan providers, liquidity, review freshness, and careful educational boundaries. The structure is still a generic calculator hub followed by a marketplace catalogue. Replacing the financial nouns would let much of the page serve an unrelated product.

The deterministic scan returned zero mechanical findings. That is not a contradiction. The implementation avoids common code-level design smells, while the live product still has a major structural problem: 300 product links, 300 comparison buttons, 632 controls, and 313 headings render on one page. Desktop height measured 38,698px and mobile height 88,659px. There was no document overflow or clipped text, but 614 of 632 controls measured below the 44px touch-target floor.

No user-visible detector overlay was available because the browser evaluation surface was read-only. The live page was still inspected at 1440x900 and 390x844.

## Overall Impression

The simulator feels trustworthy at entry, useful when a calculator produces an explained result, and exhausting as soon as the product catalogue takes over. Its emotional journey is reassured -> interrupted -> capable -> overwhelmed -> uneasy -> unresolved. The single biggest opportunity is to turn it into a persistent decision workspace with a clear beginning, working middle, and saved conclusion.

## Investopedia Comparison

Investopedia succeeds structurally because its simulator has a persistent local shell, obvious active location, separate research and portfolio workspaces, structured tables, history, and contextual learning. PesaRoute should adopt that operational clarity without adopting the brokerage fiction.

Recommended PesaRoute simulator navigation:

1. **Plan**: define the job of your money, timeline, access need, and private amount range.
2. **Simulate**: run one active calculator or what-if allocation with assumptions kept visible.
3. **Research**: explore Kenyan product categories through evidence, source freshness, access, risk, fees, and minimums.
4. **Compare**: inspect 2-4 selected routes in a sticky, differences-first workspace.
5. **Review**: reopen saved scenarios, see what changed, keep verification questions, and add a private journal reflection.

Adopt the persistent simulator-local navigation, overview/workspace separation, research filters, structured evidence tables, contextual education, and history. Reject Trade semantics, buying power, virtual cash balances, daily-return theatre, rankings, leaderboards, most-traded signals, buy/sell ratings, broker advertising, and calls to move money.

## What's Working

- Product boundaries are unusually disciplined. The page does not invent missing rates or imply that simulation is execution.
- Kenya-first substance is real rather than cosmetic: KES, chamas, Treasury products, local providers, minimums, risk, liquidity, and freshness are present.
- Interaction foundations are sound: labeled search, named controls, `aria-pressed` comparison buttons, an enforced comparison cap, and a focus-managed modal with Escape and focus restoration.

## Priority Issues

**[P1] The page has no decision spine.** The tool hub, active calculator, and catalogue compete as simultaneous primary experiences. Introduce the five-part local navigation above and show one workspace at a time, beginning with user intent. Suggested command: `$impeccable shape`.

**[P1] The 300-card catalogue is effectively unbounded.** It encourages provider-first browsing, creates roughly 106 mobile viewports of content, and renders 4,495 DOM elements. Start with goal, access need, timeline, and amount privacy; then show category summaries and a paginated 12-20 row evidence table. Suggested command: `$impeccable distill`.

**[P1] Comparison loses its controls and does not scale to mobile.** The action tray can sit about 1,200px above selected mobile cards, while four-item comparison scrolls horizontally and hides the final column. Use a sticky selected-items tray, inline removal, a two-item mobile default, stacked evidence, and a differences-only mode. Suggested command: `$impeccable adapt`.

**[P2] Trust evidence is poorly prioritized.** Most products lack a current rate or known review status, yet rate remains the largest, most prominent datum. Give equal structural weight to access, risk, fees, source, date, and next verification action; group unknowns as needs verification. Suggested command: `$impeccable clarify`.

**[P2] First-run help is a five-step gate.** It interrupts exploration before context exists. Replace automatic onboarding with a short dismissible orientation and contextual explanations beside sources, saved scenarios, journal actions, and professional-review preparation. Suggested command: `$impeccable onboard`.

## Cognitive Load

High: seven of eight checklist items fail. The largest hotspots are five modal concepts, eight tool choices, seven mixed filter chips, 300 products, and a four-product comparison with seven evidence rows. The page needs progressive disclosure, bounded result sets, and one primary decision per workspace.

## Persona Red Flags

- **Alex, power user**: no sorting, category filtering, recent simulations, saved comparisons, keyboard accelerators, or inline removal from comparison.
- **Jordan, first-timer**: blocking onboarding is followed by eight tools and unexplained terms such as review status unknown and custom educational rate.
- **Casey, mobile user**: filters wrap across three rows, the compare tray is not sticky, and most product/filter controls are below 44px.
- **Amina, Kenya-first early investor**: the flow starts with alphabetical provider cards instead of the emergency, liquidity, timing, and household commitments she is balancing. There is no amount-range or hidden mode at this decision point.

## Minor Observations

- The product browser needs its own `h2` and stronger landmark structure.
- Search includes categories in code, but the placeholder only promises products and providers.
- Rate used should become published rate reference until a simulation has actually run.
- Products with missing or stale data are never hidden conflicts with the Has current rate filter.
- Green calculator selection can imply positive evidence or recommendation, conflicting with green's verified-state role.
- The LCP image emits a Next Image priority warning.

## Questions to Consider

- If PesaRoute teaches the decision before the product, why is an alphabetical provider catalogue its largest surface?
- When roughly 90% of products lack a current rate or known review status, should this be framed as a choice interface or an evidence-gap interface?
- Why is rate the largest datum when access, liquidity, fees, and downside determine whether a route fits?
- What should a learner be able to explain at the end, and where should the simulator preserve that conclusion?
