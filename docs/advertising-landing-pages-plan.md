# Advertising / Campaign Landing Pages Plan

_2026-07-05 · Plan only. Ten conversion pages for paid + organic acquisition. All share: fixed-light paper-white marketing shell (standalone, AppFrame-bypassed like `/` and `/advertise`), trust strip above the fold, one H1, full metadata + OG, FAQ block (3–5 real questions) with FAQ schema, disclaimer footer, `Sample`-labelled product data until live-wired. Conversion events fire to the analytics layer defined in the roadmap (Phase 7)._

**Shared trust strip:** `No M-Pesa PIN · No bank passwords · We never hold money · Use ranges · Source-linked data`
**Shared secondary CTA (unless noted):** `Explore investment products` → /marketplace/products

---

### 1. `/start` — general beginner
- **Audience/hook:** anyone with idle money; *"I have money. Where should I start?"*
- **H1:** `I have money. Where should I start?` · **Sub:** `Answer two questions — your amount range and your goal — and PesaRoute maps the routes Kenyans actually use, with honest numbers.`
- **Sections:** amount-range picker (hero, dignity option included) → goal chips (emergency fund · first investment · SACCO/chama · T-bills · land · global) → route preview (the Learn→Review loop applied to their pick) → simulator teaser → privacy pledge → FAQ.
- **CTAs:** `Start with my amount` / `Explore products` · **Event:** `start_amount_selected`
- **SEO title:** `Where to start investing in Kenya | PesaRoute` · **Meta:** `Pick your amount range and goal — learn, compare and simulate MMFs, T-bills, SACCOs, land and more before you commit. Free, private, no PINs.` · **Topics:** where to invest in Kenya, how to start investing Kenya, invest 10,000 KES.
- **Images:** amount-picker UI shot; route diagram. **Internal links:** all category pages, /learn, /first-salary.

