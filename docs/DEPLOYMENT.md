# Armoniq Storefront — Deployment & Production Operations Guide

This guide documents local development setup, environment variables across Storefront, API, and Admin, CI/CD pipelines, Vercel production deployment, cross-origin cookies/CORS/email link alignment, and post-deploy verification.

---

## 1. Local Development

### Prerequisites

- **Node.js 24 LTS** (or `>= 20.x`)
- **pnpm 11.x** (`corepack enable` recommended)
- Running **Armoniq API** instance (default: `http://localhost:4000`)

### Setup & Run

```bash
# 1. Install dependencies
pnpm install --frozen-lockfile

# 2. Create local environment file (never committed)
cp .env.example .env.local
# Windows PowerShell: Copy-Item .env.example .env.local

# 3. Start the Next.js development server (port 3000)
pnpm dev
```

Open `http://localhost:3000`.

---

## 2. Environment Variables

> **Security Rule:** Every `NEXT_PUBLIC_*` variable is bundled into client-side JavaScript at build time. **Never** place JWT secrets, MongoDB URIs, Wompi private/integrity keys, or email webhook secrets in `NEXT_PUBLIC_*` variables.

### Storefront (`storefront/.env.local` & Vercel Project Settings)

| Variable | Required | Type in Vercel | Default | Example (Production) | Purpose |
| --- | --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | **Yes** | Config | `http://localhost:4000` | `https://api.armoniq.com` | Base origin of the Armoniq API (automatically normalized to `/api/v1`) |
| `NEXT_PUBLIC_APP_URL` | **Yes** | Config | `http://localhost:3000` | `https://armoniq-storefront.vercel.app` | Canonical Storefront URL used for metadata and payment redirects |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Recommended | Config | — | `AIza...` | Public Google Maps JS key (HTTP referrer-restricted to your Vercel domain) |
| `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID` | Optional | Config | — | `DEMO_MAP_ID` or custom Map ID | Google Maps Vector Map ID for interactive address picker |
| `NEXT_PUBLIC_WOMPI_PUBLIC_KEY` | Recommended | Config | — | `pub_test_...` / `pub_prod_...` | Wompi public key for client checkout metadata |
| `NEXT_PUBLIC_WOMPI_ENV` | Recommended | Config | `sandbox` | `sandbox` or `production` | Wompi environment selector |
| `PORT` | Local only | N/A | `3000` | — | Local dev/E2E port (ignored by Vercel) |

### Required Backend (`Armoniq API`) Alignment

In your deployed **Armoniq API** environment variables:

1. **`FRONTEND_URLS`** *(CRITICAL)*: Must include **both** the Storefront URL and the Admin URL separated by a comma, with **no trailing slashes**:
   ```text
   FRONTEND_URLS=https://armoniq-storefront.vercel.app,https://armoniq-admin.vercel.app
   ```
   - The API CORS whitelist parses `FRONTEND_URLS` so both apps can send `withCredentials: true` requests.
   - `resolveFrontendUrlForRole()` routes `CLIENT` verification & password-reset emails to the non-admin URL (`https://armoniq-storefront.vercel.app/verify-email?...` and `/reset-password?...`), while routing `ADMIN` emails to the URL containing `admin`.
2. **`NODE_ENV=production`** & **`TRUST_PROXY=true`**: Ensures cookies are set with `HttpOnly; Secure; SameSite=None` for cross-origin Vercel ↔ API auth and accurate rate-limiting behind reverse proxies.
3. **Email Provider**: Configure either `GAS_MAIL_WEBHOOK_URL` + `GAS_MAIL_WEBHOOK_SECRET` (Google Apps Script webhook) or `RESEND_API_KEY` + `MAIL_FROM` + `MAIL_FROM_NAME`.
4. **Wompi & Google Maps**: Configure `WOMPI_*` and `GOOGLE_MAPS_API_KEY` on the API server.

---

## 3. CI/CD Pipelines (GitHub Actions)

### Continuous Integration — [`.github/workflows/build.yml`](../.github/workflows/build.yml)

Runs on every push and PR to `main`:

1. `install` (`pnpm install --frozen-lockfile` on Node 24)
2. `lint` (`pnpm lint`) & `typecheck` (`pnpm typecheck`)
3. `unit-tests` (`pnpm test:unit --coverage` + `pnpm test:coverage`, enforcing ≥ 80% on all 4 metrics)
4. `integration-tests` (`pnpm test:integration`)
5. `e2e-tests` (`pnpm test:e2e` on Chromium)
6. `sonar` (SonarCloud analysis & `coverage/lcov.info` upload)
7. `build` (`pnpm build`)

### Manual Vercel Deployment — [`.github/workflows/deploy-vercel.yml`](../.github/workflows/deploy-vercel.yml)

Allows manual `workflow_dispatch` preview or production deployments using `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` repository secrets.

---

## 4. Deploying to Vercel

### Option A — Recommended: Native Vercel Git Integration

1. Open [Vercel](https://vercel.com) → **Add New… → Project**.
2. Import the `CodeInTheIzzyverse/Armoniq-storefront` repository.
3. Verify build settings (auto-detected from [`vercel.json`](../vercel.json)):
   - **Framework Preset:** Next.js
   - **Install Command:** `pnpm install --frozen-lockfile`
   - **Build Command:** `pnpm build`
   - **Node.js Version:** `24.x` (Project Settings → General)
4. Add the `NEXT_PUBLIC_*` environment variables in **Project Settings → Environment Variables** for Production and Preview.
5. Click **Deploy**.
6. Copy the resulting production URL (e.g. `https://armoniq-storefront.vercel.app`), update `NEXT_PUBLIC_APP_URL` if needed, and add it to the **Armoniq API** `FRONTEND_URLS` variable (then redeploy the API).
7. Restrict your Google Maps browser API key in Google Cloud Console to allow `https://<your-vercel-domain>/*`.

### Option B — Vercel CLI

```bash
vercel link
vercel env pull .env.local
vercel deploy          # Preview
vercel deploy --prod   # Production
vercel rollback <url>  # Instant rollback
```

---

## 5. Production Smoke-Test Checklist

After deploying Storefront and updating `FRONTEND_URLS` on the API:

1. **Homepage & Catalog:** Load `/`, `/products`, `/categories`, `/search?q=...` — verify live products, categories, banners, and store branding hydrate from `/api/v1/*`.
2. **Registration & Email Verification:** Register a new customer at `/register` → verify email arrives with link to `<STOREFRONT_URL>/verify-email?token=...&userId=...` → open link → confirm verification succeeds.
3. **Login, Session Refresh & Logout:** Sign in at `/login` → reload page (confirm session persists via HttpOnly cookies) → navigate to `/account`, `/account/profile`, `/account/addresses`, `/account/orders` → sign out and verify cookies clear.
4. **Password Recovery & Change:** Test `/forgot-password` → open emailed `<STOREFRONT_URL>/reset-password?token=...&userId=...` link → reset password → sign in → test Change Password inside `/account/profile`.
5. **Cart & Checkout:** Add product to cart → verify `/cart` syncs with API → complete `/checkout` with saved/new address and Wompi sandbox redirect → verify `/checkout/result?status=success`.
6. **Blog, Contact, Legal & Error States:** Visit `/blog`, `/blog/[slug]`, `/contact`, `/about`, `/privacy`, `/terms`, `/shipping`, `/forbidden`, and an unknown URL (`/does-not-exist`) to verify 403/404 pages.
