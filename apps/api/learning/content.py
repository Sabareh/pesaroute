# ruff: noqa: E501
from datetime import timedelta
from typing import Any

from django.utils import timezone

EDUCATIONAL_DISCLAIMER = (
    "Educational information only. PesaRoute does not hold money, execute investments, promise returns, "
    "or ask for M-Pesa PINs, bank passwords, broker credentials, or MMF credentials. Verify current details "
    "with official sources and licensed professionals where needed."
)

BANNED_LEARNING_PHRASES = (
    "guaranteed return",
    "best investment",
    "recommended allocation",
    "risk-free",
    "buy now",
    "invest here now",
)

ALLOWED_RED_FLAG_CONTEXTS = (
    "guaranteed returns are a red flag",
    "guaranteed high returns are dangerous",
)

PLACEHOLDER_MARKERS = (
    "Educational content:",
    "Learn first, compare clearly, understand risks and liquidity",
    "This lesson is educational only. Compare risks, costs, liquidity",
    "Use official source links where available, compare risks and liquidity",
)

SOURCE_CATALOG: dict[str, dict[str, str]] = {
    "cbk_treasury_bills": {
        "title": "Treasury Bills",
        "organization": "Central Bank of Kenya",
        "source_type": "government",
        "url": "https://www.centralbank.go.ke/securities/treasury-bills/",
        "notes": "Official CBK education page for Treasury bills, tenors, auction process, and minimum face value.",
        "reliability_level": "official",
    },
    "cbk_securities": {
        "title": "Government Securities",
        "organization": "Central Bank of Kenya",
        "source_type": "government",
        "url": "https://www.centralbank.go.ke/securities/",
        "notes": "Official CBK overview of Treasury bills, bonds, DhowCSD, and government securities access.",
        "reliability_level": "official",
    },
    "cbk_treasury_bonds": {
        "title": "Treasury Bonds",
        "organization": "Central Bank of Kenya",
        "source_type": "government",
        "url": "https://www.centralbank.go.ke/securities/treasury-bonds/",
        "notes": "Official CBK education page for Treasury bonds, coupons, auctions, and maturity concepts.",
        "reliability_level": "official",
    },
    "dhowcsd": {
        "title": "DhowCSD",
        "organization": "Central Bank of Kenya",
        "source_type": "government",
        "url": "https://dhowcsd.centralbank.go.ke/",
        "notes": "Official DhowCSD investor portal for Kenyan government securities access.",
        "reliability_level": "official",
    },
    "cma_licensees": {
        "title": "Licensees and Market Players",
        "organization": "Capital Markets Authority Kenya",
        "source_type": "regulator",
        "url": "https://licensees.cma.or.ke/",
        "notes": "Official CMA register for approved capital-market intermediaries and market players.",
        "reliability_level": "official",
    },
    "cma_approved_cis": {
        "title": "Approved Collective Investment Schemes",
        "organization": "Capital Markets Authority Kenya",
        "source_type": "regulator",
        "url": "https://licensees.cma.or.ke/licenses/15/",
        "notes": "Official CMA list of approved collective investment schemes and unit-trust schemes.",
        "reliability_level": "official",
    },
    "cma_investor_education": {
        "title": "Capital Markets Investor Education Handbook",
        "organization": "Capital Markets Authority Kenya",
        "source_type": "regulator",
        "url": "https://handbook.cma.or.ke/",
        "notes": "CMA investor education material for capital markets, intermediaries, and investor protection.",
        "reliability_level": "official",
    },
    "cma_cis_regulations": {
        "title": "Collective Investment Schemes Regulations",
        "organization": "Capital Markets Authority Kenya",
        "source_type": "regulator",
        "url": "https://www.cma.or.ke/regulatory-framework/",
        "notes": "CMA regulatory framework covering collective investment schemes and the documents that govern them.",
        "reliability_level": "official",
    },
    "cma_cis_documents": {
        "title": "Collective Investment Scheme Disclosure Checklists",
        "organization": "Capital Markets Authority Kenya",
        "source_type": "regulator",
        "url": "https://www.cma.or.ke/downloads/",
        "notes": "CMA publication area for collective-investment-scheme information memorandum, trust deed, and key-investor-information requirements.",
        "reliability_level": "official",
    },
    "cytonn_mmf_explainer": {
        "title": "Investing in Money Market Funds",
        "organization": "Cytonn Investments",
        "source_type": "provider",
        "url": "https://cytonn.com/blog/article/investing-in-money-2",
        "notes": "Provider explainer used for examples of MMF participants and commonly discussed underlying instruments. Verify all provider-specific details independently.",
        "reliability_level": "provider",
    },
    "icea_lion_mmf_explainer": {
        "title": "Money Market Fund",
        "organization": "ICEA LION",
        "source_type": "provider",
        "url": "https://icealion.co.ke/money-market-fund",
        "notes": "Provider explainer used for examples of MMF product features. Verify all provider-specific details independently.",
        "reliability_level": "provider",
    },
    "jubilee_mmf_explainer": {
        "title": "How Money Market Funds Work in Kenya",
        "organization": "Jubilee Insurance Kenya",
        "source_type": "provider",
        "url": "https://jubileeinsurance.com/ke/blog/how-money-market-funds-work-in-kenya/",
        "notes": "Provider explainer used for examples of yield, access, and factsheet questions. Verify all provider-specific details independently.",
        "reliability_level": "provider",
    },
    "nse_faqs": {
        "title": "Nairobi Securities Exchange FAQs",
        "organization": "Nairobi Securities Exchange",
        "source_type": "exchange",
        "url": "https://www.nse.co.ke/faqs/",
        "notes": "NSE public education and market participation information.",
        "reliability_level": "official",
    },
    "nse_trading_participants": {
        "title": "List of Trading Participants",
        "organization": "Nairobi Securities Exchange",
        "source_type": "exchange",
        "url": "https://www.nse.co.ke/list-of-trading-participants/",
        "notes": "NSE list of trading participants users can verify before opening market accounts.",
        "reliability_level": "official",
    },
    "cdsc_account_opening": {
        "title": "CDS Account Opening and Maintenance",
        "organization": "Central Depository & Settlement Corporation",
        "source_type": "regulator",
        "url": "https://cdsckenya.com/account-opening/",
        "notes": "CDSC account-opening reference for CDS accounts and central depository agents.",
        "reliability_level": "official",
    },
    "sasra_licensed_dt": {
        "title": "Licensed Deposit Taking SACCOs",
        "organization": "Sacco Societies Regulatory Authority",
        "source_type": "regulator",
        "url": "https://www.sasra.go.ke/licensed-dt-saccos/",
        "notes": "SASRA list and warning to verify a SACCO before financial transactions.",
        "reliability_level": "official",
    },
    "sasra_regulated_saccos": {
        "title": "Regulated SACCOs",
        "organization": "Sacco Societies Regulatory Authority",
        "source_type": "regulator",
        "url": "https://www.sasra.go.ke/regulated-saccos/",
        "notes": "SASRA portal for regulated deposit-taking and non-withdrawable deposit-taking SACCO lists.",
        "reliability_level": "official",
    },
    "rba_service_providers": {
        "title": "Registered Service Providers",
        "organization": "Retirement Benefits Authority",
        "source_type": "regulator",
        "url": "https://www.rba.go.ke/rba-publishes-list-of-registered-service-providers-in-the-retirement-benefits-industry/",
        "notes": "RBA public reference for registered retirement-benefits service providers.",
        "reliability_level": "official",
    },
    "ira_entities_registry": {
        "title": "Licensed Entities",
        "organization": "Insurance Regulatory Authority Kenya",
        "source_type": "regulator",
        "url": "https://ira.go.ke/entities-registry/",
        "notes": "IRA public registry for licensed insurance-sector entities.",
        "reliability_level": "official",
    },
    "kra_withholding_tax": {
        "title": "Withholding Tax",
        "organization": "Kenya Revenue Authority",
        "source_type": "government",
        "url": "https://www.kra.go.ke/individual/filing-paying/types-of-taxes/individual-withholding-tax",
        "notes": "KRA public education reference for withholding tax concepts. PesaRoute does not give tax advice.",
        "reliability_level": "official",
    },
    "kra_capital_gains_tax": {
        "title": "Capital Gains Tax",
        "organization": "Kenya Revenue Authority",
        "source_type": "government",
        "url": "https://www.kra.go.ke/individual/filing-paying/types-of-taxes/capital-gains-tax",
        "notes": "KRA public education reference for capital gains tax concepts. PesaRoute does not give tax advice.",
        "reliability_level": "official",
    },
    "ardhisasa": {
        "title": "Ardhisasa",
        "organization": "Ministry of Lands and Physical Planning",
        "source_type": "government",
        "url": "https://ardhisasa.lands.go.ke/",
        "notes": "Official Kenyan digital platform for land information and land-service interactions.",
        "reliability_level": "official",
    },
    "national_land_commission": {
        "title": "National Land Commission",
        "organization": "National Land Commission",
        "source_type": "government",
        "url": "https://landcommission.go.ke/",
        "notes": "Public land commission reference for public-land oversight and land-governance context.",
        "reliability_level": "official",
    },
    "pesaroute_editorial": {
        "title": "PesaRoute Editorial Literacy Standard",
        "organization": "PesaRoute",
        "source_type": "editorial",
        "url": "",
        "notes": "Internal education standard: explain risk, liquidity, verification, privacy, and no execution.",
        "reliability_level": "editorial",
    },
}


