# Cartway — a website for a driveways and paving company

A complete, static website for a driveway and paving contractor: home page,
ten service pages (each drive surface shown on a plan), a portfolio of example
jobs (with before-and-after views when the owner adds a genuine pair), About,
Service areas, Contact, a six-step **request** form, Privacy and a real 404 —
plus the owner dashboard at `/admin/`. The design is a plan of the front of a
house: the hero is a front garden drawn from above (the paving shown as a
detail), and **the Setting-Out** lets visitors set out their own front — how
wide and deep, how many cars, a path, a border, the surface and the kerb — and
see where the bays go (or that they do not fit), where the rain runs, what
England's planning rule for front gardens means for that layout and what the
dropped kerb needs, then send it with their request. The surfaces are a
drawing's key; the footer is the pavement, the kerb and the road. Anybody (set
wide for headlines, narrow for plan labels) and Host Grotesk on concrete grey
and tarmac, with one Pennant-slate accent (DESIGN.md).

It runs on the **Service Business Engine** (`@profitstudio/service-business-engine`
1.0.0 from npm, pinned exactly — see `service-business-engine.lock.json`):
Supabase stores requests, content and projects; the engine supplies the
request form logic, the owner dashboard, the pages search engines read, the
email worker and the setup command. This starter adds only the design.

> **Cartway is demonstration content.** The business, its contact details and
> its example jobs are invented. The bundled photographs are real **stock
> photographs** (Pexels licence, not MIT — PHOTOS.md), never work this
> business did. Replace them with your own before you publish. The website
> describes planning and highway rules in general terms; it is not legal
> advice, and it never quotes a price.
## Who does what

An AI coding agent (or you, in a terminal) can do everything except what needs
**your** accounts, your domain and your decisions:

| Only you | Steps |
|---|---|
| Create the Supabase project and copy its two public values | 5 |
| Verify your sending domain in Resend (DNS records at your domain host) and create two sending-only keys | 6 |
| Create a Supabase access token; type it and the two keys into `.sbe/setup.env` yourself — never into a chat — and revoke the token afterwards | 7 |
| Your photographs and words; the owner password (from the emailed link); a test email; switching on online requests | 8, 10 |
| Upload the website to your host (or connect your host to the agent); decide when the site goes public | 10 |

Everything else — installing, checking, `setup`, `doctor`, building, the
search-engine pages, the photo sizes — is the agent's (AGENTS.md).

## Ten steps from download to a live website

