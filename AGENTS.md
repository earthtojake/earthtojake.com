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
`cookies()` or `headers()`. Read query strings client-side; put redirects in `worker/index.js`.

## Key Gotchas

- **Do not use `src/pages/`** — Next.js reserves that directory for Pages Router. Page-level components live in `src/views/`.
- **Most components need `"use client"`** — they use hooks, browser APIs, and DOM manipulation. App Router page files that render these must include the directive.
- **No webpack config** — Next.js 16 uses Turbopack by default. The `next.config.js` should stay minimal.
- **Tailwind via PostCSS** — configured in `postcss.config.mjs` using `@tailwindcss/postcss`, not a Vite plugin.
- **All text is lowercase** — global `text-transform: lowercase` in CSS. Don't use uppercase.
- **Drawing JSON presets are generated** — don't hand-edit files in `src/components/drawings/`.
- **Deployment** — Cloudflare Workers with static assets, configured via `wrangler.jsonc`. `npm run deploy` builds the static export (`out/`) and runs `wrangler deploy`, which reads `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` from the environment. `worker/index.js` redirects `earthtojake.com` to `https://www.earthtojake.com` and handles `/random`; everything else is served from `out/`.
- **Analytics** — Cloudflare Web Analytics, enabled on the zone (automatic setup), so there is no analytics code in the app.
- **Email sign-up** — the forms (`src/components/SignupForm.tsx`, and `SignupDialog.tsx` behind the home nav's "get updates") post `{ email, source, hp }` to `https://api.earthtojake.com/subscribe`; `source` is the spot (`nav`, `home`, `footer`). A sign-up is remembered in the browser.