def is_generic_placeholder(text: str | None) -> bool:
    if not text:
        return False
    return any(marker.lower() in text.lower() for marker in PLACEHOLDER_MARKERS)


def flatten_structured_content(blocks: list[dict[str, Any]] | None) -> str:
    if not blocks:
        return ""
    parts: list[str] = []
    for block in blocks:
        for key in (
            "text",
            "title",
            "term",
            "alt",
            "caption",
            "credit",
            "amount",
            "result",
            "question",
            "cta_label",
        ):
            value = block.get(key)
            if value:
                parts.append(str(value))
        for item in block.get("items", []) or []:
            parts.append(str(item))
        for step in block.get("steps", []) or []:
            parts.append(str(step))
        for assumption in block.get("assumptions", []) or []:
            parts.append(str(assumption))
        for row in block.get("rows", []) or []:
            parts.extend(str(cell) for cell in row)
    return " ".join(parts)


def find_banned_learning_phrase(*values: str) -> str | None:
    text = " ".join(value or "" for value in values).lower()
    for allowed_context in ALLOWED_RED_FLAG_CONTEXTS:
        text = text.replace(allowed_context, "")
    for phrase in BANNED_LEARNING_PHRASES:
        if phrase in text:
            return phrase
    return None


def has_disclaimer_block(blocks: list[dict[str, Any]] | None) -> bool:
    return any(block.get("type") == "disclaimer" and block.get("text") for block in blocks or [])


def _body_from_blocks(blocks: list[dict[str, Any]]) -> str:
    paragraphs: list[str] = []
    for block in blocks:
        block_type = block.get("type")
        if block_type in {
            "heading",
            "paragraph",
            "hook",
            "key_concept",
            "key_takeaway",
            "caution",
            "source_note",
            "disclaimer",
            "callout",
            "premium_extension",
        }:
            text = block.get("text")
            if text:
                paragraphs.append(str(text))
        elif block_type == "hero_image":
            alt = block.get("alt")
            caption = block.get("caption")
            if alt or caption:
                paragraphs.append(f"Image: {caption or alt}")
        elif block_type == "scenario":
            paragraphs.append(f"{block.get('title')}: {block.get('text')}")
        elif block_type == "definition":
            paragraphs.append(f"{block.get('term')}: {block.get('text')}")
        elif block_type == "worked_example":
            steps = "; ".join(str(step) for step in block.get("steps", []))
            assumptions = "; ".join(str(item) for item in block.get("assumptions", []))
            pieces = [
                str(block.get("title", "Worked example")),
                str(block.get("text", "")),
                f"Amount: {block.get('amount')}" if block.get("amount") else "",
                f"Steps: {steps}" if steps else "",
                f"Result: {block.get('result')}" if block.get("result") else "",
                f"Assumptions: {assumptions}" if assumptions else "",
            ]
            paragraphs.append(" ".join(piece for piece in pieces if piece))
        elif block_type == "checklist":
            items = "; ".join(str(item) for item in block.get("items", []))
            paragraphs.append(f"{block.get('title', 'Checklist')}: {items}")
        elif block_type == "decision_check":
            items = "; ".join(str(item) for item in block.get("items", []))
            paragraphs.append(f"{block.get('title', 'Decision check')}: {items}")
        elif block_type == "quiz_prompt":
            paragraphs.append(f"{block.get('question', 'Practice question')}: {block.get('text', '')}")
        elif block_type in {"simulator_cta", "journal_prompt", "professional_review_cta"}:
            paragraphs.append(f"{block.get('title', block_type.replace('_', ' '))}: {block.get('text', '')}")
        elif block_type == "comparison_table":
            rows = [" | ".join(str(cell) for cell in row) for row in block.get("rows", [])]
            if rows:
                paragraphs.append(f"{block.get('title', 'Comparison')}: {'; '.join(rows)}")
    return "\n\n".join(paragraph for paragraph in paragraphs if paragraph and paragraph != "None")


def body_from_structured_content(blocks: list[dict[str, Any]]) -> str:
    return _body_from_blocks(blocks)


