# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

Requires Node 22+ (vinext and the `cf` CLI refuse to run on older Node).

```bash
npm run dev            # Next.js dev server (Turbopack), http://localhost:3000
npm run build          # Next.js production build (used by Dockerfile)
npm run lint           # ESLint (`next lint` no longer exists in Next 16)

npm run dev:vinext     # vinext (Vite) dev server with Workers runtime, http://localhost:3001
npm run build:vinext   # Build Cloudflare Worker bundle into .cloudflare/output
npm run deploy:vinext  # Build + deploy Worker "smwithshippy" to Cloudflare

npx tsx scripts/build-scrapbook.ts   # Regenerate scrapbook data/images (see below)
```

There are no tests. `verify_site.py` is a leftover Playwright script with hard-coded paths from another machine.

## What this is

A personal post-proposal site for Clive & Charlene (proposal was at Keukenhof, 20 April 2026). The **GitHub repo is public**, so personal content is deliberately kept out of git — see "Private content" below.

Routes:
- `/` — Hero (with countdown), ProposalPhotos, Gallery (Pokémon-card style), WhatsNext
- `/details` — the original pre-proposal "save the date" sections (InOnTheSecret, ThePlan, RSVPForm)
- `/scrapbook` — password-protected page of messages and photos from friends/family
- `/scrapbook/unlock` + `POST /api/scrapbook-auth` — password entry

## Architecture

**Two build/deploy targets from the same App Router source:**
- **Cloudflare Workers via vinext** (the live deployment): `vite.config.ts` wires the `vinext` and `@cloudflare/vite-plugin` plugins; `cloudflare.config.ts` (read by the `cf` CLI) defines the Worker, its `ASSETS`/`IMAGES` bindings and the secrets. `nodejs_compat` is required so `process.env` and `node:crypto` work in the Worker. Production URL: https://smwithshippy.smwithshippy.workers.dev
- **Docker/Node** (`Dockerfile` + `docker-compose.yml`, plain `next build`/`next start` behind a cloudflared tunnel). Both services read env from `.env.local`.

Code must therefore work under both real Next.js 16 and vinext — avoid Node-only APIs beyond what `nodejs_compat` provides.

**Scrapbook auth** (no user accounts, a single shared password):
- `app/api/scrapbook-auth/route.ts` compares the submitted password to `SCRAPBOOK_PASSWORD` (sha256-then-`timingSafeEqual`), then sets an httpOnly `scrapbook_session` cookie whose value is `HMAC-SHA256(COOKIE_SECRET, "scrapbook")`. Its rate limiter is an in-memory `Map`, so on Workers it is per-isolate only.
- `proxy.ts` (Next 16's renamed middleware) redirects `/scrapbook/*` (page and images) to `/scrapbook/unlock` if the cookie doesn't match. Cookie logic is shared via `app/scrapbook/session.ts`. Rotating `COOKIE_SECRET` logs everyone out.
- Secrets: `.dev.vars` locally (vinext), `.env.local` for Docker, Worker secrets in production (`npx cf workers secrets list --worker smwithshippy`).
- **Keep scrapbook data server-only.** `app/scrapbook/page.tsx` is a server component that re-checks the cookie and passes `lib/scrapbook-data.ts` as props to the client UI `components/ScrapbookBook.tsx`. Never import `scrapbook-data` (other than `import type`) from a `'use client'` file: client chunks are served from `/_next/static/`, which bypasses `proxy.ts` (`runWorkerFirst` excludes it), so the messages would become public. After building, `grep -r "<some message text>" .cloudflare/output/v1/workers/default/assets` should find nothing.

**Content lives in `lib/`, not in components:** `lib/data.ts` (gallery cards, timeline, milestones, proposal photos, checklist), `lib/constants.ts` (shared framer-motion easing/springs), `lib/scrapbook-data.ts` (generated).

**Scrapbook pipeline** (`scripts/build-scrapbook.ts`): reads `messages.ods` (via `xlsx`) and `photos/<folder>/`, converts images with `sharp` to ≤1600px WebP in `public/scrapbook/<folder>/` (**deletes the originals from `photos/`**), maps folders to groups/colours via the constants at the top of the script, and writes `lib/scrapbook-data.ts`. Do not hand-edit the generated file.

## Private content (gitignored)

`lib/`, `memory/`, `photos/`, `messages.ods`, `public/scrapbook/`, `public/pokemon-cards/`, `public/proposal-photoshoot/`, `.env*`, `.dev.vars*`.

Consequence: **a fresh clone does not build** — every page imports from `@/lib/...`. Deploys must run from a machine that has these files. Never `git add -f` anything from this list, and never put dotfiles in `public/` (everything there is served publicly).

## Styling

Tailwind CSS v4 via `@tailwindcss/postcss`; no `tailwind.config.js`. Theme tokens (colours, fonts) are defined with `@theme` in `app/globals.css`. Fonts come from `next/font/google` (Playfair Display + Inter in the root layout; Lora on the scrapbook). Animation is framer-motion throughout; components are client components.

## Next.js 16 notes

- Turbopack is the default for `next dev`/`next build`; `turbopack` config is top-level in `next.config.ts`.
- Request APIs (`cookies()`, `headers()`, `params`, `searchParams`) are async — always `await`.
- Middleware is `proxy.ts` exporting `proxy()`.
- When unsure, read `node_modules/next/dist/docs/` rather than relying on memory.
