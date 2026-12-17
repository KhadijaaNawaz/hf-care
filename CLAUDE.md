# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

HF Care marketing site (AI-powered RPM / CCM / post-discharge care platform), built and synced with **Lovable**. Read `AGENTS.md` first. In short: don't rewrite pushed git history, keep the connected branch working, and don't hand-edit what Lovable manages (`supabase/migrations/`, `drizzle/`, generated files, secrets, the AI gateway and connectors).

## Commands

The package manager is Bun (`bun.lock`, `bunfig.toml`). npm also works, per the README.

```sh
bun install
bun run dev          # vite dev server
bun run build        # production build (nitro, Cloudflare Worker target)
bun run lint         # eslint (prettier is enforced through eslint)
bun run format       # prettier --write .
bun run test         # vitest run (jsdom)
bunx vitest run src/test/app-routing.test.tsx   # single file
bunx vitest run -t "matches a page"             # single test by name
```

`bunfig.toml` blocks package versions less than 24h old. Ask the user before adding any entry to `minimumReleaseAgeExcludes`.

## Architecture

- **Stack:** TanStack Start (SSR, React 19) + TanStack Router (file-based) + TanStack Query, Tailwind v4, shadcn/ui (new-york style, components in `src/components/ui`), lucide icons. Path alias `@/*` → `src/*`.
- **Vite config:** `@lovable.dev/vite-tanstack-config` already registers tanstackStart, React, Tailwind, tsconfig paths, nitro, devtools and the `@` alias. Do not add those plugins again. Never set `ssr.external`/`resolve.external`, and never add compression. The `server: { entry: "server" }` option points the server build at `src/server.ts`.
- **Request pipeline:**
  - `src/server.ts` wraps the TanStack server entry and turns h3's swallowed `{"unhandled":true,"message":"HTTPError"}` 500s into the HTML error page from `src/lib/error-page.ts`.
  - `src/lib/error-capture.ts` (imported first) patches `console.error` to keep stacks and cause chains.
  - `src/start.ts` registers `requestMiddleware: [errorMiddleware, csrfMiddleware]`. Add to these arrays; never replace them. CSRF protection for server functions depends on this.
  - Never compress response bodies or set `content-encoding`, because the edge already compresses.
- **Routing:**
  - Routes live in `src/routes/`; see `src/routes/README.md` for naming (`$id`, `{-$opt}`, `$` splat, `_layout`). Don't use Next.js/Remix conventions (`src/pages`, `app/layout.tsx`).
  - `src/routeTree.gen.ts` is generated, so don't edit it.
  - `__root.tsx` holds the HTML shell, the 404 and error components (which report to Lovable via `src/lib/lovable-error-reporting.ts`), fonts and global `head()`. Keep its `<Outlet />`.
  - Every content route sets its own `head()`. Don't put `og:image` on the root.
- **Server-only code:** name it `*.server.ts` or use `@tanstack/react-start/server-only`. ESLint forbids the Next.js `server-only` package.
- **Data:** `getRouter()` in `src/router.tsx` creates one `QueryClient` per request, passed through router context. Never make it module-level, because the SSR cache would leak between requests.
- **Styling:**
  - `src/styles.css` is the Tailwind v4 entry; there is no tailwind.config or PostCSS config. All `@import`s go at the top and must be local packages; load remote fonts with `<link>` in `__root.tsx`.
  - Colors are oklch tokens on shadcn variables in `:root`/`.dark`, mapped to utilities in `@theme inline`.
  - The landing page (`src/routes/index.tsx`) mostly uses hand-written semantic classes scoped under `.hf-site` in `styles.css`, with brand variables such as `--ink`, `--teal` and `--paper`, rather than Tailwind utilities. Follow that pattern when editing it.
- **Homepage scroll storytelling:**
  - `src/hooks/use-scroll-story.ts` runs one rAF loop that writes scroll progress as CSS variables: `--pin` and `--enter` on `[data-scroll]` elements; `--stick-top` and `--cover` on `[data-stick]` sticky panels that later sections slide over.
  - All motion is CSS in `styles.css` under `.is-motion`. The page sets that class only when `STORY_MOTION_QUERY` matches (≥821px wide, ≥680px tall, motion allowed). Otherwise the base rules give a static layout, so base styles must stand on their own.
  - Use the individual `translate`/`scale`/`rotate` properties for scroll motion. Several elements run keyframe animations on `transform`, which would override a scroll-driven `transform`.
  - Program stages are timed by `--pin` thresholds in CSS that must match `PROGRAM_PIN`/`programAt` in `src/routes/index.tsx`. Build steps use the class `.sb*` with an `--at` value.
  - `useHeaderTone` (same file) samples the backgrounds under the fixed header and sets its `data-tone` to light or dark. Decorative full-bleed backgrounds must be real, hit-testable elements, not pseudo-elements, or the header can't detect them.
- **Lottie:** `src/components/lottie-player.tsx` lazy-loads `lottie-web/build/player/lottie_light` (SVG only, no expressions) on the client and plays only while on screen. Animation JSON lives in `public/animations/` as brand-recolored copies.
- **TypeScript is strict:** `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` and `noPropertyAccessFromIndexSignature` are on. For example, use conditional spreads instead of passing `undefined` to optional props.
- **Tests:** Vitest + jsdom + Testing Library. Tests match `src/**/*.{test,spec}.{ts,tsx}`, and setup is in `src/test/setup.ts`. The routing test matches routes without rendering or running loaders.
- **Prettier:** 100-column lines, double quotes, trailing commas.