def _profile_for_lesson(title: str, track_title: str) -> dict[str, Any]:
    text = f"{title} {track_title}".lower()
    default_sources = ["pesaroute_editorial"]

    if track_title == "Money Foundations":
        foundation_profiles = {
            "Emergency fund basics": {
                "summary": "Learn what an emergency fund protects, how to size it as a range, and how to keep it accessible.",
                "intro": "An emergency fund is a resilience tool, not a badge. It helps you handle an essential surprise without selling long-term money, borrowing under pressure, or accepting an unsafe offer.",
                "scenario_title": "The income-gap scenario",
                "scenario": "If your income arrives late while rent and food still need to be covered, an accessible buffer gives you time to respond without turning a short-term shock into expensive debt.",
                "definition": (
                    "Emergency fund",
                    "Accessible money reserved for essential, unexpected needs and income gaps.",
                ),
                "checklist": [
                    "Start with a realistic range rather than a perfect target.",
                    "Base the range on essential costs and income reliability.",
                    "Keep access simple and separate from long-term money.",
                    "Rebuild the buffer after using it.",
                ],
                "caution": "An emergency fund is not useful if the access rules are unclear when the emergency arrives.",
                "takeaway": "Build breathing room before asking your money to take more risk.",
            },
            "Start with the job your money must do": {
                "summary": "Turn a vague wish to invest into a specific goal, deadline, access need, and decision rule.",
                "intro": "Money is easier to manage when every shilling has a job. Before comparing products, name what the money is for, when it may be needed, and what must remain protected.",
                "scenario_title": "The school-fee decision",
                "scenario": "You have money left after payday and want to invest it. School fees are due in four months, so your first decision is not which product has the highest return; it is which amount must stay available and by when.",
                "definition": ("Goal horizon", "The date or time window when money must be available for its purpose."),
                "checklist": [
                    "Name the purpose in one sentence.",
                    "Write the earliest date the money may be needed.",
                    "Separate essential money from learning money.",
                    "Choose a decision rule you can follow when a pitch becomes exciting.",
                ],
                "caution": "A product can be attractive and still be wrong for the job your money must do.",
                "takeaway": "Purpose and timing come before product choice.",
            },
            "Build a buffer before you invest": {
                "summary": "Build a practical emergency buffer that reduces pressure to sell, borrow, or accept unsafe offers.",
                "intro": "An emergency buffer is not about reaching a perfect number. It is about creating enough breathing room for a delayed payment, a medical need, a repair, or a difficult month without forcing a rushed investment decision.",
                "scenario_title": "The broken phone scenario",
                "scenario": "You put all your spare cash into a route that takes time to withdraw from. When your phone breaks and you need money this week, you see why you should protect an accessible buffer before locking money away.",
                "definition": (
                    "Emergency buffer",
                    "Money kept accessible for an unexpected essential need, separate from money intended for longer goals.",
                ),
                "checklist": [
                    "List the essential costs you would still need to cover in a difficult month.",
                    "Keep the buffer separate from long-term or locked money.",
                    "Check the actual access process, not just the word 'liquid'.",
                    "Review the buffer after income, rent, family support, or debt changes.",
                ],
                "caution": "A return is not useful if accessing it in an emergency is slow, uncertain, or expensive.",
                "takeaway": "Stability is a financial asset. Build access before chasing growth.",
            },
            "Match the timeline to the product": {
                "summary": "Use time and access as a first filter before you compare rates, returns, or brands.",
                "intro": "The same amount can be suitable for one route and unsuitable for another depending on when it is needed. A good match respects the deadline, withdrawal process, settlement time, and the cost of changing your mind.",
                "scenario_title": "The three timelines",
                "scenario": "You have three pots: rent due next month, a goal in nine months, and money you can leave for several years. Treating all three as one decision creates avoidable risk, so give each one its own access rule.",
                "definition": (
                    "Liquidity",
                    "How quickly and predictably you can access money, including the time, conditions, and cost of getting it back.",
                ),
                "checklist": [
                    "Write the earliest realistic date the money may be needed.",
                    "Ask for cut-off times, settlement times, and withdrawal conditions.",
                    "Leave a margin for delays instead of planning to the exact deadline.",
                    "Compare access risk before comparing projected return.",
                ],
                "caution": "'Easy to withdraw' is not a complete answer. Ask how, when, and at what cost.",
                "takeaway": "Match the money's timeline to the route's real access conditions.",
            },
            "Risk is more than losing money": {
                "summary": "Recognize loss, delay, fees, inflation, provider, and concentration risk in everyday money decisions.",
                "intro": "Risk is the chance that reality is worse than the plan. That can mean losing money, receiving less than expected, waiting longer than expected, paying hidden costs, or relying too heavily on one provider or asset.",
                "scenario_title": "The four ways a plan can fail",
                "scenario": "A product does not lose value, but a provider delays access, fees reduce the outcome, and inflation weakens what the money can buy. A useful risk review names each failure mode before celebrating the headline return.",
                "definition": (
                    "Downside",
                    "Any outcome that makes the decision less useful for your goal, including loss, delay, cost, or reduced purchasing power.",
                ),
                "checklist": [
                    "Ask what could reduce the amount you receive.",
                    "Ask what could delay access.",
                    "Identify provider, documentation, and concentration risk.",
                    "Decide which downside you can tolerate before you proceed.",
                ],
                "caution": "No-risk language is usually a reason to ask better questions, not a reason to stop thinking.",
                "takeaway": "A complete risk review covers money, time, cost, provider, and purchasing power.",
            },
            "Money decision scenario lab": {
                "summary": "Practice sorting a short-term need, a buffer, and a longer-term goal before comparing any product.",
                "intro": "A good money decision is often a sequence, not one product choice. In this scenario, separate what must remain available from what can wait, then test how a delay, fee, or surprise expense changes the plan.",
                "scenario_title": "The three-pot decision",
                "scenario": "You have spare money, school fees due in two months, an incomplete emergency buffer, and a longer-term goal. Use the simulator to compare what changes when you protect access first instead of committing every shilling at once.",
                "definition": (
                    "Decision sequence",
                    "The order in which you protect essential access, check downside, and only then compare suitable options.",
                ),
                "checklist": [
                    "Separate money needed soon from money that can wait.",
                    "Protect or rebuild the emergency buffer before adding new risk.",
                    "Test a delay, fee, or income shock in the scenario.",
                    "Write down which condition would make you pause or revise the plan.",
                ],
                "caution": "A scenario can clarify trade-offs, but it cannot predict your outcome or replace verified product terms.",
                "takeaway": "Use practice to test your assumptions before any money moves.",
            },
            "Return, fees, and the number you actually keep": {
                "summary": "Read return claims critically and compare the net outcome after fees, taxes, and time.",
                "intro": "A displayed rate is a starting point, not the amount that automatically reaches you. Learn to separate a projection from a promise, then subtract the costs and account for the time your money is unavailable.",
                "scenario_title": "The headline-rate comparison",
                "scenario": "Two routes advertise similar returns. One has an entry fee and slower access; the other has clearer net reporting but a different timeline. The better question is what you keep, when you get it, and what assumptions could change.",
                "definition": (
                    "Net outcome",
                    "The amount or result left after applicable fees, taxes, timing, and other stated costs.",
                ),
                "checklist": [
                    "Ask whether the number is gross, net, historical, projected, or guaranteed.",
                    "List entry, management, exit, transfer, and other charges.",
                    "Ask how tax is handled and what source confirms it.",
                    "Compare like-for-like timelines and assumptions.",
                ],
                "caution": "A high headline number can hide costs, changing rates, or an access trade-off.",
                "takeaway": "Compare the net outcome and the assumptions, not the loudest percentage.",
            },
            "Verify the provider before you trust the pitch": {
                "summary": "Build a repeatable provider check using independent records, documents, and a pause before payment.",
                "intro": "Trust should be earned by evidence. Before sharing money or sensitive information, check who operates the product, who oversees them where applicable, what documents explain the route, and whether the story survives independent verification.",
                "scenario_title": "The WhatsApp referral",
                "scenario": "A friend forwards you a confident pitch with a logo, screenshots, and a deadline. Save the message, find the provider through an independent source, ask for written fees and withdrawal terms, and refuse PINs or passwords.",
                "definition": (
                    "Independent verification",
                    "Checking important claims through a source you found yourself rather than relying only on the person making the offer.",
                ),
                "checklist": [
                    "Record the provider's exact legal name and contact details.",
                    "Check official or public regulator information where applicable.",
                    "Read the fees, withdrawal, complaints, and risk documents.",
                    "Refuse PINs, passwords, OTPs, remote access, and pressure to pay immediately.",
                ],
                "caution": "A polished brand, referral, or screenshot is not proof of safety.",
                "takeaway": "Verify the provider and the terms independently before you trust the pitch.",
            },
            "Make a decision you can explain": {
                "summary": "Finish with a one-page decision note that makes your goal, assumptions, risks, and pause rule visible.",
                "intro": "A decision is stronger when you can explain it calmly to your future self. This final checkpoint turns the course into a reusable habit: goal, timeline, access need, downside, costs, provider evidence, and the reason you are waiting or proceeding.",
                "scenario_title": "The one-page money plan",
                "scenario": "Write your plan using a range instead of an exact amount: name the purpose, deadline, access need, what could go wrong, documents you checked, unanswered questions, and the condition that would make you pause.",
                "definition": (
                    "Decision rule",
                    "A pre-written condition that tells you when to proceed, pause, compare again, or ask for help.",
                ),
                "checklist": [
                    "Write the goal, deadline, and amount range.",
                    "Record the access requirement and the main downside.",
                    "List the provider evidence and costs you verified.",
                    "Write one unanswered question and one clear pause rule.",
                ],
                "caution": "A decision note is not a guarantee. It is a way to notice changed facts before you act.",
                "takeaway": "Good money decisions are explainable, reviewable, and allowed to wait.",
            },
        }
        profile = foundation_profiles.get(title)
        if profile:
            return {"difficulty": "beginner", "sources": default_sources, **profile}

    mmf_base = {
        "difficulty": "beginner",
        "sources": ["cma_licensees", "cma_approved_cis", "cma_cis_regulations", "pesaroute_editorial"],
        "summary": "Build the checks you need to understand a Kenyan money market fund before you use it for a short-term goal.",
        "intro": "A money market fund is a pooled investment, not an instant-access wallet or a fixed-return promise. Use the course to connect its structure, return, access rules, and documents to the job your money must do.",
        "scenario_title": "Your short-term money decision",
        "scenario": "You have money that may be needed soon. Before you compare rates, define your deadline, check the fund's access process, and verify who operates the scheme.",
        "definition": (
            "MMF decision check",
            "A short written review of your timeline, access need, costs, provider evidence, and the fund documents you still need to read.",
        ),
        "checklist": [
            "Start with the date you may need the money, not the advertised rate.",
            "Confirm the manager and scheme through CMA records and fund documents.",
            "Read how the fund calculates and presents return, fees, and withdrawal timing.",
            "Keep an accessible buffer outside money with a withdrawal process.",
        ],
        "caution": "A familiar brand or a high headline yield does not remove the need to check current documents and access terms.",
        "takeaway": "You make a stronger MMF decision when you compare the whole process, not a single percentage.",
    }
    mmf_profiles = {
        "What is an MMF?": {
            "summary": "Understand how an MMF pools your money with other investors and why that changes what you need to check.",
            "intro": "When you join an MMF, you buy into a professionally managed pool rather than selecting each deposit, Treasury bill, or commercial paper yourself. Your job is to understand the fund objective, the access rules, and the people responsible for the pool.",
            "scenario_title": "The pooled-money picture",
            "scenario": "You put aside KES 10,000 for a goal later this year. Instead of assuming it sits in a separate account, learn what it means for your money to become part of a unit-trust pool.",
            "definition": (
                "Unit trust",
                "A collective investment scheme where investors pool money and own units in a fund managed according to stated documents.",
            ),
            "takeaway": "You are assessing a fund and its rules, not opening an ordinary savings account.",
        },
        "Why highest yield is not always best": {
            "summary": "Compare a quoted MMF yield with access, consistency, costs, and the assumptions behind the number.",
            "intro": "A yield can help you compare funds, but it is not the full outcome. You need to know whether it is current or historical, how it is presented, what charges and tax questions remain, and whether the fund fits your deadline.",
            "scenario_title": "The two-rate screenshot",
            "scenario": "Two screenshots show different yields. Before choosing either, ask what period each uses, whether the number is annualized, what costs apply, and how quickly you could access the money.",
            "definition": (
                "Annualized yield",
                "A way of expressing a return over a year; it is not a promise that the same result will continue.",
            ),
            "checklist": [
                "Check the date and period behind the quoted yield.",
                "Ask whether the figure is gross or net of stated charges.",
                "Compare the same measurement across funds.",
                "Put access and provider verification beside the yield in your notes.",
            ],
            "caution": "A changing market can change a fund's yield, so do not treat today's figure as a guaranteed future result.",
            "takeaway": "The useful comparison is yield plus evidence, costs, and access - not yield alone.",
        },
        "Fees, withdrawal time, and regulation": {
            "summary": "Learn the three checks that protect your timeline: costs, the real withdrawal path, and regulatory evidence.",
            "intro": "An MMF can look suitable until a fee, a processing cut-off, or a missing document changes the result. Write down what it costs, how a withdrawal request moves from request to payment, and what you can independently verify.",
            "scenario_title": "The school-fee deadline",
            "scenario": "School fees are due on Monday, but the fund has a request process and a stated settlement timeline. You need a buffer before the deadline, not a plan that assumes payment will be instant.",
            "definition": (
                "Settlement timeline",
                "The expected period between a valid withdrawal request and the money reaching your nominated destination, subject to the fund's terms.",
            ),
            "takeaway": "Your access plan needs the written withdrawal timeline, not a vague promise that money is liquid.",
        },
        "MMF simulator practice": {
            "summary": "Use a simple scenario to see how return, a withdrawal delay, and a cash need can change an MMF plan.",
            "intro": "A simulator helps you test a decision without treating an estimate as a promise. Change the amount range, expected access date, and yield assumption, then observe which condition makes the plan uncomfortable.",
            "scenario_title": "The unexpected expense",
            "scenario": "You set aside money for a six-month goal, then a repair arrives earlier than expected. Test whether the withdrawal timeline still works and what cash you would keep outside the fund.",
            "definition": (
                "Assumption",
                "A value or condition you use for planning that can change and should not be mistaken for a guaranteed outcome.",
            ),
            "takeaway": "A useful simulation reveals the cash buffer and timing you need before you rely on a fund.",
        },
        "Journal prompt: Why am I choosing an MMF?": {
            "summary": "Write why this MMF route fits your goal, what you verified, and the condition that would make you pause.",
            "intro": "A private note turns a vague intention into a decision you can revisit. Keep the goal, access date, provider evidence, unanswered questions, and pause rule together before any money moves.",
            "scenario_title": "Your one-page MMF note",
            "scenario": "You are considering an MMF for a planned expense. Write what the money is for, when you need it, what the factsheet says, and the date by which you would request withdrawal.",
            "definition": (
                "Pause rule",
                "A condition you write in advance that tells you to wait, verify again, or change the plan.",
            ),
            "takeaway": "Your written reason and pause rule are more useful than a rushed decision based on a rate.",
        },
        "Your money becomes units in a pooled fund": {
            "summary": "See how your contribution becomes units in a shared MMF portfolio and why the fund documents matter.",
            "intro": "Your contribution joins money from many investors. The fund manager follows the scheme's stated objective, while your ownership is represented through units and records rather than a separate pile of cash.",
            "scenario_title": "From top-up to units",
            "scenario": "You make a top-up after payday. Follow the learning path from contribution to units, then list the statement or confirmation you would expect to receive.",
            "definition": (
                "Unit holder",
                "An investor whose interest in a collective investment scheme is represented by units.",
            ),
            "takeaway": "You should know what proves your ownership and where the governing fund documents are available.",
        },
        "Who does what: manager, trustee, custodian, and auditor": {
            "sources": [
                "cma_licensees",
                "cma_approved_cis",
                "cma_cis_regulations",
                "cytonn_mmf_explainer",
                "pesaroute_editorial",
            ],
            "summary": "Understand the separate roles that operate and oversee an MMF so you know which name to verify.",
            "intro": "A well-described MMF does not depend on one person doing everything. The manager invests according to the mandate, while trustee, custodian, and auditor roles add oversight, safekeeping, and review.",
            "scenario_title": "The provider-name check",
            "scenario": "A sales message gives you one company name. Before relying on it, find the fund manager, the scheme, the trustee or custodian information, and the documents that explain the roles.",
            "definition": (
                "Custodian",
                "The institution appointed to hold or safeguard scheme assets under the fund's governing arrangements.",
            ),
            "checklist": [
                "Record the exact legal name of the manager and scheme.",
                "Find the trustee and custodian in the fund documents.",
                "Check the applicable names in CMA's public register.",
                "Save the information memorandum or factsheet date in your notes.",
            ],
            "takeaway": "Separate roles give you more evidence to check; they do not remove every investment risk.",
        },
        "What an MMF may hold": {
            "sources": [
                "cma_cis_documents",
                "cytonn_mmf_explainer",
                "icea_lion_mmf_explainer",
                "jubilee_mmf_explainer",
                "pesaroute_editorial",
            ],
            "summary": "Recognize the short-term instruments commonly used by Kenyan MMFs and the risks each can still carry.",
            "intro": "MMFs may use instruments such as Treasury bills, fixed deposits, call deposits, commercial paper, and short-term bonds, depending on the fund mandate. Learn the role each can play without assuming all funds hold the same mix.",
            "scenario_title": "Read the portfolio clues",
            "scenario": "You open a factsheet that lists several instruments. Instead of jumping to the return, identify which holdings are government, bank, or corporate exposures and what that could mean for risk and access.",
            "definition": (
                "Commercial paper",
                "Short-term borrowing issued by a company, which carries issuer and repayment risk.",
            ),
            "takeaway": "The label MMF is only the start; the portfolio and mandate tell you what you are actually exposed to.",
        },
        "How daily returns and annualized yield work": {
            "sources": ["cma_cis_documents", "jubilee_mmf_explainer", "pesaroute_editorial"],
            "summary": "Separate a fund's day-to-day accrual from an annualized yield so you do not mistake an illustration for a promise.",
            "intro": "A fund can calculate returns daily while public yield figures summarize performance over a period. You need to ask how the figure is measured, whether it changes, and which statement or factsheet confirms the method.",
            "scenario_title": "The daily-return claim",
            "scenario": "A provider says your money earns daily. Translate that into questions: how is the yield shown, when is it updated, what fees are reflected, and what could make tomorrow's result different?",
            "definition": (
                "Accrual",
                "Income recognized as it is earned under the fund's method, before you assume a fixed final result.",
            ),
            "takeaway": "Daily calculation and annualized presentation do not make a return fixed or guaranteed.",
        },
        "Why an MMF return is not a fixed promise": {
            "summary": "Identify the market, portfolio, fee, and timing factors that can make an MMF result change.",
            "intro": "MMFs aim for relatively stable short-term income, but they remain investments. Interest-rate conditions, portfolio holdings, charges, tax treatment, and the period you stay invested can change what you receive.",
            "scenario_title": "The rate-change month",
            "scenario": "You see a yield fall after a month of changing market conditions. Instead of reacting to one number, compare the updated factsheet, your deadline, and the reason the money is in the fund.",
            "definition": (
                "Variable return",
                "A return that can change because the underlying investments, costs, market conditions, or time period change.",
            ),
            "caution": "Low risk is not the same as no risk, and a past rate is not a commitment for the next period.",
            "takeaway": "Plan with a range and review the facts, rather than building a goal on a promised rate.",
        },
        "Start with your cash deadline": {
            "summary": "Choose the right MMF questions by starting with the earliest date you may need the cash.",
            "intro": "The correct fund comparison starts with time. A planned expense, an emergency reserve, and money that can wait all need different access margins before yield enters the conversation.",
            "scenario_title": "Three dates, one balance",
            "scenario": "Your balance could cover rent next month, school fees in three months, and a longer goal. Split the dates first, then decide which amount could reasonably follow an MMF withdrawal process.",
            "definition": (
                "Access margin",
                "Extra time or cash you keep so a delay does not cause you to miss an essential deadline.",
            ),
            "takeaway": "Your deadline decides how much liquidity you need; the fund's rate does not.",
        },
        "Read a factsheet without chasing the headline": {
            "sources": ["cma_cis_documents", "jubilee_mmf_explainer", "pesaroute_editorial"],
            "summary": "Use a factsheet to check the reporting date, yield method, holdings, charges, and documents behind an MMF claim.",
            "intro": "A factsheet is useful only when you read beyond the biggest percentage. Locate its date, fund objective, portfolio information, yield or performance method, fees, and the route to fuller scheme documents.",
            "scenario_title": "The one-page factsheet",
            "scenario": "You receive a factsheet in a WhatsApp group. Before forwarding it or acting on it, confirm the date, source, legal fund name, and whether the document links to current terms.",
            "definition": (
                "Factsheet",
                "A periodic fund summary that may describe performance, holdings, fees, and other information; always check its date and scope.",
            ),
            "takeaway": "A factsheet should give you questions and evidence, not replace your comparison process.",
        },
        "Fees, tax questions, and the net amount": {
            "summary": "Turn a headline yield into a net-outcome question by listing charges, tax questions, and timing assumptions.",
            "intro": "The number you care about is not only the advertised return. You need a plain-language list of stated fees, applicable tax questions, the calculation period, and the amount you could realistically access when needed.",
            "scenario_title": "The net-outcome worksheet",
            "scenario": "A rate looks attractive until you notice a charge or a tax question that is not explained in the same place. Build a comparison note with blank spaces for facts you still need to confirm.",
            "definition": (
                "Net outcome",
                "What remains after stated charges, applicable taxes, and the actual timing of your plan are considered.",
            ),
            "caution": "Tax treatment and fees can change, so use current official and provider documents rather than a social-media summary.",
            "takeaway": "A transparent comparison keeps costs and tax questions visible beside the rate.",
        },
        "Withdrawal rules, cut-off times, and access": {
            "sources": ["cma_cis_documents", "icea_lion_mmf_explainer", "jubilee_mmf_explainer", "pesaroute_editorial"],
            "summary": "Map the practical withdrawal path so you can plan for processing time instead of assuming instant cash.",
            "intro": "An MMF withdrawal usually involves a valid request, a cut-off time, processing, and payment to a nominated destination. The exact timing and requirements are fund-specific, so read the current terms before treating the money as emergency cash.",
            "scenario_title": "Friday request, Monday need",
            "scenario": "You submit a request late on Friday for money you need early Monday. Use the fund's published timeline to decide whether you need a separate cash buffer or an earlier request date.",
            "definition": (
                "Cut-off time",
                "The stated time by which a request may need to be received for processing under a fund's timetable.",
            ),
            "takeaway": "Liquidity means a documented process and timeline, not the assumption that money arrives immediately.",
        },
        "Verify the manager, scheme, and documents": {
            "summary": "Use the CMA register and the fund's documents to independently verify the names and terms behind an MMF offer.",
            "intro": "A provider page can help you learn, but independent verification reduces reliance on a pitch. Use CMA's market-player register, the approved scheme information, and current fund documents to check the exact names you are considering.",
            "scenario_title": "The independent check",
            "scenario": "A link arrives with a logo and a payment instruction. Pause, search the legal names yourself, find the documents, and refuse any request for a PIN, password, OTP, or urgent transfer.",
            "definition": (
                "Information memorandum",
                "A scheme document that explains key information about a collective investment scheme, its objectives, risks, and terms.",
            ),
            "takeaway": "Independent records and written terms are stronger evidence than a referral, screenshot, or countdown timer.",
        },
        "Separate emergency cash from goal money": {
            "summary": "Decide what must stay immediately available before you use an MMF for a planned short-term goal.",
            "intro": "An MMF can be part of a short-term cash plan, but it should not erase your emergency access. Separate essential same-day money from money that can follow a documented withdrawal process.",
            "scenario_title": "The two-bucket reset",
            "scenario": "You have one balance for emergencies and an annual bill. Make two buckets: cash you can use immediately and money that can earn a variable return while waiting for the planned date.",
            "definition": (
                "Emergency cash",
                "Money you can access quickly for essential surprises without relying on a fund's withdrawal processing timeline.",
            ),
            "takeaway": "A clear cash buffer lets you use a short-term investment without turning every surprise into a withdrawal emergency.",
        },
        "Plan around school fees, rent, and business cash flow": {
            "summary": "Build a cash calendar that places essential dates ahead of an MMF withdrawal request.",
            "intro": "Short-term goals become safer when you put dates on a calendar. List school fees, rent, stock purchases, supplier payments, and other essential commitments, then leave time for the fund's stated access process.",
            "scenario_title": "The term-start calendar",
            "scenario": "You are saving for school fees due at the beginning of term. Work backward from the due date and identify when you would need to request withdrawal, plus the cash margin you want outside the fund.",
            "definition": (
                "Cash calendar",
                "A dated view of expected income, essential payments, and access deadlines used to plan liquidity.",
            ),
            "takeaway": "Your plan is stronger when every important payment has an access date before its due date.",
        },
        "Create a top-up rule you can keep": {
            "summary": "Create a realistic, repeatable top-up rule that protects essentials before you add money to an MMF goal.",
            "intro": "Consistency does not mean forcing the same amount every month. You can use a rule based on what remains after essentials, the stage of your buffer, and the deadline for the goal you are funding.",
            "scenario_title": "The uneven-income month",
            "scenario": "Your income varies from month to month. Set a rule such as a range or percentage after essentials, and include the condition that tells you to skip a top-up without guilt.",
            "definition": (
                "Top-up rule",
                "A pre-written method for adding money that includes both a trigger to contribute and a reason to pause.",
            ),
            "takeaway": "A flexible rule you can sustain is more useful than a contribution target that creates pressure.",
        },
        "Use a withdrawal buffer, not a last-minute request": {
            "summary": "Protect a planned payment by requesting funds early enough to absorb the fund's stated processing timeline.",
            "intro": "A cash plan fails when it assumes everything happens on the last possible day. Build a withdrawal buffer around cut-offs, weekends, verification steps, and the fund's published timetable.",
            "scenario_title": "The payment-week buffer",
            "scenario": "You need a lump sum for a known payment. Set the latest safe request date, the backup cash you will retain, and the action you take if the request is delayed.",
            "definition": (
                "Withdrawal buffer",
                "Time and accessible cash reserved to handle processing delays before an important payment is due.",
            ),
            "takeaway": "The safest withdrawal plan works even when the process takes longer than you hoped.",
        },
        "MMF cash-flow scenario lab": {
            "summary": "Practice a Kenyan cash-flow scenario where you balance a goal, a surprise expense, and an MMF withdrawal timeline.",
            "intro": "Use this scenario to test a cash plan instead of chasing a projected result. Change the timing of income, an essential bill, and an unexpected expense, then decide what must remain outside the MMF.",
            "scenario_title": "The family-expense shock",
            "scenario": "You are building school-fee savings when a family medical cost appears. Use the simulator to protect immediate needs first and see how the goal timeline changes.",
            "definition": (
                "Cash-flow shock",
                "An unexpected event that changes the timing or amount of money available for planned expenses.",
            ),
            "takeaway": "Practice helps you protect essential access before you depend on a planned return.",
        },
        "What to review every month": {
            "summary": "Create a monthly MMF review that checks your goal, access timeline, current documents, and changes in the fund information.",
            "intro": "Reviewing an MMF is not about reacting to every small movement. It is about checking whether the fund still matches your deadline, whether the latest factsheet or statement is available, and whether your cash buffer still makes sense.",
            "scenario_title": "The monthly ten-minute check",
            "scenario": "At month end, you open your records. Follow a short routine: update the goal date, read the latest fund communication, note any change you need to verify, and review your withdrawal buffer.",
            "definition": (
                "Review cadence",
                "A regular schedule for checking whether a plan still fits your goal and the available evidence.",
            ),
            "takeaway": "A short, regular review prevents you from discovering a timing problem at the deadline.",
        },
        "When a changing yield should make you ask questions": {
            "summary": "Know when a yield change is a prompt to read current information rather than a reason to panic or chase another fund.",
            "intro": "Yields can move with market conditions and portfolio changes. Your first response should be to check the reporting date, the fund communication, and whether your goal or timeline has changed - not to act on a single screenshot.",
            "scenario_title": "The sudden comparison post",
            "scenario": "A social post says another fund now pays more. Use your comparison note to check dates, methods, fees, access rules, and source documents before you change anything.",
            "definition": (
                "Comparison period",
                "The date range and measurement basis used when two performance figures are compared.",
            ),
            "takeaway": "A changing yield should improve your questions before it changes your plan.",
        },
        "How to read your statement and keep records": {
            "summary": "Use statements and confirmations to track contributions, withdrawals, units, and questions you need answered.",
            "intro": "Your records help you separate facts from memory. Keep contribution confirmations, withdrawal requests, statements, current factsheets, and a short note explaining the goal and expected access date.",
            "scenario_title": "The missing-confirmation check",
            "scenario": "You cannot remember when you last topped up or what process you followed. Build a simple folder or private note that lists transaction references and the document version you relied on.",
            "definition": (
                "Investment record",
                "A confirmation, statement, or document that helps you verify what happened and when.",
            ),
            "takeaway": "Good records make it easier to spot missing information and explain your plan without sharing more than necessary.",
        },
        "Your MMF decision journal": {
            "summary": "Use a private journal to capture your goal, evidence, uncertainty, and pause rule before you change an MMF plan.",
            "intro": "A decision journal is a place to record your reasoning before the outcome is known. It keeps your goal, source links, access assumptions, and unanswered questions visible when a new rate or urgent message appears.",
            "scenario_title": "The review-note prompt",
            "scenario": "Before moving money or changing a plan, write what changed, what source you checked, what you still do not know, and the condition that would make you wait.",
            "definition": (
                "Decision journal",
                "A private record of your reasons, evidence, assumptions, and review triggers.",
            ),
            "takeaway": "Your journal helps you learn from your process rather than judging everything by one outcome.",
        },
        "MMF comparison checkpoint": {
            "summary": "Apply the full MMF comparison method to a realistic choice without treating the exercise as a personal recommendation.",
            "intro": "This final checkpoint asks you to compare deadline, access, yield presentation, fees, documents, and independent verification in one place. The goal is a clear decision process, not a winner chosen for you.",
            "scenario_title": "The complete comparison",
            "scenario": "You have two MMF options and a known expense in a few months. Build a side-by-side note, identify missing evidence, and decide whether you need more information before either option is suitable.",
            "definition": (
                "Decision-ready",
                "Having enough verified information about your goal, access needs, costs, and provider evidence to explain what you will do next.",
            ),
            "takeaway": "A complete comparison is allowed to end with 'wait and verify' when key facts are missing.",
        },
    }
    if title in mmf_profiles:
        return {**mmf_base, **mmf_profiles[title]}

    if "money market fund" in text or "mmf" in text:
        return {
            "difficulty": "beginner",
            "sources": ["cma_investor_education", *default_sources],
            "summary": "Understand how MMFs pool money, why yield changes, and what to check before using one.",
            "intro": (
                "A Money Market Fund pools money from many investors and invests mainly in short-term instruments. "
                "For you, the practical question is not only the displayed yield. It is also withdrawal time, "
                "fees, fund manager status, and whether the money is needed soon."
            ),
            "scenario_title": "First salary example",
            "scenario": (
                "You have KES 8,000 left after rent and transport. Before placing it anywhere, separate emergency cash "
                "from learning money, then compare how quickly the fund can return your money and what fees apply."
            ),
            "definition": ("Liquidity", "How quickly and predictably you can access your money without a large cost."),
            "checklist": [
                "Check the fund manager and trustee details against official or provider documents.",
                "Ask how withdrawals work, including cut-off times and settlement timelines.",
                "Compare net yield after fees instead of chasing the highest headline number.",
                "Keep emergency money separate from money you can leave for longer.",
            ],
            "caution": "A yield shown today can change. Treat it as a learning input, not a fixed promise.",
            "takeaway": "Use MMFs for short-term liquidity education first; compare provider details before committing money.",
        }

    if "treasury bill" in text or "t-bill" in text or "dhowcsd" in text or "treasury bond" in text:
        is_bond = "bond" in text and "bill" not in text
        return {
            "difficulty": "beginner" if not is_bond else "intermediate",
            "sources": ["cbk_treasury_bills", "cbk_securities", *default_sources],
            "summary": (
                "Learn how Kenyan government securities work, including face value, purchase price, auction timing, "
                "maturity, and why liquidity matters."
            ),
            "intro": (
                "Treasury bills are short-term government securities sold at a discount and paid back at face value "
                "at maturity. Treasury bonds are longer-term government securities with coupon payments in most cases. "
                "The key learning step is to separate face value, purchase price, maturity date, tax treatment, and cash needs."
            ),
            "scenario_title": "DhowCSD practice scenario",
            "scenario": (
                "You want to place KES 50,000 in a 91-day bill but may need school-fee money in two months. "
                "This is not only about return: check auction dates, maturity timing, and whether early access is realistic."
            ),
            "definition": ("Face value", "The amount paid back at maturity before any applicable tax or charges."),
            "checklist": [
                "Confirm current minimums, auction dates, and instructions from CBK or DhowCSD.",
                "Know whether you are making a competitive or non-competitive bid.",
                "Calculate purchase price separately from face value.",
                "Avoid using money needed before maturity unless you understand the exit route.",
            ],
            "caution": "A simulator estimate is not an auction result. Actual rates and tax treatment can differ.",
            "takeaway": "Treasury securities require timing discipline: know the date money leaves, the maturity date, and the access risk.",
        }

    if "sacco" in text or "guarantor" in text or "loan multiplier" in text or "share capital" in text:
        return {
            "difficulty": "beginner",
            "sources": ["sasra_licensed_dt", "sasra_regulated_saccos", *default_sources],
            "summary": "Understand SACCO deposits, share capital, guarantor exposure, and status verification.",
            "intro": (
                "A SACCO can help members save, borrow, and build discipline, but the terms matter. Deposits, share capital, "
                "loan eligibility, guarantor rules, and exit timelines do not behave the same way."
            ),
            "scenario_title": "Member decision scenario",
            "scenario": (
                "You are told your contributions can qualify you for a loan three times your deposits. Before joining, "
                "ask how deposits are withdrawn, what share capital means, who regulates the SACCO, and what happens if a borrower defaults."
            ),
            "definition": (
                "Guarantor risk",
                "The risk that you may be called on to support another member's loan obligation.",
            ),
            "checklist": [
                "Verify the SACCO's regulated status on SASRA lists where applicable.",
                "Separate withdrawable deposits from share capital and other locked contributions.",
                "Ask for written loan, guarantor, dividend, and exit rules.",
                "Do not guarantee a loan you cannot afford to support.",
            ],
            "caution": "A dividend history is not a promise. Governance and member obligations matter.",
            "takeaway": "A good SACCO decision starts with rules, regulation status, and exit terms, not only loan access.",
        }

    if "chama" in text:
        return {
            "difficulty": "beginner",
            "sources": default_sources,
            "summary": "Set chama goals, records, approvals, and member risk rules before pooling money.",
            "intro": (
                "A chama is strongest when members agree the purpose before money accumulates. Education comes before buying land, stocks, livestock, "
                "or lending to members because group pressure can hide risk."
            ),
            "scenario_title": "Monthly contribution scenario",
            "scenario": (
                "In your chama, ten members contribute KES 5,000 each month. Before choosing an asset, agree the goal, who approves spending, "
                "how you store minutes, and what happens when a member misses contributions."
            ),
            "definition": (
                "Investment policy",
                "A simple written agreement on what the group can and cannot do with pooled money.",
            ),
            "checklist": [
                "Keep minutes, member balances, approvals, and receipts in one place.",
                "Agree voting thresholds before pressure appears.",
                "Define whether members can borrow from the pool.",
                "Use professional review for land, tax, or complex products.",
            ],
            "caution": "A group can lose money faster when social trust replaces documentation.",
            "takeaway": "For a chama, governance is part of the investment route.",
        }

    if any(keyword in text for keyword in ["share", "dividend", "cds", "nse", "stock", "diversification"]):
        return {
            "difficulty": "beginner",
            "sources": ["cma_investor_education", "nse_faqs", "nse_trading_participants", *default_sources],
            "summary": "Learn shares through ownership, price movement, dividends, CDS accounts, and broker checks.",
            "intro": (
                "Buying a listed share means owning a small part of a listed company. The price can rise or fall, dividends are not automatic, "
                "and the route usually involves a licensed trading participant and a CDS account."
            ),
            "scenario_title": "Hot tip scenario",
            "scenario": (
                "A friend tells you a stock will double quickly. Your safer response is to check the company, broker route, fees, time horizon, "
                "and whether your money can remain invested if the market falls."
            ),
            "definition": (
                "Diversification",
                "Spreading exposure so one company or sector does not decide the whole outcome.",
            ),
            "checklist": [
                "Verify the broker or trading participant before opening an account.",
                "Understand that share prices can fall and dividends may change.",
                "Avoid using rent, school fees, or emergency money for volatile assets.",
                "Write down why you are buying before you buy.",
            ],
            "caution": "Market excitement is not due diligence.",
            "takeaway": "For NSE learning, start with account route, fees, risk, and time horizon before any stock name.",
        }

    if any(keyword in text for keyword in ["global", "etf", "usd", "currency", "platform", "custody"]):
        return {
            "difficulty": "intermediate",
            "sources": ["cma_investor_education", *default_sources],
            "summary": "Compare global exposure with FX cost, platform risk, custody questions, and tax/documentation needs.",
            "intro": (
                "Global stocks and ETFs add currency, platform, custody, tax, and transfer questions. The learning route is to understand the wrapper "
                "and the provider before looking at brand names or social media performance screenshots."
            ),
            "scenario_title": "Diaspora or card-funded account scenario",
            "scenario": (
                "You want to buy a US ETF from Kenya. First list the exchange-rate spread, deposit and withdrawal routes, custody arrangement, "
                "tax forms, and what happens if the platform restricts your account."
            ),
            "definition": (
                "FX risk",
                "The chance that exchange-rate movement changes your outcome when converting between KES and another currency.",
            ),
            "checklist": [
                "Understand the legal provider route and custody arrangement.",
                "Estimate FX spread, transfer fees, platform fees, and withdrawal costs.",
                "Check tax questions before assuming returns are comparable.",
                "Keep emergency money in a more liquid local route.",
            ],
            "caution": "A familiar global brand does not remove platform, tax, or currency risk.",
            "takeaway": "Global investing education starts with route safety and FX math, not screenshots of past performance.",
        }

    if any(keyword in text for keyword in ["land", "title", "survey", "lawyer", "deposit"]):
        return {
            "difficulty": "intermediate",
            "sources": default_sources,
            "summary": "Treat land as a due-diligence process with documents, site checks, legal review, and liquidity risk.",
            "intro": (
                "Land can feel familiar, but it is not automatically simple or liquid. A serious route checks documents, survey details, seller authority, "
                "county issues, physical access, and legal review before any deposit."
            ),
            "scenario_title": "Deposit pressure scenario",
            "scenario": (
                "A seller says the price is available only today. You pause, record the offer, ask for documents, and get independent legal review "
                "instead of sending money under pressure."
            ),
            "definition": (
                "Liquidity risk",
                "The risk that you cannot turn the asset back into cash quickly when you need money.",
            ),
            "checklist": [
                "Do not pay a deposit before independent verification.",
                "Use written documents, site visits, survey checks, and legal review.",
                "Confirm who has authority to sell.",
                "Budget for taxes, legal fees, transfer costs, and time delays.",
            ],
            "caution": "Pressure to pay first and verify later is a red flag.",
            "takeaway": "Land due diligence is a sequence. Skipping steps can be more expensive than waiting.",
        }

    if any(
        keyword in text
        for keyword in ["scam", "pressure", "recruitment", "forex", "crypto bot", "high returns", "deposit"]
    ):
        return {
            "difficulty": "beginner",
            "sources": ["cma_investor_education", *default_sources],
            "summary": "Identify red flags such as urgency, secrecy, recruitment pressure, missing regulator details, and unrealistic promises.",
            "intro": (
                "A suspicious pitch often tries to move faster than your questions. PesaRoute teaches users to slow down, write the pitch down, "
                "check who is regulated, and ask what can go wrong before sending money."
            ),
            "scenario_title": "WhatsApp pitch scenario",
            "scenario": (
                "Someone sends you a screenshot showing large profits and asks for a deposit today. Copy the message into the scam checker, "
                "ask for registration details, and refuse to send PINs, passwords, or money under pressure."
            ),
            "definition": (
                "Red flag",
                "A warning sign that the offer may be unsafe, unclear, or unsuitable for your situation.",
            ),
            "checklist": [
                "Ask who regulates the provider and verify independently.",
                "Reject requests for PINs, passwords, OTPs, or remote-control apps.",
                "Watch for urgency, secrecy, referral rewards, and unclear withdrawal rules.",
                "Talk to a licensed professional where the decision is material.",
            ],
            "caution": "If the pitch punishes you for asking basic questions, stop.",
            "takeaway": "A scam check is not paranoia. It is a normal step before money moves.",
        }

    if "diaspora" in text or "abroad" in text or "behalf" in text:
        return {
            "difficulty": "intermediate",
            "sources": ["cma_investor_education", "cbk_securities", *default_sources],
            "summary": "Verify Kenyan providers from abroad and limit what representatives can do on your behalf.",
            "intro": (
                "Diaspora users often make decisions from far away, which increases document, representative, FX, and verification risk. "
                "The safest learning route is to separate who can advise, who can act, and what proof is required."
            ),
            "scenario_title": "Family representative scenario",
            "scenario": (
                "A relative offers to handle a land or investment transaction for you. Define the documents you need, payment controls, expiry dates, "
                "and independent professional review before granting authority."
            ),
            "definition": (
                "Limited authority",
                "Permission for another person to do a specific task, not open-ended control over money or documents.",
            ),
            "checklist": [
                "Verify provider or professional status from official public lists where possible.",
                "Use scoped, written authority and keep copies of documents.",
                "Avoid sending exact portfolio details until you know why they are needed.",
                "Track FX conversion assumptions separately from product risk.",
            ],
            "caution": "Distance can make pressure harder to see. Slow the decision down.",
            "takeaway": "Diaspora investing needs verification discipline and scoped sharing.",
        }

    if any(keyword in text for keyword in ["farmer", "harvest", "planting", "seasonal", "input costs"]):
        return {
            "difficulty": "beginner",
            "sources": default_sources,
            "summary": "Plan seasonal money by separating household needs, inputs, emergency cash, and longer-term goals.",
            "intro": (
                "Seasonal income can look large on the day it arrives and disappear before the next planting period. The route is to divide it by time, "
                "not by excitement."
            ),
            "scenario_title": "Harvest income scenario",
            "scenario": (
                "After you sell your produce, separate school fees, household costs, inputs for the next season, emergency cash, and only then learning money."
            ),
            "definition": ("Seasonal buffer", "Money kept liquid to cover needs between income cycles."),
            "checklist": [
                "Mark next planting or input dates before choosing any product.",
                "Keep emergency and school-fee money liquid.",
                "Avoid locking money needed before the next harvest.",
                "Record every decision in simple language.",
            ],
            "caution": "A product can be good generally and still wrong for seasonal cash timing.",
            "takeaway": "For farmers, timing and liquidity are as important as return.",
        }

    if any(keyword in text for keyword in ["jua kali", "daily income", "business reinvestment", "weekly plan"]):
        return {
            "difficulty": "beginner",
            "sources": default_sources,
            "summary": "Turn daily income into weekly decisions for stock, rent, emergency money, and learning.",
            "intro": (
                "Daily income needs a simple weekly rhythm because business cash and household cash can mix quickly. The learning route is to protect float, "
                "separate emergency money, and reinvest only after the week is visible."
            ),
            "scenario_title": "Workshop income scenario",
            "scenario": (
                "If you earn different amounts each day, use Sunday evening to count stock money, rent, food, transport, emergency cash, and a small learning amount."
            ),
            "definition": ("Business float", "Money needed to keep the business operating before you count profit."),
            "checklist": [
                "Separate stock or tool money from personal spending.",
                "Keep an emergency amount that is easy to access.",
                "Write down one reinvestment reason before spending on the business.",
                "Avoid expensive debt for wants disguised as business needs.",
            ],
            "caution": "Reinvestment is not any business purchase. It should protect or improve earning ability.",
            "takeaway": "A weekly plan turns irregular income into decisions you can review.",
        }

    if any(keyword in text for keyword in ["salary", "budget", "black tax", "first kes", "payday", "first investment"]):
        return {
            "difficulty": "beginner",
            "sources": default_sources,
            "summary": "Plan first salary money by separating needs, family support, emergency cash, learning money, and pressure.",
            "intro": (
                "The first salary can attract many claims: rent, transport, family support, friends, lifestyle, debt, and investing pressure. "
                "A useful route starts by deciding what must be protected before any product choice."
            ),
            "scenario_title": "Payday scenario",
            "scenario": (
                "After rent and transport, you have KES 12,000 left. Reserve emergency money, decide a clear family-support amount, "
                "and use only a small range for learning until you understand liquidity and risk."
            ),
            "definition": (
                "Learning money",
                "A small amount used to understand a route without risking essential needs.",
            ),
            "checklist": [
                "Separate needs, emergency buffer, debt, family support, and learning money.",
                "Use ranges if exact amounts feel too private.",
                "Do not let social pressure choose the product.",
                "Write the reason before committing money.",
            ],
            "caution": "A bigger salary does not remove the need for a buffer.",
            "takeaway": "Your first salary plan should protect stability before chasing growth.",
        }

    return {
        "difficulty": "beginner",
        "sources": default_sources,
        "summary": "Build the money foundation: goals, liquidity, risk, pressure checks, and clear decisions before money moves.",
        "intro": (
            "A money decision becomes easier when you name the goal, timeline, liquidity need, downside risk, and provider route. "
            "PesaRoute treats learning as the first step before any financial action."
        ),
        "scenario_title": "KES range scenario",
        "scenario": (
            "Choose a range instead of an exact amount. Compare your emergency needs, withdrawal timing, and what could go wrong before looking at products."
        ),
        "definition": (
            "Risk",
            "The chance that the outcome is worse than expected, including loss, delay, cost, or inability to exit.",
        ),
        "checklist": [
            "Name the goal and deadline.",
            "Decide how quickly the money may be needed.",
            "List what can go wrong before listing possible upside.",
            "Check whether you need professional review.",
        ],
        "caution": "A product label does not make a decision safe for your timeline.",
        "takeaway": "Good money decisions start with purpose, timing, and exit before return.",
    }


