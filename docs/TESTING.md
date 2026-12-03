# Armoniq Storefront — Testing Guide

This document describes the testing strategy, architecture, commands, coverage standards, and best practices used in the **Armoniq Storefront** (`Next.js 16` + `React 19` + `TypeScript`).

---

## 1. Testing Stack

| Layer | Tooling | Purpose |
| --- | --- | --- |
| Unit & Component Tests | **Vitest 4** + **React Testing Library** + **`@testing-library/user-event`** + **`jsdom`** | Fast, deterministic verification of utilities, Zod schemas, API clients, Zustand stores, and UI components. |
| Integration Tests | **Vitest** + **React Testing Library** + **TanStack Query** | End-to-end feature flows across components, hooks, forms, and mocked API boundaries. |
| Coverage & Quality Gate | **`@vitest/coverage-v8`** + **SonarCloud** | Enforces **≥ 80%** coverage across statements, branches, functions, and lines (`lcov.info` exported for SonarCloud). |
| End-to-End (E2E) Tests | **Playwright** (`@playwright/test`) | Real browser verification (Chromium) of critical customer journeys, routing, responsiveness, and zero console errors. |
| Static Analysis | **TypeScript (`tsc --noEmit`)** + **ESLint 9** | Strict type safety and React 19 / Next.js lint rules. |

---

## 2. Directory Structure

```text
tests/
├── unit/
│   ├── lib/          # Query parsers, env helpers, Zod validation schemas
│   ├── services/     # API service clients (auth, catalog, cart, checkout, account, blog, settings)
│   └── store/        # Zustand client stores (auth, cart, theme, UI)
├── components/       # Shared UI primitives, layout, header/footer, auth, catalog, PDP components
├── integration/      # Multi-component user flows (home, catalog, PDP, cart, checkout, auth, account, blog, info/legal)
└── e2e/              # Playwright browser suites (foundation.spec.ts, customer-journeys.spec.ts)
```

---

## 3. Running Tests

Run all commands from the `storefront/` directory:

```bash
# Run all unit, component, and integration tests once
pnpm test:unit

# Run Vitest in interactive watch mode during development
pnpm test:watch

# Run only the integration test suite
pnpm test:integration

# Run unit + component + integration tests with V8 coverage report and threshold enforcement
pnpm test:coverage

# Run Playwright E2E tests (starts Next.js dev server automatically)
pnpm test:e2e

# Run Playwright E2E tests with interactive UI mode
pnpm test:e2e:ui

# Static checks
pnpm typecheck
pnpm lint
```

---

## 4. Coverage Policy & Thresholds

Coverage is configured in [`vitest.config.ts`](../vitest.config.ts) with the `v8` provider and outputs `text`, `json`, `html`, and `lcov` reports to `coverage/`.

**Minimum enforced thresholds (CI fails if any metric drops below 80%):**

- **Statements:** `>= 80%`
- **Branches:** `>= 80%`
- **Functions:** `>= 80%`
- **Lines:** `>= 80%`

When adding a new feature module (`services/api/*.ts`, `hooks/*.ts`, `lib/*.ts`, `components/**/*.tsx`), register it in `test.coverage.include` inside `vitest.config.ts` so it is continuously tracked by both Vitest and SonarCloud.

---

## 5. Unit & Component Testing Guidelines

1. **Prefer accessible queries** (`getByRole`, `getByLabelText`, `getByText`) over CSS selectors or `data-testid`.
2. **Test behavior and states**, not internal implementation details:
   - Loading states (`role="progressbar"`, `aria-busy="true"`)
   - Empty states and reset actions
   - Error states (`role="alert"`) and retry callbacks
   - 404 Not Found handling
   - Form validation errors and successful submissions
3. **Isolate network calls** by spying on typed service modules (`vi.spyOn(catalogApi, 'getProducts')`) rather than letting requests hit live servers.
4. **Reset state between tests** using `afterEach(() => vi.restoreAllMocks())` and fresh `QueryClient` instances (`defaultOptions: { queries: { retry: false, retryDelay: 0 } }`).

---

## 6. Integration Testing Coverage Map

| Domain | Test File(s) | What Is Verified |
| --- | --- | --- |
| Foundation & Branding | `foundation.integration.test.tsx`, `layout-branding.integration.test.tsx` | Store settings hydration, Header/Footer/MobileMenu branding, live cart/favorites counters. |
| Home & Catalog | `home-page.integration.test.tsx`, `catalog-page.integration.test.tsx` | Hero slider, categories, featured products, search, category/price/stock filters, sorting, URL sync, pagination. |
| Product Detail & Reviews | `product-detail.integration.test.tsx` | Image gallery, specifications, stock & add-to-cart, authenticated review create/edit/delete, 404 state. |
| Authentication | `auth-flow.integration.test.tsx`, `AuthViews.test.tsx` | Login, registration, email verification, forgot/reset password, session hydration, refresh, logout. |
| Cart & Checkout | `cart-page.integration.test.tsx`, `checkout.integration.test.tsx` | Guest & synced cart mutations, quantity updates, checkout address selection, order creation, payment initiation, result states. |
| Customer Account | `account.integration.test.tsx` | Account dashboard, profile updates, password change, address CRUD with map coordinates, order history & cancellation, favorites. |
| Blog | `blog.integration.test.tsx` | Blog listing, search, tag filters, pagination, structured article rendering, related posts, 404 & retry. |
| Contact & Legal | `info-pages.integration.test.tsx` | Dynamic store info panel, contact form validation & submission, Privacy/Terms/Shipping/About pages. |

---

## 7. Playwright E2E Testing Guidelines

Playwright configuration lives in [`playwright.config.ts`](../playwright.config.ts):

- **Deterministic API mocking:** Use `page.route('**/api/v1/...', ...)` so E2E tests do not depend on external databases or third-party payment gateways.
- **Critical customer journeys (`tests/e2e/customer-journeys.spec.ts`):**
  - Catalog discovery -> product detail -> add to cart -> cart quantity & removal
  - Authentication flows & validation
  - Checkout guard & payment result pages (`success`, `pending`, `failed`)
  - Blog discovery, tag filtering & article reading
  - Contact form submission & legal policy navigation
- **Responsive & stability checks (`tests/e2e/foundation.spec.ts`):**
  - Desktop, tablet (`768x1024`), and mobile (`390x844`) viewports with zero horizontal overflow
  - Native `<dialog>` mobile drawer open/close
  - Zero `console.error` messages across all navigated routes

---

## 8. CI/CD Quality Gates

Every push and pull request triggers `.github/workflows/build.yml`, which verifies:

1. `pnpm lint`
2. `pnpm typecheck`
3. `pnpm test:unit --coverage` and `pnpm test:coverage`
4. `pnpm test:integration`
5. `pnpm test:e2e` (Chromium)
6. SonarCloud static analysis & coverage ingestion
7. `pnpm build` (production Next.js build)
