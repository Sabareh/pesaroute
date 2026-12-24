# Loans Data Pipeline

PesaRoute publishes educational borrowing facts, not offers, approvals, recommendations, applications or money movement.

## Initial Coverage

Five products were reviewed on 7 September 2026. The authoritative seed is `apps/api/content/catalog/loans.yaml`.

| Product | Provider source | Refresh mode |
| --- | --- | --- |
| KCB Personal Unsecured Non-check Off | [Product page](https://ke.kcbgroup.com/products/personal-unsecured-non-check-off-loan) | Manual import |
| KCB Personal Unsecured Check Off | [Product page](https://ke.kcbgroup.com/products/personal-unsecured-check-off) | Manual import |
| KCB M-PESA Loan | [Product page](https://ke.kcbgroup.com/products/kcb-mpesa-loan) | Manual import |
| Co-op Bank Personal Loan | [Product page](https://www.co-opbank.co.ke/borrow/personal-loan/) | Weekly fetch, then review |
| Stanbic Unsecured Personal Loan | [Product page](https://www.stanbicbank.co.ke/kenya/personal/products-and-services/borrow-for-your-needs/unsecured-personal-loan) | Manual import |

KCB and Stanbic returned a robots restriction to `SafeHttpClient` during implementation. Do not bypass it. Their facts were reviewed through the public source pages; automated connectors remain disabled. Reassess permissions before changing `automated_refresh` or source activation.

Rates are deliberately absent when not published. KCB M-PESA's displayed 8.80% is recorded as an advertised charge with undisclosed basis/period, not an APR, annual yield or complete cost. None of these seed records contains a full itemised borrower quote, so no repayment estimate or cheapest-loan ranking is produced.

## Set Up And Run

From `apps/api`:

```powershell
..\..\.venv\Scripts\python.exe manage.py migrate
..\..\.venv\Scripts\python.exe manage.py seed_kenyan_loans --dry-run
..\..\.venv\Scripts\python.exe manage.py seed_kenyan_loans --enable-refresh
..\..\.venv\Scripts\python.exe manage.py refresh_loan_products
```

Seed is create-only for products. Re-running it neither overwrites reviewed terms nor makes old evidence fresh. `--enable-refresh` explicitly activates only the permitted source; a normal seed preserves an operator's disabled source.

`refresh_loan_products --slug co-operative-bank-personal-loan --dry-run` fetches and validates without database or snapshot writes. Live failures return nonzero, preserve published terms and create ingestion-run/quality records. Inactive sources are skipped. One failed source does not stop the others.

## Review And Publish

Live refresh stores a private raw snapshot, normalised `SourceRecord`, and `StagedProductUpdate`. Repeated identical source text does not duplicate the review. No scheduled refresh auto-approves or publishes.

Inspect changes in Django admin under **Staged product updates**, or:

```powershell
..\..\.venv\Scripts\python.exe manage.py review_loan_update 123
..\..\.venv\Scripts\python.exe manage.py review_loan_update 123 --approve --reviewer STAFF_USERNAME --reason "Checked the provider page and contractual terms"
..\..\.venv\Scripts\python.exe manage.py review_loan_update 123 --reject --reviewer STAFF_USERNAME --reason "Source terms conflict"
```

The CLI requires an existing active staff reviewer and a reason. Review the source text, numeric changes AND the narrative: automation extracts only narrowly labelled amounts, term and advertised charge. It preserves the existing narrative for human correction. Optional `--terms-file reviewed-terms.json` replaces the proposed terms during approval, after schema validation. Keep the original captured source URL and check date.

For sources that cannot be fetched, prepare a JSON object matching the `loan_terms` object returned by the product detail API, with a genuine source-check date, and stage it:

```powershell
..\..\.venv\Scripts\python.exe manage.py import_loan_terms kcb-m-pesa-loan --file reviewed-terms.json
```

This is a **manual evidence import**, explicitly recorded as not a live fetch. It still requires a separate review. The source URL must match the configured product. Missing costs stay missing; do not copy a calculator's default rate into product terms.

Publication is transactional, source-bound, rejects superseded reviews, cannot apply older evidence, and is idempotent per staged update. `DataChangeEvent` retains previous terms and the published revision. Raw page text is never included in the public API.

## Schedule And Freshness

Celery Beat calls `pipelines.tasks.refresh_loan_products` on Mondays at **03:45 Africa/Nairobi**, with the existing daily freshness scan at 04:00. This requires the existing Redis broker, Celery worker and Beat services to be running. Merely starting Django does not run the schedule. Restart worker/Beat after deployment to load the new task and settings.

With the configured Docker environment:

```powershell
docker compose up -d --build api worker beat redis
```

`DataSource.is_active` is the operational pause switch. Inspect ingestion runs and data quality issues for failures and pending reviews. Task results return per-source outcomes; provider failures are logged at error level.

`loan_terms.checked_on` means the date of the evidence underlying the reviewed terms, not a rate's effective date. Freshness is fresh through 7 days, acceptable through 30, then stale. A failed fetch, unchanged fetch, rejected change, or seed re-run does not advance that review date. `DataSource.last_checked_at` separately records automated check attempts. A fresh review does not resolve missing APR, fees or contractual terms.

## API And Display

- `GET /api/marketplace/products/?product_type=loan` lists published loan products.
- `GET /api/marketplace/products/{slug}/` includes structured `loan_terms`, documents, questions and provider citations.
- `InvestmentProduct.product_type=loan` stores borrowing terms separately from `ProductRateSnapshot`.
- `annual_yield` and `current_rate` are null for loans; investment simulation engines reject loan products, including custom-rate requests.
- Investment catalog and virtual-portfolio selection exclude loans. Use the marketplace endpoints above for borrowing research.
- `/marketplace/categories/loans-credit` uses loan-specific amount, repayment, charge, security and missing-evidence fields across desktop/mobile web rows, details and comparison.
- No credentials, identity documents or applications are collected. The document list describes what the lender may request, not uploads to PesaRoute.

## Checks

Implementation verification: 302 backend tests passed, including 25 loan tests; three web loan-presentation tests passed. Web lint, TypeScript and the production build passed. Migration consistency checks passed, and migration `planning.0008_loan_terms` was applied locally. New loan Python files pass Ruff and Black; repository-wide Ruff and Black still report existing issues outside this work.

Desktop and 390px mobile web checks covered the populated catalog, matching loan comparison facts, missing-evidence review and product details. Loan-only views exclude investment yield sorting, investment estimates and simulator handoffs.

```powershell
# apps/api
..\..\.venv\Scripts\python.exe -m pytest tests/test_loan_catalog.py -q
# repository root
node apps/mobile/node_modules/tsx/dist/cli.mjs --test scripts/loans.test.ts
```

When adding a lender, verify source permissions, explicit numeric labels, rate period/basis, fees and missing fields; add a definition and parser tests. Never extrapolate undocumented APR, approval limits, licensing or repayment totals.
