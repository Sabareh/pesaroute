# PesaRoute Learning Content Audit

Last updated: 5 July 2026

## Purpose

This audit covers Phase 1 of the learning content upgrade. The goal is to move PesaRoute from useful but plain educational articles into a premium-grade Kenyan investment literacy journey.

PesaRoute must remain education-first. Lessons should help users understand risk, liquidity, fees, verification, and decision process before money moves. Lessons must not recommend a specific investment, promise returns, rank a best product, or imply PesaRoute executes investments.

## Current Content Inventory

Measured from the local Django database and `content/kenya_investment_lessons`.

| Area | Count |
| --- | ---: |
| Learning tracks | 14 |
| Learning courses | 14 |
| Learning lessons | 109 |
| Published lessons | 66 |
| Premium lessons | 23 |
| Learning content pack files | 13 |
| Learning source/reference records | 89 |
| Published planning products | 300 |
| Published product passports | 33 |

Quality command results:

```powershell
.\.venv\Scripts\python.exe apps\api\manage.py score_learning_content
```

Current score output:

```text
Learning lesson quality: strong=57, acceptable=52, thin=0, placeholder/poor=0
Learning resource quality: strong=70, acceptable=0, thin=0, placeholder/poor=0
Product passport freshness: fresh=35, acceptable=0, stale=0, unknown=0
```

This means the content is no longer generic placeholder content, but the scoring does not yet measure user engagement strongly enough. The lessons can still feel repetitive, text-heavy, and under-designed.

## Track Summary

| Track | Lessons | Published | Premium | Avg Score |
| --- | ---: | ---: | ---: | ---: |
| Money Foundations | 8 | 5 | 0 | 86.5 |
| First Salary Money Plan | 9 | 5 | 0 | 86.4 |
| Money Market Funds | 8 | 6 | 0 | 87.2 |
| Treasury Bills and Bonds | 10 | 6 | 0 | 85.8 |
| SACCO Smart Member | 9 | 6 | 0 | 88.0 |
| Chama Investment Basics | 9 | 5 | 0 | 85.3 |
| NSE Stocks for Beginners | 7 | 4 | 0 | 86.0 |
| Global Stocks and ETFs | 6 | 4 | 6 | 84.3 |
| Land Due Diligence Basics | 9 | 4 | 9 | 85.3 |
| Scam Defense | 10 | 5 | 0 | 83.8 |
| Diaspora Investing in Kenya | 4 | 4 | 4 | 72.0 |
| Diaspora Investing Kenya | 4 | 4 | 4 | 100.0 |
| Farmer Seasonal Money Plan | 8 | 4 | 0 | 86.0 |
| Jua Kali Daily Income Plan | 8 | 4 | 0 | 86.0 |

## Main Content Gaps

The most common lesson-level gaps are:

| Gap | Count |
| --- | ---: |
| Missing quiz or practice moment | 58 |
| Few teaching sections | 51 |
| Missing flashcards | 43 |

Structural block inventory:

| Block Type | Count |
| --- | ---: |
| paragraph | 283 |
| heading | 109 |
| scenario | 109 |
| caution | 109 |
| checklist | 109 |
| key_takeaway | 109 |
| source_note | 109 |
| disclaimer | 109 |
| definition | 51 |
| simulator_cta | 2 |
| quiz_prompt | 1 |
| journal_prompt | 1 |
| professional_review_cta | 1 |

The current content pattern is too uniform. Most lessons have the same shape: intro, a few paragraphs, scenario, mistake, action, takeaway, source note. That is safe, but it does not yet feel premium.

## Product Gaps Seen By Users

1. Lessons are too article-like.
2. There are few images or visual anchors.
3. Worked KES examples are not consistently present.
4. Practice and quiz moments are uneven.
5. Simulator and journal CTAs are rare in the structured content.
6. Premium value is not obvious because many free and premium lessons feel structurally similar.
7. Mobile and web need a richer shared lesson contract before visual redesign.

## Flagship Upgrade Order

Start with tracks that directly support PesaRoute's core value and premium conversion.

### Batch 1: Flagship Free-To-Premium Funnel

1. Money Market Funds
2. Treasury Bills and Bonds
3. SACCO Smart Member
4. Chama Investment Basics

Why: These are Kenya-native, practical, and can connect directly to product passports, simulators, journal prompts, and professional review.

### Batch 2: Premium-Heavy Trust Builders

1. Land Due Diligence Basics
2. Global Stocks and ETFs
3. Diaspora Investing in Kenya

Why: These are higher-anxiety, higher-complexity journeys where users can understand why premium guidance and professional review matter.

### Batch 3: Everyday Behavior And Safety

1. First Salary Money Plan
2. Jua Kali Daily Income Plan
3. Farmer Seasonal Money Plan
4. Scam Defense
5. NSE Stocks for Beginners

Why: These broaden user personas and make the app feel Kenyan beyond salaried urban users.

## Free vs Premium Boundary

Free lessons should include:

- Safety-critical warnings.
- Basic definitions.
- Basic Kenyan route literacy.
- Basic red-flag checks.
- A limited simulator or example.
- Basic journal reflection.

Premium lessons can include:

- Deeper worked examples.
- Multiple scenario variants.
- Advanced checklists.
- Downloadable templates later.
- Professional-review prep guides.
- More complete comparison workflows.
- Expanded simulator practice.

Never put core safety warnings, scam red flags, or "do not share PIN/password" guidance behind premium.

## Editorial Acceptance Criteria

A flagship lesson is not ready unless it has:

- A Kenyan opening scenario.
- A clear learning objective.
- At least three teaching sections or key concepts.
- One worked KES example.
- One mistake or red-flag block.
- One decision checklist.
- One quiz/practice prompt.
- One simulator or journal CTA where relevant.
- Source/reference notes.
- A review date.
- No advice-like phrasing.
- No promised return or "best investment" language.
- A planned hero image with alt text.

## Commands Used

```powershell
.\.venv\Scripts\python.exe apps\api\manage.py score_learning_content
.\.venv\Scripts\python.exe apps\api\manage.py list_content_gaps
```

## Phase 1 Recommendation

Do not rewrite all 109 lessons at once. First upgrade 15-20 flagship lessons using the rich schema, then verify that the web and mobile experience feels premium before scaling the rest.