**1. Get the files.** On GitHub, press **Code → Download ZIP** and extract it.
No GitHub account is needed (with one, you can create a repository from the
template instead). You need Node.js 22.12 or newer (the engine's setup command needs it).

**2. Install.**

```bash
npm ci
npm run verify:engine     # the engine is exactly the pinned, checksummed release
```

**3. Look at it.** `npm run dev` opens the website in **preview** mode: the
complete sample website, read-only — sending the form says “Preview — nothing
was sent or saved”. (`/admin/` says the dashboard is not connected yet.)

**4. Try the demo.** `npm run dev:demo` runs the whole thing in your browser,
dashboard included: send a request, then open `/admin/` and sign in — the
demo owner's details (`owner@cartway-drives.example` / `cartway-demo`) are already
filled in. Nothing leaves the browser.

**5. Create the Supabase project.** supabase.com → New project. Then Project
Settings → API Keys: copy the Project URL and the **publishable** key into a
new `.env` file (start from `.env.example`), with your website's address:

```bash
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_…
SITE_URL=https://www.your-domain.co.uk/
```

These values are public by design. Never put a secret key in `.env`.

**6. Prepare email.** In Resend, verify your domain and create two
sending-only API keys (request emails, password-reset emails) —
`node_modules/@profitstudio/service-business-engine/docs/EMAIL-SETUP.md`.

**7. Set up the project — one command.**

```bash
npx --no-install service-business-engine setup        # 1st run: creates .sbe/setup.env — open it: it lists every value
# fill in .sbe/setup.env (access token, Resend keys, owner email, sender, business name):
#   it is in a hidden folder — open it with  open -e .sbe/setup.env  (macOS),  notepad .sbe\setup.env  (Windows)
#   or your code editor; or leave a secret empty and setup asks for it at a hidden prompt in your terminal
npx --no-install service-business-engine setup --plan # what it will change
npx --no-install service-business-engine setup        # installs everything; asks you to type the project reference
npx --no-install service-business-engine doctor       # checks the website, the connection and the database
```

Then revoke the access token (supabase.com → Account → Access Tokens). Setup
removes it from `.sbe/setup.env` when it finishes, so `doctor` skips the
installation checks afterwards — setup has just verified them. Running setup
through an assistant (no terminal to type the reference in)? It stops and
asks you to confirm by running it again with `--project <ref> --yes` — only
once you have checked that reference is your project.

It installs the database, the email worker and the sign-in settings, creates
the owner account and adds Cartway's ten services and their questions
(`src/site/niche.ts`). Running it again never overwrites what the owner
changed in the dashboard.

**8. Make it yours — in code, usually nothing.** The business's words and
photographs are the owner's, edited in the dashboard once the website is online
(step 10). Only a few things are code (CUSTOMIZE.md lists every change and
where it is made). Upload photos as they are — from a phone or a camera: the
dashboard stores each in the sizes a website needs (a phone loads a small one)
and leaves out the file's location data.

**9. Build.**

```bash
npm run build        # → dist/ : every page written for search engines, 404.html, sitemap, robots, .htaccess
npm run serve        # check it locally the way a host serves it (real 404s)
```

The build reads the business's **published** data only and stops — with the
reason — if it cannot.

**10. Publish.** In Hostinger, make a **Node.js Web App**: Websites → Add
website → Web app. Choose **Upload your files** and select a ZIP of this
folder: `package.json` at the top, without `node_modules/`, `dist/`, `.git/`,
`.env` and `.sbe/` (which can hold secrets). Or keep the folder in its own
private GitHub repository and choose **Import your Git repository**. Framework
Vite, Node.js 22, build command `npm run build`, output directory `dist`, no
entry file, and the environment variables `VITE_SUPABASE_URL`,
`VITE_SUPABASE_PUBLISHABLE_KEY` and `SITE_URL` (plus `VITE_TURNSTILE_SITE_KEY`
with Turnstile, and `SITE_INDEXING=off` — exactly `off` — only for a staging
site). They are read at build time: after changing one, build again. No
Node.js server runs. To update the website later, press **Redeploy** and
upload a new ZIP, or push to `main`. If its address changes, run setup (step
7) again with the new `SITE_URL`, so the password-reset email returns to
`/admin/`. A host that only serves files works too: upload the **contents** of
`dist/` — including the hidden `.htaccess` — to the website's folder
(Hostinger: File Manager → `public_html`).
Open `https://<your site>/admin/` → **Forgot your password?** to set the
owner's password, and sign in. Then, in the dashboard:

- **Settings → Business details:** the website's address (setup fills it only for an `https://` address).
- **Settings → Contact methods:** phone and public email.
- **Website:** your words (read every section — the defaults are generic), then **Publish**.
- **Settings → Region and currency:** time zone and currency (prices appear only with a currency).
- **Settings → Service areas**, then **Services:** starting prices and photos (describe each photo, then save).
- **Settings → Email:** send a test email; when the provider accepts it, **Request form → Take requests online**.
- **Projects:** add and publish your work — then rebuild (push, or Redeploy in hPanel; or build and upload again) (README, “Publishing”).

Check the home page, a service page, `/quote/`, a project page (once you have
one) and an address that does not exist (it must show “Page not found”).

## Three modes

| | How | Data | The form | Search engines |
|---|---|---|---|---|
| **Preview** | `npm run dev` without `.env` | the demo's sample website, read-only | answers “Preview”, records nothing | — |
| **Demo** | `npm run dev:demo`, `npm run build:demo` | fictional, in this browser only (2 hours) | records in the browser; says “Demo request — it was not sent to anyone” | `noindex`, no sitemap |
| **Live** | `.env` present, `npm run build` | your Supabase project | stores the request, shows the reference | indexed (or `SITE_INDEXING=off`) |

A live website never falls back to the demo: without `.env` the build stops.
The demo makes no request to Supabase or Resend and asks for no real details.

## Publishing: what changes at once, what needs a build

| The owner changes… | On the website | In the pages search engines read |
|---|---|---|
| Words, photos, colours (Website → Publish) | at once | at the next build |
| A service (added, renamed, price, photo) | at once | at the next build |
| A project published | at once in lists; its own address works at once (through `404.html`) | at the next build |
| A project unpublished | at once | its old page stays until the next build — **rebuild** |

Until that build, a project published since answers through `404.html`:
visitors see it, but its HTTP status is 404, so search engines skip it. And a
page built before a change first shows the built words for a moment, then
the published ones — another reason to build again. So build again after
publishing or removing projects or services. A build
needs no secret: a scheduled build (e.g. a GitHub Action with the two public
values) is safe. **In the dashboard** (Website): *Save draft* keeps changes
private; *Preview* opens the website with the draft (only a signed-in owner
sees it); *Publish* makes it public; *Discard changes* returns the draft to
the published version. If two people edit at once, the dashboard says so and
lets you load their version or keep yours — nothing is overwritten silently.

## A security check on the form (optional)

Cloudflare Turnstile is a free check, usually invisible, that stops scripted
floods from using up the form's hourly limit. **It is off by default:**
without a site key the request form shows nothing extra and no Cloudflare script
loads. Turned on, Cloudflare checks each request before the database stores
it, and requests that skip the check are refused. Only you can do steps 1–3
(your Cloudflare account):

1. **Create a widget** at dash.cloudflare.com → **Turnstile** → **Add widget**
   (free; the domain need not be on Cloudflare). *Hostnames:* the website's
   own, exactly as visitors type them (`www.your-domain.co.uk`, and
   `your-domain.co.uk` if the site answers there too). *Widget mode:*
   **Managed**. Cloudflare shows a **site key** and a **secret key**.
2. **The site key** is public — add it to `.env`:
   `VITE_TURNSTILE_SITE_KEY=0x4AAAA…`
3. **The secret key** goes in `.sbe/setup.env` as `TURNSTILE_SECRET_KEY=…`
   (type it yourself, like the other secrets; never in a `VITE_` variable —
   those are published, and the build refuses a secret there).
4. Run `npx --no-install service-business-engine setup`: it deploys the
   check's function and stores the secret. Then `npm run build`, upload
   `dist/`, and **run setup again** — it requires the check only once the
   build carries the site key, so the live form keeps working throughout.
   `doctor` confirms it.

The check appears on the **Check and send** step, just above **Send request**. In the demo
and in preview the engine shows a labelled, simulated check instead:
Cloudflare is never contacted. To turn it off: `TURNSTILE=off` in
`.sbe/setup.env`, run setup, then remove the site key and build again. If
your host sets a Content-Security-Policy, allow
`https://challenges.cloudflare.com` in `script-src` and `frame-src`.
Details (test keys, hostnames, what visitors see):
`node_modules/@profitstudio/service-business-engine/docs/EMAIL-SETUP.md`
(“Turnstile”) and `…/docs/API.md` (“Turnstile”).

## A staging copy

`SITE_INDEXING=off npm run build` makes a rehearsal build: `noindex` on every
page, no sitemap, `robots.txt` disallows everything, `.htaccess` sends
`X-Robots-Tag`. That is not access control — protect a private address with
your host's password protection, and keep **Taking online requests** off in
the dashboard outside controlled tests.

## Updating the engine

Update `service-business-engine.lock.json` to the new release (version,
integrity and SHA-256 from its release notes), then install that exact
version:

```bash
npm install --save-exact @profitstudio/service-business-engine@<version> && npm run verify:engine
npx --no-install service-business-engine upgrade --plan
npx --no-install service-business-engine upgrade
npm run build
```

Read the package's `CHANGELOG.md` first. (From 1.0.0-alpha.7, photos are
stored in several sizes when they are uploaded; photos uploaded with an older
engine keep one size and still work — upload them again in the dashboard to
give phones the smaller sizes.)

