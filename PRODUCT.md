# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Users

PesaRoute serves Kenyan adults making their first or early investment decisions. They are often balancing savings, emergency needs, timing, liquidity, product risk, fees, and changing household commitments before moving money.

It also supports verified professionals and product providers in tightly scoped, future-facing workflows. Consumer learning and decision support remain the primary product experience.

## Product Purpose

PesaRoute helps people build the understanding and decision habits needed to evaluate Kenyan investment options before acting outside the platform. Success means a user can name the job their money must do, understand the trade-offs, ask better questions, and make a decision they can explain.

## Positioning

PesaRoute combines Kenya-specific investment education with practical decision-support tools: structured learning tracks, educational simulations, product passports, scam-red-flag checks, private decision notes, and optional scoped professional review preparation.

It is not a broker, wallet, bank, fund manager, robo-adviser, exchange, or execution platform. It never presents educational content as personalized investment advice or asks users to move money through PesaRoute.

## Operating Context

Users learn and plan on the public Next.js web app and the Expo mobile app. The learning model is Assess, Learn, Practice, Apply, and Review: tracks contain courses, modules, lessons, practice, assessments, simulations, checklists, and reflection prompts.

Anonymous users may explore public learning and decision-support content. Authenticated users can keep private journals, manually mirror a portfolio, retain progress, and explicitly share limited context for professional review when that workflow is available.

## Capabilities and Constraints

- Educational simulations cover money market funds, Treasury bills, SACCOs, and global-investing routes using deterministic, explanatory calculations.
- Product passports and marketplace material help users understand and compare generic or provider-supplied information; they do not rank products or recommend a provider.
- Scam checks are deterministic and educational, not guarantees of safety or fraud detection.
- Journal entries, portfolio mirrors, and consultation context are private by default. Any professional sharing must be explicit, scoped, time-limited, revocable, and audited.
- PesaRoute does not collect M-Pesa PINs, bank passwords, broker or provider credentials, OTPs, private keys, seed phrases, card details, or linked financial-account data.
- The current billing and payment foundations are development placeholders. They are not investment execution, custody, or money movement.

## Brand Commitments

PesaRoute is a Kenya-first product whose voice is practical, direct, respectful, and trustworthy. It speaks to the learner in the second person, uses locally meaningful examples and terminology, acknowledges uncertainty, and does not promise financial outcomes.

Trustworthy financial education is a binding commitment: claims should be explainable, product facts should be verifiable, and users should understand the limits of what PesaRoute can and cannot do.

## Evidence on Hand

- Product and architectural documentation in `docs/`, including the learning-product model, security and privacy notes, Kenyan investment knowledge material, simulation UX, and content editorial guides.
- Working Next.js public web app in `apps/web`, Django REST API in `apps/api`, and Expo React Native consumer app in `apps/mobile`.
- Seeded public learning tracks, practice, assessments, product passports, simulators, and deterministic risk checks.
- PesaRoute logo and application assets in the web and mobile public asset directories.

Future work must not fabricate testimonials, performance claims, active provider endorsements, licensed-professional availability, payment capability, or financial outcomes.

## Product Principles

1. Teach the decision before presenting the product.
2. Make the trade-offs visible: access, risk, fees, time, provider status, and downside all matter.
3. Keep users in control of personal and financial-planning information.
4. Reward learning behaviour, never money moved, portfolio size, or simulated returns.
5. Make every boundary clear: education is not execution and information is not personal advice.

## Accessibility & Inclusion

Support clear, plain-language learning for adults with varied confidence, income patterns, digital familiarity, and access needs. Preserve range-based and hidden amount modes so users can plan without disclosing exact financial details.