def structured_lesson_content(title: str, track_title: str, lesson_type: str) -> dict[str, Any]:
    profile = _profile_for_lesson(title, track_title)
    summary = _second_person_summary(profile["summary"])
    intro = profile["intro"]
    caution = f"Before you act, remember: {profile['caution']}"
    takeaway = f"Your takeaway: {profile['takeaway']}"
    blocks: list[dict[str, Any]] = [
        {"type": "heading", "text": title},
        {"type": "paragraph", "text": intro},
        {"type": "scenario", "title": profile["scenario_title"], "text": profile["scenario"]},
        {"type": "definition", "term": profile["definition"][0], "text": profile["definition"][1]},
        {"type": "checklist", "title": "Before money moves", "items": profile["checklist"]},
        {"type": "caution", "title": "What can go wrong", "text": caution},
        {"type": "key_takeaway", "text": takeaway},
    ]
    if lesson_type == "simulation":
        blocks.append(
            {
                "type": "simulator_cta",
                "title": "Practice with a simulator",
                "text": "Run the matching simulator, then write down what changed in your understanding.",
            }
        )
    elif lesson_type == "journal_prompt":
        blocks.append(
            {
                "type": "journal_prompt",
                "title": "Private reflection",
                "text": "Write the decision, the amount mode you prefer, and one reason you might wait.",
            }
        )
    elif lesson_type == "professional_review_prompt":
        blocks.append(
            {
                "type": "professional_review_cta",
                "title": "Ask for scoped review",
                "text": "Share only the context needed for review. Exact values stay hidden unless you choose otherwise.",
            }
        )
    elif lesson_type == "quiz":
        blocks.append(
            {
                "type": "quiz_prompt",
                "title": "Practice question",
                "text": "Which factor should you understand before committing money: liquidity, pressure, costs, or all of them?",
            }
        )
    blocks.extend(
        [
            {
                "type": "source_note",
                "text": "Use official source links where available and treat PesaRoute editorial notes as learning guidance, not instructions to invest.",
            },
            {"type": "disclaimer", "text": EDUCATIONAL_DISCLAIMER},
        ]
    )
    now = timezone.now()
    return {
        "summary": summary,
        "body": _body_from_blocks(blocks),
        "structured_content": blocks,
        "estimated_minutes": 4 if lesson_type in {"checklist", "journal_prompt"} else 6,
        "difficulty": profile["difficulty"],
        "editorial_status": "reviewed",
        "last_reviewed_at": now,
        "next_review_due_at": now + timedelta(days=180),
        "reviewer_notes": "Seeded structured educational content. Keep verified before publishing to beta users.",
        "source_keys": profile["sources"],
    }


def _second_person_summary(summary: str) -> str:
    if summary.lower().startswith("you "):
        return summary
    return f"In this lesson, you will {summary[:1].lower()}{summary[1:]}"


def sync_learning_sources(instance: Any, source_keys: list[str]) -> None:
    from learning.models import LearningContentSource

    sources = []
    now = timezone.now()
    for key in dict.fromkeys(source_keys):
        data = SOURCE_CATALOG[key]
        source, _created = LearningContentSource.objects.update_or_create(
            title=data["title"],
            organization=data["organization"],
            defaults={
                "source_type": data["source_type"],
                "url": data["url"],
                "retrieved_at": now,
                "notes": data["notes"],
                "reliability_level": data["reliability_level"],
            },
        )
        sources.append(source)
    instance.content_sources.set(sources)
