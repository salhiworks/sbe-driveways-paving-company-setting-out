# Making Cartway yours

Most of the website is the owner's to change in the dashboard, without code.
A few things are code on purpose: the layout, the services' questions, the
Setting-Out's drawing and the rules it follows, the colours a design can
carry, the bundled photographs.

## In the dashboard (`/admin/`)

**Settings** — the business's name (it is the wordmark, the page titles and
the footer), phone, email, address, messaging link, the website's address,
**Region and currency** (language, time zone, currency — prices show only
once a currency is chosen), **Service areas** (name + postcode beginnings: they
become the GL-style stencils on the home and areas pages), taking online
requests on or off, the urgent notice, **Email** (the sender name and address
request emails come from — change the sender name too when you rename the
business). The default words of the website name no business and no town:
read every section of **Website** anyway and make it yours.

**Services** — names, summaries, descriptions, starting price and price note,
a photo per service, which services are offered, and the request form's
questions. In a description, lines that start with `- ` become the **What it
includes** list on the service page; blank lines separate paragraphs. A new
service of your own appears under "Other work" in the key.

**Projects** — the portfolio: title, place (a neighbourhood, never a street
address), month, services, summary, story and photos. Give a pair of photos
the roles **Before** and **After** with the same pair number and the project
page shows a before-and-after comparison — only for a genuine pair of the same
drive, from the same place. Only published projects are public.

**Website** — the words and pictures of `src/site/content.ts`:

| Section | What it controls |
|---|---|
| Brand | logo (optional; otherwise the name is set as the wordmark beside the dropped-kerb mark), accent colour (Pennant slate, Tarmac, Brindle, Heather slate, Lichen — every one keeps text readable), the short descriptor beside the name |
| Home page — top | the line above the headline, the headline (put words between `*asterisks*` to draw the string line between two pins under them), the introduction, **the photo inside the plan** (shown as "Detail A": a photograph of one of your surfaces taken from directly above works best), the button, the second link (by default it jumps to the Setting-Out) |
| The Setting-Out | show it or not, its title, introduction and small print, and **your note for each surface** (block paving, permeable blocks, resin-bound, tarmac, gravel in a grid, setts, not decided). The drawing, the typical sizes and the rules it reads out are code. Keep the notes general: the plan is never a design or a quotation for a particular drive |
| Before anything is dug | the title and introduction of the checks band, the title and text of each check (the planning rule for front gardens, the dropped kerb, the damp-proof course, what runs underneath, listed buildings and conservation areas, trees and roots) and the **"not an emergency line"** sentence (shown on the home page, the contact and request pages and in the footer). Keep them true and general — they are not legal advice |
| Home page — sections | the services title ("Key to the surfaces") and introduction, the examples title and introduction, the five steps of "From a request to a finished drive", the closing call to action |
| About page | title, introduction, text, photo, up to four principles |
| Service areas page | title, introduction, photo (the list itself is in Settings) |
| Contact page | introduction, when you answer (optional) |
| Questions and answers | up to eight, shown on Contact and on the request page |
| Privacy page | the text. **Check it against how you really handle requests before publishing** |
| Footer | short line, legal line (company number…), Instagram, "Owner sign-in" link on or off |
| Search engines | the home page's description |

Save draft → Preview → Publish. Published words show at once; the pages search
engines read change at the next build (README, "Publishing").

## Your registrations, memberships, guarantees and insurance

The demo names none, because a demonstration business has none. If you are a
member of a trade association or a manufacturer's approved-installer scheme,
are approved by a council to build vehicle crossings, or give a written
guarantee on your work — or you hold **public liability insurance** — say so
**in your own words**, only when it is true and current: in the About text,
an answer in Questions and answers (the default "Are you insured?" answer only
says you give the details in writing with the quotation), or the footer's
legal line. State cover and guarantee terms exactly as your documents state
them. Never copy wording or a logo from another business or a scheme you are
not part of.

**Material claims.** The website says what each surface is and where the rain
goes — never how many years it lasts, that it is frost-proof, never stains or
needs no maintenance. If a manufacturer gives a written warranty for a product
you lay, quote it as theirs, with its conditions, and only for that product.

## Planning, kerbs and emergencies — keep them honest

