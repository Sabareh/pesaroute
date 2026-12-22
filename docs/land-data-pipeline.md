# Land Asking-Price Pipeline

PesaRoute shows source-linked asking prices from public developer pages. They are not completed sales, valuations, recommendations or a representative county sample. County averages, growth and rental yields stay unavailable until suitable evidence exists.

## Coverage

Sources are listed in `apps/api/content/catalog/land_sources.yaml`, checked on 22 December 2026. All belong to one developer, Optiven.

| Project | County | Plot sizes |
| --- | --- | --- |
| [Optiven Juja](https://www.optiven.co.ke/featured-properties/optiven-juja/) | Kiambu | 1/8 acre |
| [Furaha Farms](https://www.optiven.co.ke/properties/furaha-farms-kajiado-county/) | Kajiado | 1/8 and 1 acre |
| [Great Oasis Gardens](https://www.optiven.co.ke/properties/the-great-oasis-gardens-nanyuki/) | Laikipia | 1/8, 1/4, 1/2 and 1 acre |
| [Malindi Gardens Phase 9](https://www.optiven.co.ke/featured-properties/malindi-gardens-phase-9/) | Kilifi | 1/8 acre |
| [Kithimani Springs](https://www.optiven.co.ke/properties/kithimani-springs-by-optiven/) | Machakos | 1/8 acre |

Ushindi Gardens (Nakuru) was removed because its page now says it is sold out. Furaha Farms also advertised a limited-time sale price for one acre; the pipeline records the listed cash price and says so in its price basis.

## Set Up And Run

From `apps/api`:

```powershell
..\..\.venv\Scripts\python.exe manage.py migrate
..\..\.venv\Scripts\python.exe manage.py seed_land_sources --enable-refresh
..\..\.venv\Scripts\python.exe manage.py refresh_land_market --dry-run
..\..\.venv\Scripts\python.exe manage.py refresh_land_market --publish
```

`seed_land_sources` creates counties and sources, never prices. Without `--enable-refresh`, new sources stay inactive. `--dry-run` writes nothing. Without `--publish`, new prices wait for review. Use `--source optiven-juja` to check one source.

Do not use `seed_land_county_market` to fill this explorer. Its figures are generated examples, and the API leaves them out.

## Publishing Rules

- The fetcher respects `robots.txt` and uses only the configured URLs.
- Each offer needs its project title, plot size and exactly one labelled cash price. Anything ambiguous fails.
- With `--publish`, a first price, or a change of up to 25% with the same plot and terms, is published automatically.
- Larger changes, or a different plot size, price basis or URL, wait for staff review. The previous price stays visible with a notice.
- If a check fails, the last observed price stays with a warning. Prices not confirmed for more than three days show as overdue.
- Every published or rejected change is kept in `LandPriceObservation` and `DataChangeEvent`.

Review a held price:

```powershell
..\..\.venv\Scripts\python.exe manage.py review_land_price 123
..\..\.venv\Scripts\python.exe manage.py review_land_price 123 --approve --reviewer STAFF_USERNAME --reason "Checked the source page"
..\..\.venv\Scripts\python.exe manage.py review_land_price 123 --reject --reviewer STAFF_USERNAME --reason "Terms conflict"
```

## Daily Schedule

Celery Beat runs `pipelines.tasks.refresh_land_market` daily at **05:15 Africa/Nairobi**. Redis, a Celery worker and Beat must be running; starting Django alone does not refresh prices.

```powershell
docker compose up -d --build api worker beat redis
```

Docker Compose uses its own Postgres database, so migrate and seed there too. Without Docker, run the refresh command manually or from a scheduler.

## Maintenance

When a check fails, open the source page before editing its definition. If the layout changed, update the markers and add a parser test. If the project sold out, remove it from the YAML, then clear **Is active** on its listings and deactivate its data source in Django admin. Removing the YAML entry alone does not hide prices already published.

Before adding a source, confirm its county, plot size and labelled cash price, and that `robots.txt` allows access.

## API And Checks

`GET /api/land/county-market/` returns all counties, with sourced prices in `listings` and counts in `asking_price_summary`. Web `/land/explore` and the mobile Land screen use it.

```powershell
..\..\.venv\Scripts\python.exe -m pytest tests/test_land_market_pipeline.py -q
```
