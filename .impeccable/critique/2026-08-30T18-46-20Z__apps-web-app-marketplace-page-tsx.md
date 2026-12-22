---
target: the markets page
total_score: 21
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 4
timestamp: 2026-08-30T18-46-20Z
slug: apps-web-app-marketplace-page-tsx
---
Method: dual-agent (A: `01a053f1-b0e5-7810-abf9-8300ff70a988` | B: `01a053f1-b19a-7d03-aefb-81e4437b2b07`)

## Design Health

| # | Heuristic | Score | Key Issue |
|---|---|---:|---|
| 1 | Visibility of system status | 2/4 | Active navigation and freshness labels help, but evidence dates, loading state, and journey progress are absent. |
| 2 | Match with the real world | 3/4 | Kenya-specific language is strong; four-decimal yields, `T+2`, and review terminology need context. |
| 3 | User control and freedom | 2/4 | Users can leave, but cannot search, shortlist, or compare directly on the page. |
| 4 | Consistency and standards | 2/4 | The shell is cohesive, but Markets behaves differently from the task-led simulator. |
| 5 | Error prevention | 2/4 | Boundaries are stated, yet unsupported rate comparison can still produce the wrong inference. |
| 6 | Recognition over recall | 3/4 | Routes are visible, but evidence basis and decision context live elsewhere. |
| 7 | Flexibility and efficiency | 1/4 | No inline filters, shortlist, bulk comparison, or efficient expert path. |
| 8 | Aesthetic and minimalist design | 2/4 | Calm styling is undermined by six equal journey cards and nine detached glossary disclosures. |
| 9 | Error recovery | 2/4 | The fallback message has no retry or stable educational route. |
| 10 | Help and documentation | 2/4 | Useful education exists, but it is detached from the products and has no source links. |
| **Total** |  | **21/40** | **Acceptable: credible foundation, significant operational redesign needed.** |

## Design Specificity

**Verdict: PesaRoute-authored content inside a category-interchangeable structure.** The Kenya-first terminology, cautious product framing, and verification boundaries are distinctive. The stock-image banner, three competing CTAs, six equal feature cards, latest-items list, and FAQ composition could belong to almost any fintech directory. That conflicts with the committed task-led direction in `DESIGN.md`.

The deterministic scan returned `[]` with zero rule violations in `apps/web/app/marketplace/page.tsx`. That clean result is not an endorsement: runtime inspection found 18 undersized controls, missing disclosure semantics, an invalid heading hierarchy, and low-contrast eyebrow text. The detector did not cover the deeper IA and evidence-quality problems.

No reliable user-visible overlay was created because the available browser evaluation surface is read-only. Desktop/mobile screenshots, DOM measurements, focus inspection, and console logs were used instead.

## Overall Impression

The page looks calm and trustworthy at first glance, but it explains a decision workflow instead of letting the user perform one. Its biggest opportunity is to become a real Markets workbench that carries a user from constraints to evidence, comparison, and verification.

## What Works

- Strong no-ranking, no-execution, and verification boundaries.
- Useful Kenya-specific education around MMFs, withholding tax, SACCOs, `T+2`, and SASRA.
- Stable responsive geometry: no horizontal overflow, clipping, incoherent overlaps, or console warnings at desktop and mobile widths.

## Priority Issues

1. **[P1] Markets is an Operate surface behaving like a landing page.**
   - **Why it matters:** A user arrives to investigate products but receives a sitemap of future actions. The first product evidence begins around 1,293px down the mobile page.
   - **Fix:** Replace the banner/card sequence with a compact boundary header and a persistent route such as **Plan, Find, Compare, Verify**. Put amount, purpose, timeline, and access controls in the first working panel with one dominant action.
   - **Suggested command:** `$impeccable shape apps/web/app/marketplace/page.tsx`

2. **[P1] Rates appear before the evidence required to interpret them.**
   - **Why it matters:** A beginner can mistake `5.2500%` for a directly comparable net return without knowing date, source, rate basis, fees, tax, or liquidity.
   - **Fix:** Show snapshot date, source confidence/link, gross-versus-net basis, fee and tax treatment, access timing, and sensible precision beside every rate. The API already provides `snapshot_date` and `source_confidence`, but the page drops them.
   - **Suggested command:** `$impeccable harden apps/web/app/marketplace/page.tsx`

3. **[P1] Six static journey cards create false affordance and choice overload.**
   - **Why it matters:** They look actionable but do nothing, while six stages, nine product actions, and nine disclosures exceed a beginner's working-memory budget. Cognitive load scored high with 5 of 8 checklist failures.
   - **Fix:** Turn the stages into functional navigation or remove them. Reveal education beside the evidence it explains instead of presenting a separate glossary wall.
   - **Suggested command:** `$impeccable distill apps/web/app/marketplace/page.tsx`

4. **[P1] Professional-review copy overpromises the current product.**
   - **Why it matters:** "Verified professional" and review-request language imply a service that the current milestone explicitly does not provide.
   - **Fix:** Use "prepare a scoped review brief" until real availability, consent, and booking workflows exist.
   - **Suggested command:** `$impeccable clarify apps/web/app/marketplace/page.tsx`

5. **[P2] Mobile and assistive interactions miss the quality floor.**
   - **Why it matters:** Eighteen of 25 mobile controls were below 44px; nine disclosures were about 20px tall, six product links were 40px, headings jump from `h1` to `h3`, and disclosures omit `aria-expanded` and `aria-controls`. The 12px hero eyebrow measured only 3.36:1 contrast.
   - **Fix:** Enforce 44px targets, restore `h2` section structure, add native disclosure state semantics, and use an AA-compliant text color.
   - **Suggested command:** `$impeccable audit apps/web/app/marketplace/page.tsx`

## Persona Red Flags

- **Jordan, first-timer:** Three opening actions compete, "Find products to understand" is awkward, and non-clickable stages look like buttons. There is no obvious first decision within five seconds.
- **Casey, distracted mobile user:** Evidence is far below the fold, primary actions remain at the top, and 18 controls miss the 44px touch target.
- **Sam, accessibility-dependent user:** The `h1` to `h3` jump, disclosure buttons without state semantics, and undersized targets weaken screen-reader and motor access. Visible focus styling does work.
- **Amina, Kenya-first early investor:** She needs to balance emergency access, fees, timing, and provider credibility, but encounters yields before those constraints and cannot see when or how the rate was verified.

## Minor Observations

- `Marketplace | PesaRoute | PesaRoute` duplicates the brand in the document title.
- Product-name and rate/status columns have a computed `0px` gap on mobile.
- "Recently checked" is too vague for a financial evidence label.
- The generic calculator image is reused across Marketplace and Simulate, then disappears on mobile.
- The page ends with a land detour and disclaimer rather than a completed brief or confident next action.

## Questions to Consider

- What if Markets began with "What must this money do?" and retained that brief throughout?
- What evidence must be visible before a rate earns a green freshness label?
- Are Search, Compare, Simulate, Learn, Journal, and Review a workflow, or merely a sitemap?
- Should any yield appear before access, emergency resilience, fees, tax, and evidence basis?
