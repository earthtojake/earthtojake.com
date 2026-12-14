# AGENTS.md

See [CLAUDE.md](./CLAUDE.md) for full project context, tech stack, and structure.

## Quick Reference for Agents

- **Build:** `npm run build` (Next.js production build)
- **Typecheck:** `npm run typecheck` (knip + tsc — run before pushing)
- **Dev:** `npm run dev` (Next.js dev server with Turbopack)
- **Preview:** `npm run preview` (static export served locally by `wrangler dev`)
- **Deploy:** automatic on every push to `main` (Cloudflare Workers Builds; pull requests get a Preview). By hand: `npm run deploy` (static export + `wrangler deploy`)

## Routing

This project uses the **Next.js App Router** (`src/app/`). Routes:

| Route | File | Description |
|-------|------|-------------|
| `/` | `src/app/page.tsx` | Home — interactive whiteboard portfolio |
| `/projects` | `src/app/projects/page.tsx` | Projects list |
| `/photos` | `src/app/photos/page.tsx` | Photo gallery |
| `/funfacts` | `src/app/funfacts/page.tsx` | Fun facts list |

To add a new route, create `src/app/<route>/page.tsx`. Every route must be statically renderable
(`output: "export"`): no server-only features such as `searchParams` props, `redirect()`, API routes,
`cookies()` or `headers()`. Read query strings client-side; put redirects and server endpoints in `worker/` (`worker/index.ts`).

## Key Gotchas

- **Do not use `src/pages/`** — Next.js reserves that directory for Pages Router. Page-level components live in `src/views/`.
- **Most components need `"use client"`** — they use hooks, browser APIs, and DOM manipulation. App Router page files that render these must include the directive.
- **No webpack config** — Next.js 16 uses Turbopack by default. The `next.config.js` should stay minimal.
- **Tailwind via PostCSS** — configured in `postcss.config.mjs` using `@tailwindcss/postcss`, not a Vite plugin.
- **All text is lowercase** — global `text-transform: lowercase` in CSS. Don't use uppercase.
- **Drawing JSON presets are generated** — don't hand-edit files in `src/components/drawings/`.
- **Deployment** — Cloudflare Workers with static assets, configured via `wrangler.jsonc`. `npm run deploy` builds the static export (`out/`) and runs `wrangler deploy`, which reads `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` from the environment. `worker/index.ts` redirects `earthtojake.com` to `https://www.earthtojake.com`, handles `/random` and `POST /api/subscribe` (the email sign-up list, `worker/subscribe.ts`); everything else is served from `out/`.
- **Sign-up list** — `src/components/SignupForm.tsx` posts `{ email, source, hp }` to `/api/subscribe`, which writes to the D1 database `email-list` (binding `SIGNUPS`, schema in `migrations/`). `source` names the spot on the site (`home` for the home page's closing block at `#newsletter`, `footer` on the other pages, `nav` for the dialog behind the home nav's "get updates" button, `src/components/SignupDialog.tsx`) and must be in the worker's `SOURCES`. The endpoint is write-only; Workers Builds can't apply D1 migrations, so apply a new one by hand (`npx wrangler d1 migrations apply email-list --remote`). Locally: `npx wrangler d1 migrations apply email-list --local`, then `npm run preview`. Previews share the production database, so delete test sign-ups made there.
- **Analytics** — Cloudflare Web Analytics, enabled on the zone (automatic setup), so there is no analytics code in the app.
