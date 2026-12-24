# PesaRoute

PesaRoute is a Kenya-first investment decision platform MVP. It helps users learn, compare options, run educational simulations, check scam red flags, keep a private journal, manually mirror a portfolio, and later request review from verified professionals.

It is not a broker, wallet, robo-adviser, fund manager, crypto exchange, or investment execution app. The MVP does not connect to bank, M-Pesa, broker, or crypto accounts.

## Monorepo

```text
apps/api       Django + Django REST Framework API
apps/web       Next.js public web app
apps/mobile    Expo React Native consumer app
docs           Architecture, roadmap, and performance notes
docker-compose.yml
```

## Backend Setup

```bash
cd apps/api
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_pesaroute
python manage.py runserver
```

Run tests:

```bash
cd apps/api
pytest
```

For the source-linked loan catalog, seed commands, scheduled refresh and manual review/import workflow, see [Loans data pipeline](docs/loans-data-pipeline.md).

For daily land asking prices, sources and price review, see [Land asking-price pipeline](docs/land-data-pipeline.md).

## Docker Services

Set a local secret before using Compose:

```bash
$env:DJANGO_SECRET_KEY="replace-with-a-local-secret"
docker compose up --build
```

Then run migrations inside the API container:

```bash
docker compose exec api python manage.py migrate
docker compose exec api python manage.py seed_pesaroute
```

Postgres runs on `localhost:5432`, Redis on `localhost:6379`, the API on `localhost:8000`, and the web app on `localhost:3000`.

The Compose web container uses `INTERNAL_API_BASE_URL=http://api:8000` for server-rendered Next.js requests and `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000` for browser requests. Override those values only when the API is exposed at a different host.

## Web Setup

```bash
cd apps/web
npm install
npm run dev
```

Open `http://localhost:3000`.

## Mobile Setup

```bash
cd apps/mobile
npm install
npm run android
```

If Android launch fails with a missing SDK or `adb`, install Android Studio and set `ANDROID_HOME`, or use Expo web while developing:

For browser-based Expo web checks:

```bash
cd apps/mobile
npm run web
```

To point the mobile app at a backend other than the default `http://localhost:8000`, set:

```bash
$env:EXPO_PUBLIC_API_BASE_URL="http://localhost:8000"
npm run web
```

For local validation:

```bash
cd apps/mobile
npm run typecheck
npm run test:logic
```

The mobile app supports offline mock mode and a connected MVP API mode. Catalog, product passports, simulators, and scam checks call the backend when available. Journal and portfolio mirror records are local-first: the app stores records and a sync queue on-device, then creates, updates, or deletes backend copies when a user is logged in and online. The Expo app stores the DRF auth token with `expo-secure-store` on native platforms and falls back to local storage on web. Anonymous users keep journal and portfolio entries local-only.

## Auth Setup

Run migrations before using auth endpoints; this creates the Django auth, PesaRoute profile, and DRF token tables:

```bash
cd apps/api
python manage.py migrate
```

Register or log in through the API to receive a token:

```bash
POST /api/accounts/register/
POST /api/accounts/login/
```

Authenticated private requests should send:

```text
Authorization: Token <token>
```

Supported PesaRoute roles are `consumer`, `professional`, `provider`, and `admin`. Public self-registration can create `consumer`, `professional`, or `provider` profiles; `admin` is reserved for staff/superuser accounts. Do not use PesaRoute auth fields for M-Pesa PINs, bank passwords, broker credentials, MMF credentials, or wallet secrets.

## Billing Setup

Phase 3 billing is architecture-only. It supports plans, entitlements, one-off guide-pack grants, and invoice/payment placeholders for development testing. It does not collect money and does not integrate M-Pesa, cards, payouts, or provider billing yet.

Seed normalized billing plans:

```bash
cd apps/api
python manage.py seed_billing
```

Development-only access grants:

```bash
python manage.py grant_premium_for_testing --username <username> --plan premium_monthly --days 30
python manage.py grant_pack_for_testing --username <username> --pack global_investing_pack
python manage.py expire_subscription_for_testing --username <username> --plan premium_monthly
```

Normalized subscription plans:

- Consumer: `free`, `premium_monthly`, `premium_yearly`
- Professional: `professional_basic`, `professional_pro`

Normalized one-off packs:

- `global_investing_pack`
- `treasury_bills_pack`
- `sacco_chama_pack`
- `land_due_diligence_literacy_pack`
- `diaspora_pack`

Entitlements are checked server-side with `user_has_entitlement`, `require_entitlement`, and `professional_has_plan_feature`.

## MVP API

Public:

- `GET /api/health/`
- `POST /api/accounts/register/`
- `POST /api/accounts/login/`
- `GET /api/accounts/me/`
- `GET /api/catalog/categories/`
- `GET /api/catalog/product-passports/`
- `GET /api/catalog/product-passports/{id}/`

Planning:

- `POST /api/planning/simulate/mmf/`
- `POST /api/planning/simulate/tbill/`
- `POST /api/planning/simulate/sacco/`
- `POST /api/planning/simulate/global-route/`

Risk:

- `POST /api/risk/scam-check/`

Authenticated placeholders:

- `GET /api/journal/entries/`
- `POST /api/journal/entries/`
- `PATCH /api/journal/entries/{id}/`
- `DELETE /api/journal/entries/{id}/`
- `GET /api/portfolio/items/`
- `POST /api/portfolio/items/`
- `PATCH /api/portfolio/items/{id}/`
- `DELETE /api/portfolio/items/{id}/`
- `GET /api/portfolio/summary/`
- `POST /api/marketplace/consultation-requests/`
- `GET /api/privacy/data-grants/`
- `POST /api/privacy/data-grants/`
- `GET /api/privacy/access-logs/`

Billing placeholders:

- `GET /api/billing/plans/`
- `GET /api/billing/packs/`
- `GET /api/billing/entitlements/`
- `POST /api/billing/dev/mock-purchase/`

Payment foundation:

- `POST /api/payments/intents/`
- `POST /api/payments/intents/{id}/initiate/`
- `GET /api/payments/intents/{id}/`
- `POST /api/payments/mpesa/callback/`

M-Pesa/Daraja credentials are backend-only. For local development, keep `MPESA_MOCK_MODE=true`; see `docs/payments.md` for sandbox and production setup notes.

## Security Notes

- Do not collect bank passwords, M-Pesa PINs, broker credentials, or crypto wallet secrets.
- Secrets must come from environment variables.
- Exact portfolio values are optional; users may use rounded, range, or hidden amount modes.
- Professional sharing is modeled as explicit, time-limited, and revocable future consent.
- Sensitive actions create audit events.
- CORS is configured through `CORS_ALLOWED_ORIGINS`; keep it narrow outside local development.
- Scoped rate limiting is configured for auth, scam checks, simulators, and consultation request creation; tune the rates before public launch.

## Generated Asset

The web landing hero image was generated with the built-in image generation tool and copied to `apps/web/public/hero-workspace.png`.