- **The front-garden rule.** The defaults (the checks band, the Setting-Out's
  read-out, the questions' help) describe the rule in **England**: a new or
  replacement surface in a front garden needs no planning permission if it is
  permeable or drains to a permeable area on the property; more than 5 m² of a
  surface that sheds the rain onto the road needs it; flats, listed buildings
  and Article 4 areas are different. **Wales** has a rule of its own;
  **Scotland** and **Northern Ireland** have their own legislation. If you
  work outside England, rewrite **Before anything is dug** (planning) and the
  related answers, and change the read-out's sentences in
  `src/site/setting-out.ts` → `readout()` — always "we check with the
  council", never a promise.
- **Dropped kerbs.** The highway authority approves a new or wider crossing;
  some build it themselves (in the demo's Gloucestershire, the county council
  arranges its construction). Write how it works where you work, and never
  imply you can build one without the council's approval.
- **Emergencies.** The form is not a dispatch line. The niche's urgent notice
  (a hole that has opened up: keep away, the water company or the council; a
  smell of gas: 0800 111 999) appears when a visitor says a hole has opened
  up. Do not add "24/7" or "emergency call-out" words unless you really run
  one, with a phone line that is answered.

## Selling outside the UK

The demo business is in Cheltenham, so the samples are British: English as
written in the UK, pounds, the London time zone, metres and postcodes. A
business elsewhere changes these in the dashboard, without code:

- **Settings → Region and currency.** *Language and region* (a code such as
  `en-US`, `en-IE`) sets how dates and amounts are written and the language
  every page declares (`<html lang>`, written at the next build). *Currency* —
  choose it before entering prices: it cannot change once amounts are
  recorded. *Time zone* — request times follow it (a new installation starts
  on UTC). *Measurements* — metric or imperial (the Setting-Out's metres and
  the form's m² bands are code: `src/site/setting-out.ts` and
  `src/site/niche.ts`).
- **Postcode districts.** The form asks for an area and, optionally, the
  first half of a UK postcode ("GL52"), and offers to shorten a full postcode
  to its district. Elsewhere, relabel "Postcode district" in
  `src/quote/QuoteForm.tsx` (the offer only recognises UK postcodes and stays
  silent otherwise).
- **Phone numbers.** Write the public phone (Settings → Contact methods) the
  way your customers dial it. The call link keeps only the digits and a
  leading `+`.
- **Words that are code.** The form's own labels and the page furniture are
  English in `src/quote/QuoteForm.tsx` and `src/components`; the planning and
  kerb sentences are English rules (above).

## In the code

| To change | Edit | Then |
|---|---|---|
| The services and their questions for a **new** installation | `src/site/niche.ts` | `setup` installs them in a new project. On a running website, change them in the dashboard instead — never reuse an option id for a different meaning |
| The defaults of the dashboard's fields, or add a field | `src/site/content.ts` (+ the component that shows it) | Keep field ids: they are the stored keys |
| The accent colours the owner may choose | `src/site/palette.ts` → `ACCENTS` | Each must keep 4.5:1 as text on concrete (`#e7e5df`), slab (`#f3f2ee`) and flag (`#d9d6ce`), and with white text on it — `node scripts/check-contrast.mjs` |
| The Setting-Out's frontages, depths, surfaces, kerbs, typical sizes and its sentences | `src/site/setting-out.ts` (`FRONTAGES`, `DEPTHS`, `SURFACES`, `KERBS`, `BAY`, `readout()`) and `src/components/SettingOut.tsx` (the drawing) | A surface's `service` must be a slug in `niche.ts`; the answers it sends (`cars`, `size`, `uses`, `kerb`, `where`, `block`, `grid`, `stone`) must stay option ids of those questions (`PREFILL`) |
| Which group a service sits in on the key, its swatch, its photo, its rain note | `src/components/Blocks.tsx` → `GROUPS`, `Swatch`, `SERVICE_PHOTOS`, `SERVICE_RAIN`, `SERVICE_SURFACE` | — |
| Which step of the form a question appears on | `src/quote/QuoteForm.tsx` → `WORK_KEYS` ("The work"), `SPACE_KEYS` ("The space"), `SURFACE_KEYS` ("The surface"); every other question is on "Ground and timing" | — |
| Colours, type, spacing | `src/styles/index.css` (tokens at the top) | DESIGN.md says what each is for |
| The demo | `src/site/demo.ts` | Fictional data only: `.example` addresses, drama-range phone numbers |
| The address and indexing | `.env` → `SITE_URL`, `SITE_INDEXING=off` | — |

### Replacing the bundled photographs

The bundled photographs are real stock photographs under the Pexels licence
(PHOTOS.md; credits in ASSETS.md) — illustration, never your business's work.
They fill the hero's detail, the service pages and the About, Areas, Contact
and request pages until the owner uploads photos in the dashboard — the
dashboard's photos always win where there is a field for them. Projects never
use bundled photos on a live website.

To change the bundled set itself: put your masters (at least 2000 px wide) in
a folder **outside** the repository, edit `photos.json` (one entry per photo:
id, master file, widths, crop, alternative text), then in this folder:

```bash
npm install --no-save sharp@0.34.5          # once: the image tool (not part of the website)
node scripts/process-photos.mjs --masters <folder>
```

It writes AVIF and WebP at three or four widths to `public/photos/` and the
registry `src/site/photos.generated.ts`. Update PHOTOS.md with where each
photo came from and its licence. Never hotlink; never use a photo whose
licence you cannot state.

### What to leave alone

- The request form's rules (validation, request keys, retries, a changed
  form, a paused business, the urgent notice) belong to the engine's form
  controller. Change the layout in `src/quote/QuoteForm.tsx`, never the rules.
- `src/site/templates.tsx` renders the same components the browser does; the
  data it embeds is public data only. Never pass it anything private.
- The dashboard is the engine's (`/admin/`). Do not build another one.

## What the form never asks

The form asks for an area and a postcode district — never a street address —
and never for bank details, a deposit, access codes or when the house is
empty. It never asks the visitor to measure (sizes are rough bands, and
optional), and it never gives a price. If you change the questions in the
dashboard, keep it that way; you collect the full address once the customer
has accepted a quotation, by phone or email.
