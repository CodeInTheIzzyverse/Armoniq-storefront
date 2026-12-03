# Armoniq Storefront Architecture

## Overview

Armoniq Storefront is a Next.js App Router customer-facing ecommerce application built with React 19, TypeScript, pure SCSS (zero Tailwind), Axios, TanStack Query, and Zustand.

## Directory Structure

- `app/`: Next.js App Router route groups (`(store)`, `(auth)`, `account`), global metadata, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`, and SVG `icon.svg`.
- `styles/`: Modular layered SCSS architecture (`_layers.scss`, `_vars.scss`, `_mixins.scss`, `_reset.scss`, `_layout.scss`, `_utilities.scss`, `global.scss`).
- `components/Layout/`: Reusable responsive layout primitives (`Container`, `Section`, `Grid`, `Stack`).
- `components/Providers/`: Client runtime providers (`QueryProvider`, `StorefrontProviders` for TanStack Query, theme synchronization, auth callbacks, and toast notifications).
- `services/api/`: Axios HTTP client (`client.ts`) with HTTP-only credentials, single-flight 401 refresh rotation, and normalized `ApiClientError` (`api-error.ts`).
- `store/`: Client-side Zustand stores (`auth.store.ts`, `cart.store.ts`, `favorites.store.ts`, `ui.store.ts`).
- `lib/`: Environment normalization (`env.ts`), TanStack Query configuration (`query-client.ts`, `query-keys.ts`), and utilities (`utils.ts`).
- `constants/`: Brand metadata (`brand.ts`) and typed application/API routes (`routes.ts`).
- `types/`: Domain TypeScript models separated by concern (`api`, `auth`, `cart`, `favorites`, `ui`).
- `tests/`: Unit, component, integration (Vitest + Testing Library), and E2E (Playwright) suites.

## Styling & Cascade Rules

1. Explicit cascade layer order is declared in `styles/_layers.scss` (`@layer reset, tokens, base, layout, components, utilities;`) and imported first by `styles/_vars.scss` and `app/layout.tsx`.
2. Resets use element-targeted `:where(...)` rules without global `*` selectors.
3. Layouts are mobile-first using `respond-to(...)`, logical properties, dynamic viewport units (`100dvh`), CSS Grid / Subgrid, and Container Queries.
4. Typography uses fluid `clamp()` scales respecting WCAG 1.4.4 (200% zoom).