From 1.0.0-rc.1 there is one more database migration (0010, for the optional security
check): take a backup first (the engine's `docs/CLI.md`, “Before you
upgrade”), then run `upgrade`. It changes nothing for a website that leaves
Turnstile off.

## What is where

```
src/site/niche.ts        services and the questions the form asks (setup installs them)
src/site/content.ts      everything the owner edits in the dashboard, with defaults
src/site/demo.ts         the demo's fictional business, projects and requests
src/site/palette.ts      the approved accent colours
src/site/setting-out.ts  the Setting-Out's model: frontages, bays, the rain, the read-out, the request link
src/components/SettingOut.tsx  the Setting-Out (the plan drawing, the controls, the card)
src/components/Hero.tsx  the hero's plan of a front garden and its detail callout
src/site/templates.tsx   the pages written at build time (same React components)
src/pages, components    the design
src/quote/QuoteForm.tsx  the request form layout (rules: the engine's form controller)
src/styles/index.css     every style; tokens at the top
photos.json, public/photos   the bundled photographs (PHOTOS.md)
tests/                   browser, accessibility and no-JavaScript checks
```

## Checks

```bash
npm run typecheck
npm run build:demo && npx playwright install chromium webkit firefox && npm test
```

The tests build and serve the demo, then check every page in Chromium,
WebKit and Firefox at five widths (no horizontal scrolling, nothing hidden),
with JavaScript switched off (every page readable and linked), with axe
(WCAG 2.2 AA rules, states of the Setting-Out included), the request form
from service to receipt (with the postcode-district offer, the questions that
change per service and the urgent notice: a hole that has opened up, a smell
of gas), the Setting-Out by mouse and keyboard — cars that do not fit, the
rain, the planning read-out, the kerb — and its link into the form (answers
applied once, only where the service asks), what the form never asks, the
before-and-after control by keyboard, a late web font that must not re-wrap
the hero, and the 404. The demo is served on port 4340 for the tests (`npm run
serve` serves a build on 4180 by default; the reviews of this starter used
`node scripts/serve.mjs dist --port 4200`).

`npm test` also builds the demo a second time with Cloudflare's test site key
(`scripts/build-turnstile-demo.mjs` → `dist-turnstile/`, git-ignored) to check
the optional security check: shown, simulated, and never contacting Cloudflare.

## For AI coding agents

Read `AGENTS.md`.

## Licence

The code, styles and documents: MIT (LICENSE). The photographs, the fonts and
the engine keep their own terms (ASSETS.md, PHOTOS.md).