### 2. `/first-salary` — first-jobbers
- **Hook:** *"I have my first salary. I don't want to waste it."*
- **H1:** `Your first salary deserves a plan.` · **Sub:** `Emergency fund, black tax, and your first investment — in that order, with numbers that fit a Kenyan payslip.`
- **Sections:** the first-salary order-of-operations (emergency fund → obligations/black tax planning → first investment) → `First KES 10,000` simulator (MMF vs T-bill at 10k) → mistakes-to-avoid checklist (red-accented, educational) → First Salary Money Plan learning track card → journal CTA → FAQ.
- **CTAs:** `Plan my first salary` (amount picker prefilled 5k–20k) / `Start the free track` · **Event:** `first_salary_start`
- **SEO title:** `First salary plan in Kenya — save, invest, avoid mistakes | PesaRoute` · **Meta:** `A practical first-salary route for Kenya: emergency fund, black tax, then your first KES 10,000 investment — simulated honestly before you commit.` · **Topics:** first salary Kenya, how to budget first salary, invest first salary.
- **Images:** young Kenyan professional photo (asset plan #2); 10k simulator shot.

### 3. `/mmf` — MMF seekers (highest search volume — priority page)
- **Hook:** *"Which MMF, and what do I actually take home?"*
- **H1:** `Compare and simulate Kenyan Money Market Funds.` · **Sub:** `Gross yield isn't take-home. See net-after-fees-and-tax for the MMFs Kenyans use — with sources and freshness on every number.`
- **Sections:** product finder (filter by minimum, fees, provider) → net-after-tax simulation demo (3 providers side-by-side, KES 50,000) → how freshness/sources work → `We never pick a "best" — you see the same facts for every fund` integrity block → MMF learning track → journal CTA → FAQ (withholding tax? minimums? withdrawal time?).
- **CTAs:** `Simulate my amount in MMFs` / `See all MMFs` · **Event:** `mmf_simulation_started`
- **SEO title:** `Money Market Funds in Kenya — compare rates & simulate net returns | PesaRoute` · **Meta:** `Compare Kenyan MMFs on net-after-tax returns, fees and minimums. Source-linked rates with freshness labels. Simulate your amount free — no PIN, no sign-up wall.` · **Topics:** money market funds Kenya, MMF rates Kenya 2026, best-performing MMF (capture the query, answer with facts-not-rankings).
- **Images:** comparison-table UI shot; freshness-label close-up.

### 4. `/treasury-bills` — T-bill learners
- **Hook:** *"T-bills pay well but DhowCSD intimidates me."*
- **H1:** `Understand Treasury bills before you use DhowCSD.` · **Sub:** `Discount pricing, 91/182/364-day choices, and what you'll actually receive — explained in plain language and simulated with your amount.`
- **Sections:** how T-bills actually pay (discount explained visually) → 91 vs 182 vs 364 simulator → DhowCSD walkthrough teaser (from the learning track) → T-bill vs MMF honest comparison → FAQ (minimum 50k? rollover? tax?).
- **CTAs:** `Simulate a T-bill` / `Learn the DhowCSD route` · **Event:** `tbill_simulation_started`
- **SEO title:** `Treasury Bills in Kenya — how they work + calculator | PesaRoute` · **Meta:** `How Kenyan T-bills pay, what DhowCSD involves, and what your KES amount returns at 91, 182 or 364 days. Educational, source-linked, free.` · **Topics:** treasury bills Kenya, DhowCSD how to, T-bill calculator Kenya.

### 5. `/sacco` — SACCO members
- **Hook:** *"I contribute every month but don't fully understand what I own."*
- **H1:** `Understand SACCO deposits, shares, dividends — and guarantor risk.` · **Sub:** `Know the difference between what you can withdraw and what you can't, what dividends really depend on, and what you risk when you guarantee a loan.`
- **Sections:** deposits vs share capital explainer → dividends & rebates simulator → guarantor-risk education (the red-accent card of this page) → SACCO health checklist (bylaws, governance) → SACCO vs MMF comparison → FAQ.
- **CTAs:** `Simulate my SACCO returns` / `Take the SACCO Smart Member track` · **Event:** `sacco_sim_started`
- **SEO title:** `SACCO deposits, shares & dividends explained | PesaRoute` · **Meta:** `A clear route through Kenyan SACCOs: deposits vs shares, how dividends and rebates work, guarantor risk, and how to read your SACCO's health.` · **Topics:** SACCO dividends Kenya, SACCO vs MMF, guarantor risk.

### 6. `/chama` — chama groups
- **Hook:** *"Our group has money and opinions. We need structure."*
- **H1:** `Help your chama make better investment decisions.` · **Sub:** `Learn together, simulate options with the group's amount, record the decision and the reasons — so every member sees the same honest numbers.`
- **Sections:** chama decision workflow (propose → simulate → discuss → record) → group simulation demo (KES 500,000 across MMF/T-bill/land) → decision journal for accountability → professional review for the big calls → FAQ.
- **CTAs:** `Run a chama simulation` / `Request a professional review` · **Event:** `chama_sim_started`
- **SEO title:** `Chama investment decisions — structure, simulations, records | PesaRoute` · **Meta:** `Give your chama a decision route: simulate investments with the group's amount, record why you chose, and bring verified professionals in when it's serious.` · **Topics:** chama investment ideas Kenya, how chamas invest, chama management.
- **Images:** chama meeting photo (asset plan #3).

### 7. `/land` — land buyers (highest emotional stakes — priority page)
- **Hook:** *"Before I send a deposit, what must I verify?"*
- **H1:** `Before you pay a land deposit, check the route.` · **Sub:** `Title search, seller verification, surveyor, lawyer, staged payments — a due-diligence route that protects your deposit, plus an honest land-vs-alternatives comparison.`
- **Sections:** the deposit-risk problem (educational, red accent) → due-diligence checklist preview → county land-market explorer (the real map) → land vs MMF/T-bill comparison → professional handoff (land lawyers, surveyors) → FAQ (how do I do a title search? what is a caution?).
- **CTAs:** `Open the land checklist` / `Explore county land data` · **Event:** `land_checklist_opened`
- **SEO title:** `Land buying due diligence in Kenya — checklist before you pay | PesaRoute` · **Meta:** `Verify before you send a land deposit: title search, seller checks, surveyor, lawyer, staged payment. Free checklist + county land data + honest comparisons.` · **Topics:** land buying process Kenya, title search Kenya, land scams Kenya.
- **Images:** hands + title deed + phone photo (asset plan #5); county map shot.

### 8. `/diaspora` — Kenyans abroad
- **Hook:** *"I want to invest back home without being conned or depending blindly on relatives."*
- **H1:** `Investing in Kenya from abroad? Verify before you send money.` · **Sub:** `See the same source-linked numbers your relatives see, run the simulations yourself, and bring in verified professionals — from wherever you are.`
- **Sections:** the diaspora trust problem → remote verification workflow (source-linked data + land checklist + scoped professional review) → currency/remittance-aware simulation framing → family-shareable decision brief → FAQ (can I verify title from abroad? how do professionals get verified?).
- **CTAs:** `Start verifying from abroad` / `Talk to a verified professional` · **Event:** `diaspora_start`
- **SEO title:** `Investing in Kenya from the diaspora — verify first | PesaRoute` · **Meta:** `A safer route for diaspora investment: source-linked product data, land due diligence, private simulations and verified professional review — before money crosses the border.` · **Topics:** diaspora investment Kenya, invest in Kenya from USA/UK, send money home investment.

### 9. `/global-investing` — US stocks/ETFs interest
- **Hook:** *"Everyone talks about the S&P 500. How does it work from Kenya?"*
- **H1:** `Understand global investing routes from Kenya.` · **Sub:** `Broker access, dollar costs, taxes and realistic timelines for owning US stocks and ETFs from Kenya — education first, hype never.`
- **Sections:** the routes (local brokers with global access, platforms, funds) explained neutrally → cost/FX drag simulator → NSE vs global ETF honest comparison → risk education (currency, platform, concentration) → Global Investing track → FAQ.
- **CTAs:** `Simulate a global route` / `Take the Global Investing track` · **Event:** `global_sim_started`
- **SEO title:** `US stocks & ETFs from Kenya — routes, costs, realities | PesaRoute` · **Meta:** `How Kenyans access US stocks and ETFs, what it really costs after FX and fees, and how it compares to local options. Educational — no hype, no execution.` · **Topics:** buy US stocks from Kenya, ETFs Kenya, global investing Kenya.

### 10. `/professionals` — supply side (advisers, tax pros, land lawyers)
- **Hook:** *"Meet clients who already want guidance."*
- **H1:** `Meet clients who already want guidance.` · **Sub:** `PesaRoute users arrive prepared — they've learned, simulated and journaled. You see only what they explicitly share, and your verification is front and centre.`
- **Sections:** how leads work (prepared clients, scoped context) → verification & the gold seal (what we check) → categories we list → privacy-by-default for both sides → fees/how-you're-paid explainer → FAQ. *(Structural sibling of `/advertise` — reuse its layout system.)*
- **CTAs:** `Apply as a professional` (enquiry form, same pattern as /advertise) / `See how scoped sharing works` · **Event:** `professional_application_submitted`
- **SEO title:** `For investment professionals — meet prepared clients | PesaRoute` · **Meta:** `CMA-licensed advisers, tax professionals, SACCO specialists and land lawyers: meet Kenyan clients who've already done the homework. Verified listings, scoped data, no lead spam.`

---

## Rollout priority (by intent volume × product strength)
1. `/mmf` 2. `/land` 3. `/start` 4. `/first-salary` 5. `/treasury-bills` 6. `/sacco` 7. `/diaspora` 8. `/chama` 9. `/global-investing` 10. `/professionals` (pairs with existing `/advertise`).

## Shared engineering notes (for the implementation prompt)
One `MarketingShell` + section components (TrustStrip, AmountPicker, FaqBlock w/ schema, SimShot, SegmentCard) so all ten pages assemble from the same kit; server components with client islands (metadata-capable); every page in sitemap; canonical self; conversion events named above; ad-platform landing quality: fast LCP (text-first heroes), no layout shift, visible privacy pledge.
