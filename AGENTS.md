# For AI coding agents — the Cartway starter

A static website for a driveways and paving company on the Service Business
Engine (`@profitstudio/service-business-engine` 1.0.0 from npm, pinned: `service-business-engine.lock.json`). Vite 8 + React 19 + TypeScript,
plain CSS. The engine's own rules come first — read them in the installed
package:

```
node_modules/@profitstudio/service-business-engine/docs/AGENT-GUIDE.md   rules for agents (secrets, setup, exit codes)
node_modules/@profitstudio/service-business-engine/docs/VITE.md          build, pages, hosting
node_modules/@profitstudio/service-business-engine/docs/API.md           every function
```

## Rules

1. **Engine boundaries.** Use only the package's public entries
   (`virtual:service-business-engine`, `…/form`, `…/react`, `…/demo`,
   `…/vite`, the root). Never import from `node_modules/…/dist/*` paths, never
   query a table, never put a secret anywhere in this folder. Never build a
   second dashboard: `/admin/` is the engine's.
2. **The form's rules are the engine's.** `src/quote/QuoteForm.tsx` lays out
   the controller's state; validation, request keys, retries, paused and
   changed forms and the urgent notice stay in the controller. The
   Setting-Out's answers are applied once, only into empty answers, only for
   questions the chosen service asks and only with options it offers — keep
   it that way.
3. **Pages are written at build time.** `src/site/templates.tsx` renders the
   same components as the browser from **published** data; `main.tsx` takes
   the HTML over (hydration). Anything that renders differently on the server
   and in the browser (dates of "now", random values, browser-only APIs during
   the first render) breaks it — use `useMounted()` for browser-only parts.
   The Setting-Out renders its default plan on both, and changes only after a
   visitor's choice (or `?surface=`, read in an effect).
4. **Content is bounded.** New owner-editable content goes into
   `src/site/content.ts` with a default and a stable id; never an unrestricted
   page builder. Accent colours only from `ACCENTS` (contrast-checked:
   `node scripts/check-contrast.mjs`).
5. **Honesty.** Cartway and its examples are demonstration content; the
   bundled photographs are real stock photographs (Pexels licence, PHOTOS.md),
   never presented as this business's work. Never generate photographs with
   AI, never add a visible stock credit or branding, never pair unrelated
   photos as a before and after, never invent reviews, ratings,
   certifications, memberships, years in business, guarantees or warranties.
   Demo data stays fictional (`.example`, drama-range numbers). Paving
   especially: **no prices or price calculators, no material performance
   claims** ("lasts 25 years", "frost-proof", "never stains",
   "maintenance-free"), no promise that planning permission is not needed or
   that a kerb will be approved, no "24/7" or emergency service.
6. **The rules are said in general terms.** England's front-garden rule
   (permeable, or draining to a permeable area, or permission over 5 m²),
   with flats, listed buildings, Article 4 areas and Wales named as different;
   the highway authority's approval for a dropped kerb; the surface 150 mm
   below the damp-proof course; covers and meters reachable. The sentences
   live in `src/site/setting-out.ts` (`readout()`) and `content.ts`
   ("Before anything is dug"). Keep them true; the site is not legal advice.
7. **Not an emergency line.** A hole that has opened up: keep away, the water
   company or the council; a smell of gas: 0800 111 999. The niche's
   `urgentNotice` and the `ground` question's `urgentOptions` carry it into
   the form — keep them.
8. **The form never collects what it must not.** Areas and postcode districts
   only (no street address), no bank details or deposits, no access codes or
   when the house is empty, no measurements required. Do not add such
   questions.
9. **The Setting-Out is computed.** `src/site/setting-out.ts` works the plan
   out from fixed tables (no randomness: the build and the browser must draw
   the same SVG). Its surfaces' `service` values are service slugs in
   `src/site/niche.ts`; the answers it sends are option ids of `cars`,
   `size`, `uses`, `kerb`, `where`, `block_type`, `gravel_grid` and
   `stone_type`. Keep them in step.
10. **Modes never stand in for each other.** No demo or preview fallback in a
    live build; the demo makes no network request.
11. **Upgrading the engine** — README "Updating the engine"; always
    `npm run verify:engine` afterwards.
12. **The security check is the engine's and optional.** `src/quote/QuoteForm.tsx`
    uses `useTurnstile` + `<Turnstile>` (README, “A security check on the
    form”). Never load Cloudflare's script yourself; never put the Turnstile
    secret key in a `VITE_` variable (it goes in `.sbe/setup.env`). Off — no
    `VITE_TURNSTILE_SITE_KEY` — nothing renders and nothing loads.

## Checks before you finish

```bash
npm run typecheck && npm run build:demo && npm test
```
