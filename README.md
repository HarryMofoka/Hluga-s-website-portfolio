# HLUGA. — Lehlohonolo Mofokeng Portfolio & Built-in CMS

A Next.js 15, React 19, TypeScript, and Three.js portfolio website for **Lehlohonolo Mofokeng** (Frontend Developer in Johannesburg, Co-founder of Nexlink Solutions ZA), complete with an authenticated built-in CMS, interactive procedural 3D scenes, real-time analytics, and a validated contact API.

---

## Features

- **Unified SSR-Hydrated CMS**: Server-side initial hydration from `src/lib/cms-db.ts` into `CMSContext` powers all routes (`/`, `/about`, `/work`, `/work/[slug]`, `/services`, `/experience`, `/contact`, and `SiteFooter`) with zero content flash and dynamic section ordering/visibility on the Home page.
- **Hardened CMS Security**:
  - Constant-time passkey verification (`CMS_ADMIN_KEY`, failing closed in production with zero hardcoded fallback).
  - HMAC-SHA256 signed `HttpOnly` session cookies verified across every protected `/api/cms/*` route.
  - Zod schema validation on all CMS and Contact API payloads.
  - Safe Git publishing via GitHub REST API (for serverless hosts) or argument-array `execFile` locally — zero shell command interpolation.
- **Interactive Procedural 3D Visuals** (Three.js — 100% free, zero external 3D asset accounts):
  - **`HeroMonolith3D`**: Interactive drag-to-orbit obsidian & glowing wireframe geodesic monolith that reacts live to your CMS theme accent color.
  - **`TechConstellation3D`**: Interactive 3D engineering pillars sculpture on the About page.
  - Both scenes honor `prefers-reduced-motion` and degrade cleanly when WebGL is unavailable.
- **Production Persistence & Real Analytics**:
  - Supports **Upstash Redis / Vercel KV** REST API for serverless deployments, with atomic UUID-temp local JSON fallback for local development.
  - Tracks real page views, anonymized hashed unique visitors, User-Agent device breakdown, `/work/[slug]` project rankings, and functional `7d`/`30d`/`90d`/`all` time-range filters.
- **Validated Contact API (`POST /api/contact`)**:
  - Zod validation, hidden honeypot spam protection, per-IP sliding-window rate limiting, and optional Resend email delivery.
- **Performance & SEO**:
  - GPU-friendly CSS radial-gradient hero spotlight (no per-frame `canvas.toDataURL()`), `prefers-reduced-motion` support, self-hosted assets in `public/images/`, dynamic `src/app/sitemap.ts`, and `public/robots.txt` disallowing `/cms` and `/api/`.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling & UI | Tailwind CSS 4, Radix UI / shadcn/ui, Lucide Icons |
| 3D Graphics | Three.js (procedural WebGL meshes, drag-to-orbit, reduced-motion support) |
| Validation & Auth | Zod, Node `crypto` (HMAC-SHA256 + `timingSafeEqual`) |
| Persistence & Email | Upstash Redis / Vercel KV (optional) or atomic JSON; Resend API (optional) |
| Testing & CI | Vitest, ESLint (`eslint-config-next`), GitHub Actions |

---

## Getting Started

### Prerequisites
- **Node.js** `>= 20`
- **npm** `>= 10`

### Local Development

```bash
# 1. Clone the repository
git clone https://github.com/HarryMofoka/Hluga-s-website-portfolio.git
cd Hluga-s-website-portfolio

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local
# Set CMS_ADMIN_KEY in .env.local to unlock /cms

# 4. Run the development server (http://localhost:3000)
npm run dev
```

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run Next.js ESLint checks |
| `npm run typecheck` | Run TypeScript compiler checks (`tsc --noEmit`) |
| `npm test` | Run Vitest unit & API test suite |

---

## Environment Variables

See [`.env.example`](.env.example) for the complete list:

- `CMS_ADMIN_KEY` *(required in production)* — Passkey used to unlock `/cms`.
- `CMS_SESSION_SECRET` *(optional)* — Dedicated HMAC-SHA256 signing secret for session cookies.
- `NEXT_PUBLIC_SITE_URL` *(optional)* — Public base URL used by `src/app/sitemap.ts`.
- `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` *(optional)* — Enables serverless KV persistence for CMS config & analytics.
- `GITHUB_TOKEN` / `GITHUB_REPO` / `GITHUB_BRANCH` *(optional)* — Enables publishing CMS config commits via the GitHub Contents API on serverless hosts.
- `RESEND_API_KEY` / `CONTACT_TO_EMAIL` / `CONTACT_FROM_EMAIL` *(optional)* — Enables live email delivery from `POST /api/contact`.

---

## Documentation & Learning Guides

- Architecture & security audit: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- Learning guides:
  - [01 — Introduction & Web Basics](to%20learn/01-introduction-and-web-basics.md)
  - [02 — Project Structure & Files](to%20learn/02-project-structure-and-files.md)
  - [03 — Styling & Design System](to%20learn/03-styling-and-design-system.md)
  - [04 — Components & Pages](to%20learn/04-components-and-pages.md)
  - [05 — The CMS Platform & Analytics](to%20learn/05-the-cms-platform-and-analytics.md)
  - [06 — Customization & Editing Guide](to%20learn/06-customization-and-editing-guide.md)
  - [07 — Deployment & Git](to%20learn/07-deployment-and-git.md)
