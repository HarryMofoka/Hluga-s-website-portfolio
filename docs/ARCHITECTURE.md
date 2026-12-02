# HLUGA. Portfolio — Architecture & Audit Summary

## 1. Unified CMS Data & SSR Hydration
- `src/app/layout.tsx` (Server Component) reads the live configuration via `getCMSConfig()` and passes a sanitized public config (stripping private analytics) into `<CMSProvider initialConfig={...}>`.
- All public routes (`/`, `/about`, `/work`, `/work/[slug]`, `/services`, `/experience`, `/contact`) and `SiteFooter` consume `useCMS()`, guaranteeing that edits made in `/cms` propagate across the entire site immediately.
- `src/app/page.tsx` dynamically sorts and renders Home sections according to `config.sections` (`enabled` and `order`).
- All project thumbnails (`/images/work-*.jpg`), the HLUGA brand emblem (`/images/hluga-mark.svg`), and hero editorial layers (`/images/hero-base.svg`, `/images/hero-reveal.svg`) are self-hosted in `public/images/`.

## 2. Security Architecture
- **Signed Sessions (`src/lib/cms-auth.ts`)**: `POST /api/cms/auth` verifies `passkey` against `CMS_ADMIN_KEY` using `crypto.timingSafeEqual` and issues an HMAC-SHA256 signed `HttpOnly; SameSite=Lax` cookie (`hluga_cms_session`) with a 7-day expiry.
- **API Authorization**: Every protected route (`/api/cms`, `/api/cms/content`, `/api/cms/sections`, `/api/cms/theme`, `/api/cms/git`, and `GET /api/cms/analytics`) calls `requireCMSAuth(req)` and returns `401 Unauthorized` to unauthenticated callers.
- **Input Validation (`src/lib/cms-schemas.ts`)**: All CMS and Contact POST bodies are validated with Zod before mutating state or triggering side effects.
- **Safe Git Publishing (`src/app/api/cms/git/route.ts`)**: Uses the GitHub Contents REST API when `GITHUB_TOKEN` + `GITHUB_REPO` are configured, returns `501` on unsupported serverless hosts, and uses `child_process.execFile` (no shell interpolation) in local environments.
- **Public Nav Hygiene**: `/cms` is omitted from `SiteNav.tsx` and disallowed in `public/robots.txt`.

## 3. Persistence, Analytics & Contact API
- **Storage (`src/lib/cms-db.ts`)**: Uses Upstash Redis / Vercel KV REST API when configured; falls back to a serialized async write queue with UUID temp files locally (and in-memory fallback on read-only hosts).
- **Analytics**: `recordPageView()` derives anonymized SHA-256 visitor hashes, device categories from `User-Agent`, `/work/[slug]` project rankings, and ISO-dated `dailyMetrics` (up to 90 days) powering real `7d`/`30d`/`90d`/`all` filtering in `AnalyticsTab.tsx`.
- **Contact (`src/app/api/contact/route.ts`)**: Validates briefs with Zod, blocks bot honeypot fills, enforces a 5-req/10-min per-IP sliding window, and delivers emails via Resend when `RESEND_API_KEY` is configured.

## 4. Procedural 3D Visuals & Hero Performance
- `src/components/three/PortfolioCanvas3D.tsx` wraps Three.js with `ResizeObserver`, ACES Filmic tone mapping, drag-to-orbit controls, GPU disposal on unmount, `prefers-reduced-motion` support, and a graceful WebGL fallback.
- `HeroMonolith3D.tsx` and `TechConstellation3D.tsx` react dynamically to `config.theme.accent`.
- `src/components/Hero.tsx` replaces per-frame `canvas.toDataURL()` masking with a GPU-accelerated CSS `radial-gradient(...)` mask and disables pointer tracking under `prefers-reduced-motion` or touch-only pointers.
