---
target: apps/web/app/learn
total_score: 23
max_score: 40
audit_score: 12
audit_max: 20
p0_count: 1
p1_count: 6
method: dual-agent
agent_a: 01a05466-6931-7dc3-9bd1-f00b288177be
agent_b: 01a05466-69da-7fd2-bc19-f302b1a3a9e5
timestamp: 2026-08-30T21-02-19Z
slug: apps-web-app-learn
---
Method: dual-agent (A: 01a05466-6931-7dc3-9bd1-f00b288177be | B: 01a05466-69da-7fd2-bc19-f302b1a3a9e5)

# Learn Journey Audit And Critique

## Verdict

The Learn product has a strong, genuinely PesaRoute-specific lesson core inside a partly generic course-platform shell. Its best moments turn Kenyan money decisions into concrete rules about purpose, timing, access, downside, verification, and pausing. Its weakest moments are not decorative: sign-in, saving, completion, evidence, and progress states make promises the implementation does not reliably keep.

Design health: 23/40. Technical audit: 12/20. Implementation integrity: fail.

## Design Health

| Heuristic | Score |
|---|---:|
| First-use clarity | 3/4 |
| Information architecture | 2/4 |
| Visual hierarchy | 3/4 |
| Interaction clarity | 1/4 |
| Consistency | 2/4 |
| Content quality and persona | 3/4 |
| Trust and safety | 2/4 |
| Accessibility as experienced | 2/4 |
| Responsive usability | 3/4 |
| Emotional journey | 2/4 |

## Technical Health

| Dimension | Score |
|---|---:|
| Accessibility | 2/4 |
| Performance | 3/4 |
| Responsive | 2/4 |
| Theming | 4/4 |
| Implementation integrity | 1/4 |

## Priority Findings

1. **P0 - Authentication and completion handoffs break the core journey.** Practice and assessment sign-in actions do nothing; lesson and track save actions open Premium; placeholder checkout copy appears during a learning flow. Preserve the learner's state through one canonical sign-in handoff, resume the pending action after authentication, and keep Premium separate from account creation. Suggested command: `$impeccable harden apps/web/app/learn`.

2. **P1 - Progress and completion can communicate fabricated state.** Track and lesson progress are hard-coded to zero, while earlier lessons can appear complete from list position rather than persisted progress. Bind real state or omit progress until it is known. Suggested command: `$impeccable harden apps/web/app/learn`.

3. **P1 - Evidence is promised but not inspectable.** Resources expose static excerpts, several marked "Source unconfirmed," without source links, review dates, limitations, or meaningful drill-down. Make every educational claim traceable and reuse the existing source footer in lessons and resources. Suggested command: `$impeccable clarify apps/web/app/learn/resources`.

4. **P1 - Answer controls and authentication forms lack programmatic state.** Visual selections do not expose radio/pressed state; authentication fields depend on placeholders; active auth mode is not announced. Use fieldset/legend and native radios or radiogroups, persistent labels, and explicit selected state. Suggested command: `$impeccable harden apps/web/app/learn/ui.tsx`.

5. **P1 - Learn's information architecture changes by viewport.** Desktop omits the local Learn navigation visible on mobile; Explore and Activity are effectively hidden in the signed-out journey. Establish one persistent Learn model across breakpoints and make either `/learn` or `/learn/explore` the unambiguous hub. Suggested command: `$impeccable shape apps/web/app/learn`.

6. **P1 - API failures are normalized into empty content.** Tracks, practice, assessments, resources, and Explore can turn outages into plausible empty states with no retry. Preserve loading, error, and legitimate-empty states separately. Suggested command: `$impeccable harden apps/web/app/learn`.

7. **P1 - The lesson map clips focusable links at common desktop heights.** `overflow-hidden` can place keyboard focus on invisible links at 1440x900 and 1280x720. Make the map vertically scrollable or height-aware. Suggested command: `$impeccable adapt apps/web/app/learn/lessons/[id]`.

8. **P2 - Discovery creates choice overload before demonstrating value.** Twelve filters, search, level selection, six categories, and fourteen tracks precede a concrete recommendation; course outlines then become very long on mobile. Lead with one beginner route and three or four goal-based groups, hide specialist filters behind More, and compact lesson outlines. Suggested command: `$impeccable distill apps/web/app/learn`.

9. **P2 - Some visible controls are inert and some touch targets are undersized.** More actions and Practice help do nothing; several player/auth controls measure 30-40px instead of the 44px target. Implement or remove unfinished controls and enlarge hit areas without increasing visual weight. Suggested command: `$impeccable adapt apps/web/app/learn`.

10. **P2 - The final lesson check rewards completion more than understanding.** The Decision Canvas reveals the answer before selection and any answer enables completion. Reveal the decision framework after the attempt, ask for a short reasoning choice, and distinguish completed from understood. Suggested command: `$impeccable harden apps/web/app/learn/lessons/[id]`.

11. **P2 - One above-fold lesson image is not prioritized.** Next.js reported `/learning/net-return-flow.png` as an unprioritized LCP image. Preload the active opening visual. Suggested command: `$impeccable optimize apps/web/app/learn/lessons/[id]`.

12. **P3 - Reduced motion and page-title details need cleanup.** The practice skeleton still pulses under reduced motion, and the page title becomes `Learn | PesaRoute | PesaRoute`. Suggested commands: `$impeccable animate apps/web/app/learn/practice` and `$impeccable clarify apps/web/app/learn/layout.tsx`.

## Experience Pattern

The emotional arc begins calmly, becomes cognitively heavy on Tracks, recovers on track detail, peaks inside the lesson, and falls sharply at practice/assessment completion. For a paid product, that ending is disproportionately damaging because it is where the learner expects proof of progress and a reason to return.

The experience is distinctly PesaRoute where it uses school-fee timing, KES, SACCO/chama, farmer and jua kali contexts, provider verification, and decision rules before money moves. It becomes generic around repeated card grids, XP, PR avatars, formulaic catalog summaries, and course-platform phrases such as "Skill up through Practice."

## Persona Risks

- A first-time investor may read a 0% "Continue learning" route as personalized guidance.
- A low-confidence learner meets MMF, NSE, XP, and liquidity before a reachable glossary explains them.
- A scam-anxious learner may distrust dead controls, placeholder checkout language, or "Source unconfirmed."
- Farmer and jua kali tracks name relevant audiences but do not yet preview the concrete irregular-income decisions they will solve.

## What Works

- The lesson content is practical, Kenya-specific, and decision-oriented.
- Education, advice, and money-movement boundaries are stated clearly.
- Mobile layouts showed no horizontal overflow at 390px.
- Theme tokens are coherent; sampled light and dark contrast met AA.
- Mobile navigation and modals handled focus, Escape, and focus restoration well.
- Lesson error recovery and image alt text are strong.

## Minor Observations

- "1 questions" needs plural handling.
- Money Foundations names itself as its own prerequisite.
- Assessment cards skip from H1 to H3; some progress bars and search controls lack accessible names.
- The detector returned `[]`; the important problems were behavioral and manual-review findings, not detector-rule matches.

## Recommended Sequence

1. Harden authentication, pending-action resumption, progress truthfulness, API states, and dead controls.
2. Reshape Learn navigation and collapse the discovery load.
3. Make evidence inspectable and improve learning checks.
4. Adapt lesson-map height behavior and touch targets.
5. Optimize LCP, reduced motion, metadata, and copy details.
