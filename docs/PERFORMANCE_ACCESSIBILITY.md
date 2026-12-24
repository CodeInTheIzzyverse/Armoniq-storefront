# Armoniq Storefront — Performance & Accessibility Audit

This document summarizes the performance, image optimization, data fetching, Core Web Vitals, and WCAG 2.1 AA accessibility practices implemented in **Armoniq Storefront**.

---

## 1. Image Optimization (`#66`)

- **Next.js Image Pipeline (`next.config.ts`)**:
  - Serves modern formats in priority order: `image/avif`, `image/webp`.
  - Configures `minimumCacheTTL: 31536000`, responsive `deviceSizes`, and `imageSizes`.
  - Allows trusted remote origins (`res.cloudinary.com`, `images.unsplash.com`, `localhost`).
- **Cloudinary Transformation Engine (`lib/image-optimization.ts`)**:
  - `optimizeCloudinaryUrl()` injects `f_auto,q_auto,dpr_auto,w_<width>,c_limit` idempotently into Cloudinary URLs while passing non-Cloudinary URLs safely through `sanitizeExternalUrl()`.
  - `buildResponsiveSrcSet()` generates multi-width `srcSet` descriptors paired with semantic `IMAGE_PRESETS` (`productCard`, `productGallery`, `heroBanner`, `blogCard`, `blogCover`).
  - Above-the-fold LCP images use `fetchPriority="high"` and `decoding="async"`; below-the-fold cards use `loading="lazy"` and explicit `aspect-ratio` containers to prevent CLS.

---

## 2. Data Fetching & Caching (`#67`)

- **TanStack Query Client (`lib/query-client.ts`)**:
  - Centralized `CACHE_TIMES` (`STATIC_STALE_MS`: 5 min, `CATALOG_STALE_MS`: 2 min, `DEFAULT_STALE_MS`: 60 s, `DYNAMIC_STALE_MS`: 30 s) and `gcTime` up to 30 minutes for static store settings and categories.
  - Automatic request deduplication via normalized `QUERY_KEYS` (`lib/query-keys.ts`).
  - Smart retry policy (`shouldRetryQuery`): never retries 4xx client errors (404 renders `NotFoundState` immediately), retries transient 5xx/network errors with capped exponential backoff (`getRetryDelay`, max 5 s).
  - `refetchOnWindowFocus: false` prevents redundant API bursts; `refetchOnReconnect: true` refreshes stale views after offline recovery.

---

## 3. Accessibility Standards — WCAG 2.1 AA (`#68`)

- **Landmarks & Document Structure**:
  - Every page renders `<header role="banner">`, `<main id="main-content">`, and `<footer role="contentinfo">` with a single `<h1>`.
  - Keyboard-accessible `Skip to main content` link (`app/layout.tsx`) jumps directly to `#main-content`.
- **Keyboard & Focus Management**:
  - Native `<dialog>` mobile drawer with Escape-key dismissal and focus management.
  - High-contrast `:focus-visible` outlines using `--focus-ring` across all buttons, links, inputs, selects, and cards.
  - Respects `@media (prefers-reduced-motion: reduce)` across animations and hover transitions.
- **Accessible Feedback**:
  - `LoadingState` uses `role="progressbar"` + `aria-busy="true"` + `.sr-only` labels.
  - `ErrorState` and inline form validation errors use `role="alert"` and `aria-invalid`.
  - Decorative icons carry `aria-hidden="true"`; all interactive icon buttons carry descriptive `aria-label`s.

---

## 4. Core Web Vitals Targets & Verification (`#69`)

| Metric | Target | Implemented Safeguards |
| --- | --- | --- |
| **LCP** (Largest Contentful Paint) | `< 2.5s` | Self-hosted Plus Jakarta Sans and JetBrains Mono via `next/font/local` with `display: 'swap'`, `fetchPriority="high"` on hero & article cover images, AVIF/WebP + Cloudinary `f_auto,q_auto`. |
| **INP** (Interaction to Next Paint) | `< 200ms` | React 19 compiler-clean components, optimistic cart/favorites updates via Zustand, `keepPreviousData` on catalog/blog pagination, zero main-thread blocking loops. |
| **CLS** (Cumulative Layout Shift) | `< 0.1` | Explicit `aspect-ratio` on all media cards and hero/article covers, skeleton placeholders matching card dimensions, `content-visibility: auto` + `contain-intrinsic-size` on below-the-fold home sections. |
| **Smooth Scroll Safety** | Clean transitions | `data-scroll-behavior="smooth"` on `<html>` (`app/layout.tsx`) prevents Next.js route transition scroll-behavior warnings. |

Automated Playwright verification runs in CI via [`tests/e2e/accessibility-performance.spec.ts`](../tests/e2e/accessibility-performance.spec.ts).
