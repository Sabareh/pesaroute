# Rich Learning Content Schema

Last updated: 5 July 2026

## Purpose

This document defines Phase 2 of the PesaRoute learning content upgrade: a richer lesson structure that supports premium-quality learning without changing PesaRoute's product boundaries.

The schema is designed for:

- Web lesson pages.
- Expo mobile lesson screens.
- Backend lesson import.
- Offline/mock fallback.
- Editorial review.

The backend stores rich lesson content in `LearningLesson.structured_content`, so this upgrade does not require a new database table. Old lessons continue to work.

## Product Rules

Every lesson must follow these rules:

- Education only.
- No investment execution.
- No product or provider recommendation.
- No promised returns.
- No "best investment" language.
- No M-Pesa PIN, bank password, broker credential, MMF credential, OTP, or seed phrase requests.
- Kenyan examples should use ranges where exact amounts could feel sensitive.
- Safety-critical content must not be premium-only.

## Content Pack Shape

Content packs live in:

```text
content/kenya_investment_lessons/*.json
```

Existing top-level shape remains:

```json
{
  "track": {},
  "course": {},
  "lessons": [],
  "quiz_questions": [],
  "flashcards": [],
  "resources": [],
  "glossary": []
}
```

## Rich Lesson Fields

Existing fields remain required:

```json
{
  "title": "What is a Money Market Fund?",
  "slug": "what-is-a-money-market-fund",
  "lesson_type": "article",
  "summary": "Short summary.",
  "estimated_minutes": 8,
  "xp_reward": 10,
  "difficulty": "beginner",
  "sources": ["cma_approved_cis", "pesaroute_editorial"],
  "introduction": "Main opening explanation.",
  "sections": ["Teaching paragraph 1", "Teaching paragraph 2", "Teaching paragraph 3"],
  "scenario": {"title": "First salary saver", "text": "Kenyan scenario."},
  "mistake": "Common mistake.",
  "action": "Action step.",
  "takeaway": "Key takeaway.",
  "source_note": "Reference note."
}
```

New optional fields:

```json
{
  "hero_image": {
    "src": "/images/learning/mmf-first-salary.jpg",
    "alt": "Young Kenyan professional reviewing savings notes on a phone",
    "caption": "Use visual context to anchor the lesson.",
    "credit": "PesaRoute / licensed stock",
    "license": "licensed",
    "source_url": ""
  },
  "hook": "Before chasing a yield screenshot, ask whether this money may be needed next week.",
  "key_concepts": [
    {
      "title": "Liquidity is part of the route",
      "text": "For emergency money, access timing can matter more than a small yield difference."
    }
  ],
  "worked_examples": [
    {
      "title": "KES 10,000 for 3 months",
      "amount": "KES 10,000",
      "currency": "KES",
      "text": "This example shows how a rate assumption changes an educational estimate.",
      "steps": [
        "Choose the amount range.",
        "Set the timeline to 3 months.",
        "Compare the estimate against withdrawal timing."
      ],
      "result": "The number is an estimate, not a promised payout.",
      "assumptions": ["Rate can change", "Fees and tax treatment must be verified"]
    }
  ],
  "decision_checks": [
    {
      "title": "Before you send money",
      "items": [
        "Verify the provider or fund manager.",
        "Write the withdrawal rule.",
        "Check fees and tax questions.",
        "Use a range if exact amount feels sensitive."
      ]
    }
  ],
  "quiz_prompt": {
    "question": "What should you check besides yield?",
    "options": ["Withdrawal timing and fees", "Only the highest screenshot"],
    "correct_answer": "Withdrawal timing and fees",
    "explanation": "Yield is only one input."
  },
  "simulator_cta": {
    "title": "Run the MMF simulator",
    "text": "Change the rate and timeline to see how sensitive the estimate is.",
    "cta_label": "Open simulator",
    "href": "/simulate"
  },
  "journal_prompt": {
    "title": "Save your reasoning",
    "text": "Write why this route fits or does not fit your goal.",
    "cta_label": "Save to journal"
  },
  "professional_review_cta": {
    "title": "Ask when unsure",
    "text": "Request scoped review if the decision involves large amounts, tax, land, or family money.",
    "cta_label": "Request review"
  },
  "premium_extension": {
    "title": "Premium deep dive",
    "text": "Compare three real scenarios with different liquidity needs.",
    "items": ["Emergency buffer", "School-fee reserve", "Short-term goal"],
    "entitlement_key": "premium_learning"
  }
}
```

## Structured Content Blocks

The importer converts lesson fields into `structured_content`.

Supported block types:

| Block | Required Fields | Purpose |
| --- | --- | --- |
| `heading` | `text` | Lesson title |
| `hero_image` | `src`, `alt` | Visual anchor |
| `hook` | `text` | Attention-grabbing opening |
| `paragraph` | `text` | Core explanation |
| `key_concept` | `title`, `text` | Short concept card |
| `worked_example` | `title`, plus `text` or `steps` | KES example |
| `scenario` | `title`, `text` | Kenyan decision scenario |
| `caution` | `title`, `text` | Mistake or risk |
| `checklist` | `title`, `items` | Basic action list |
| `decision_check` | `title`, `items` | Stronger checklist block |
| `quiz_prompt` | `question`, `options` | Inline practice |
| `simulator_cta` | `title`, `text` | Open simulator |
| `journal_prompt` | `title`, `text` | Save reflection |
| `professional_review_cta` | `title`, `text` | Scoped review prompt |
| `premium_extension` | `title`, plus `text` or `items` | Premium value |
| `key_takeaway` | `text` | Summary |
| `source_note` | `text` | Source/review note |
| `disclaimer` | `text` | Product boundary |

## Image Rules

Images should be calm, useful, and Kenya-relevant.

Allowed:

- Licensed stock images.
- Generated editorial images if reviewed.
- Original PesaRoute assets.
- Official screenshots only where rights and context allow.

Avoid:

- Cash piles.
- Luxury lifestyle bait.
- Crypto hype visuals.
- Fake dashboards that look like investment execution.
- Images implying guaranteed success.

Image requirements:

- `src` should preferably point to a local asset.
- `alt` must describe the image, not say "image of".
- `credit` and `license` should be filled before production.
- Do not hotlink random third-party images in production.

## Editorial Quality Bar

A flagship lesson should include:

- 1 hero image.
- 1 hook.
- 3 or more teaching sections/key concepts.
- 1 Kenyan scenario.
- 1 worked KES example.
- 1 mistake/caution block.
- 1 decision checklist.
- 1 quiz or practice prompt.
- 1 simulator, journal, or professional review CTA.
- Source note.
- Disclaimer.

## Import Command

Validate:

```powershell
.\.venv\Scripts\python.exe apps\api\manage.py import_learning_content_pack --path content\kenya_investment_lessons --dry-run
```

Publish:

```powershell
.\.venv\Scripts\python.exe apps\api\manage.py import_learning_content_pack --path content\kenya_investment_lessons --publish
```

Overwrite generated content only when intentionally replacing pack-managed lessons:

```powershell
.\.venv\Scripts\python.exe apps\api\manage.py import_learning_content_pack --path content\kenya_investment_lessons --publish --overwrite
```

## Backward Compatibility

Old lessons without rich fields are still valid. They import as:

```text
heading -> paragraph -> sections -> scenario -> caution -> checklist -> takeaway -> source_note -> disclaimer
```

Rich lessons add blocks around that structure without removing the existing fields.

## Next Implementation Phase

Phase 3 should upgrade web and mobile renderers to visually support the new block types, then rewrite the first flagship content batch:

1. Money Market Funds.
2. Treasury Bills and Bonds.
3. SACCO Smart Member.
4. Chama Investment Basics.
