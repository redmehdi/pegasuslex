# pegasuslex

Public website of **Pegasus Justice** — <https://pegasuslex.eu>.

An independent initiative that documents discrimination and builds multilingual resources
for people defending their rights. The site is published in four editions:

| Edition | URL | Homepage headline |
| ------- | --- | ----------------- |
| English (default) | `https://pegasuslex.eu/` | Dignity travels with you. |
| Français | `https://pegasuslex.eu/fr/` | La dignité vous accompagne. |
| Español | `https://pegasuslex.eu/es/` | La dignidad viaja contigo. |
| العربية (Modern Standard Arabic, RTL) | `https://pegasuslex.eu/ar/` | كرامتك ترافقك أينما ذهبت |

Moroccan Darija may be added later for selected stories, guides or community resources.

- **Stack:** Astro 7 + TypeScript, Markdown content collections, plain CSS. No React.
- **Pages:** pre-rendered to static HTML at build time.
- **Forms:** a small Node.js server (Astro `@astrojs/node`, standalone) handles the
  registration form and the newsletter, and saves them in **Hostinger MySQL**.
  Newsletter sign-ups use double opt-in by email (SMTP).
- **Runtime:** Node.js 22 (≥ 22.23.4, required by Astro 7) and npm.

---

## Local development

```bash
nvm use            # .nvmrc → Node 22 (any 22.x ≥ 22.23.4)
npm ci             # install exact versions from package-lock.json
cp .env.example .env   # then fill in DB_* (and SMTP_* if you want emails)
npm run dev        # dev server at http://localhost:4321 (shows drafts, marked BORRADOR)
npm run check      # Astro + TypeScript diagnostics
npm run build      # astro check + build: public pages → dist/client/, Node server → dist/server/
npm start          # run the production server with .env if present, port 8080 by default
npm run preview    # same, through Astro's preview command
```

Database helpers (read `DB_*` from the environment or `.env`):

```bash
npm run db:check     # test the connection and count rows
npm run db:migrate   # create the tables from db/schema.sql
npm run db:cleanup   # apply db/cleanup.sql (retention rules)
```

`npm run build` runs `astro check` first, so a type error fails the deployment instead of
shipping. The build prints one expected warning,
`The collection "directory" does not exist or is empty`. It is harmless: the directory is
empty on purpose (see below).

To try the forms locally without Hostinger, run a throwaway MariaDB:

```bash
docker run -d --name pj-db -e MARIADB_ROOT_PASSWORD=root -e MARIADB_DATABASE=pegasus \
  -e MARIADB_USER=pegasus -e MARIADB_PASSWORD=pegasus -p 127.0.0.1:3306:3306 mariadb:10.11
# .env → DB_HOST=127.0.0.1  DB_NAME=pegasus  DB_USER=pegasus  DB_PASSWORD=pegasus
```

Optional: `npm run og` regenerates the four localized Open Graph images
(`public/og/pegasus-justice-og-<lang>.png`) from the hero artwork.

---

## Forms and database

| Form | Where | Saved in | Notes |
| ---- | ----- | -------- | ----- |
| **Registration** (share your story / get involved) | `/participate/#register` (and `/fr/`, `/es/`, `/ar/`) | `registrations` | Name, email, how to help, message; optional country, city, languages, phone; optional newsletter opt-in. With SMTP configured, `NOTIFY_EMAIL` receives the registration ID, category and form language. |
| **Newsletter** | Footer of every page, in all four languages | `newsletter_subscribers` | Status `pendiente` → `confirmado` after the email link → `baja` after unsubscribing. |

How it works:

- Endpoints: `POST /api/registration`, `POST /api/newsletter`. Confirmation and unsubscribe pages
  are localized: `/<lang>/newsletter/confirm/?token=…`, `/<lang>/newsletter/unsubscribe/?token=…`.
  Messages, result pages and emails use the language the visitor submitted in (stored in
  `locale`). These pages ask for a
  button click, so email scanners that open links can't confirm or unsubscribe by
  themselves.
- **The tables are created automatically** on the first submission (`CREATE TABLE IF NOT
  EXISTS`). You can also import `db/schema.sql` in phpMyAdmin or run `npm run db:migrate`.
- Works **without JavaScript** (normal form post → thank-you or error page). With JavaScript,
  results and field errors appear inline. Errors are announced to screen readers and the
  first invalid field gets focus.
- Protection: Astro's built-in CSRF check (cross-site posts get 403), a hidden honeypot
  field for bots, a rate limit of 8 submissions per 10 minutes per visitor, and server-side
  validation of every field. IPs are never stored in clear: only an HMAC with
  `IP_HASH_SALT`.
- Without SMTP, newsletter sign-ups are saved as `pendiente` and no email is sent. The page
  says that confirmation will be requested by email before anything is sent. Configure SMTP
  before promoting the newsletter.
- For registration notifications, configure SMTP and set `NOTIFY_EMAIL` to the recipient.
  The application saves the registration before sending the email and logs the registration
  ID if the configured notification fails.
- If the database is not configured or unreachable, the forms answer «El formulario no está
  disponible en este momento» (HTTP 503). For `ER_ACCESS_DENIED_ERROR`, verify the database
  user, password, database access and allowed source host in hPanel. The rest of the site
  keeps working.
- **Reading submissions:** hPanel → Databases → **phpMyAdmin** → tables `registrations` and
  `newsletter_subscribers` (Export → CSV for a list of confirmed subscribers:
  `WHERE status = 'confirmado'`). Each subscriber has an `unsubscribe_token`. Every
  newsletter you send must include
  `https://pegasuslex.eu/<lang>/newsletter/unsubscribe/?token=<unsubscribe_token>` (no `/<lang>`
  prefix for English).
- **Retention:** run `db/cleanup.sql` monthly (phpMyAdmin → SQL, or `npm run db:cleanup`). It
  deletes unconfirmed sign-ups after 30 days and registrations after 24 months, as promised
  on `/privacy/`.

### Environment variables

Set them in hPanel (Node.js app → Environment variables) and locally in `.env` (never
commit it). `PUBLIC_CONTACT_EMAIL` is read **at build time**; all the others are read
**at runtime**, so changing them only needs a restart.

| Variable | Required | Example / notes |
| -------- | -------- | --------------- |
| `DB_HOST` | yes | Use `127.0.0.1` for the Node app on the same Hostinger plan. For a remote client, use the hostname shown under External connections and allow that client’s IP. |
| `DB_PORT` | no | `3306` |
| `DB_NAME` | yes | `u123456789_pegasus` |
| `DB_USER` | yes | `u123456789_pegasus` |
| `DB_PASSWORD` | yes | The database user's password. |
| `DB_TLS` | for MySQL over TLS | Set to `true` and use the database server’s DNS hostname in `DB_HOST`. |
| `DB_TLS_CA_FILE` | for a private CA | Path to the provider’s PEM CA certificate, if required. The file also enables TLS. |
| `IP_HASH_SALT` | recommended | Random secret: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `SITE_URL` | recommended | `https://pegasuslex.eu`. Used in email links. Use the preview URL while testing. |
| `SMTP_HOST` | for outgoing email | `smtp.hostinger.com` |
| `SMTP_PORT` | for outgoing email | `465` (SSL) |
| `SMTP_USER` | for outgoing email | A Hostinger mailbox, e.g. `boletin@pegasuslex.eu` |
| `SMTP_PASSWORD` | for outgoing email | That mailbox's password |
| `MAIL_FROM` | no | `Pegasus Justice <boletin@pegasuslex.eu>` (defaults to `SMTP_USER`) |
| `NOTIFY_EMAIL` | no | Where to notify the team of new registrations. |
| `PUBLIC_CONTACT_EMAIL` | no | Public address shown on Colabora and the privacy page. |

---

## Deploying on Hostinger (Node.js Web App from GitHub)

The Astro project is at the repository root so that Hostinger detects it. The site now runs
as a **Node.js server** (it is no longer only static files), because the forms need to write
to MySQL.

### 1. Create the MySQL database

1. hPanel → **Databases → Management** (MySQL Databases).
2. Create a database and a user with a strong password. Note the database name, user and
   **host** that hPanel shows.
3. Open **phpMyAdmin** for the selected database and import [`db/schema.sql`](db/schema.sql)
   to initialise `registrations` and `newsletter_subscribers`. Existing tables are preserved.
   The app can also initialise them on the first submission if its MySQL user has the
   `CREATE` privilege.

### 2. (Recommended) Create the sending mailbox

hPanel → **Emails** → create e.g. `boletin@pegasuslex.eu` (needs the domain on Hostinger
email). Its SMTP server is `smtp.hostinger.com`, port `465`.

### 3. Import the app

1. Push this repository to GitHub and merge into `main`.
2. hPanel → **Websites → Create site / Add website** → **Node.js Web App** → **Import Git
   repository**. Authorise GitHub, choose this repository and the **`main`** branch.
3. Build and run settings:

   | Setting            | Value                                   |
   | ------------------ | --------------------------------------- |
   | Framework preset   | **Astro** (Node.js backend). Use **Other** if needed to set the entry file. |
   | Node.js version    | **22.x** (must be ≥ 22.23.4)            |
   | Root directory     | `/`                                     |
   | Install command    | `npm ci` (or the default `npm install`) |
   | Build command      | `npm run build`                         |
   | Output directory   | `dist` (contains the client files and Node build) |
   | Start command (Node mode) | `npm start`                      |
   | Entry file (Node mode, if asked) | `dist/server/entry.mjs`   |

4. Add the **environment variables** from the table above. Set `PUBLIC_CONTACT_EMAIL`
   before the build, because it is used at build time.
5. Deploy. Hostinger gives a temporary preview URL.

### 4. Verify the preview

- [ ] The four homepages `/`, `/fr/`, `/es/`, `/ar/`; navigation and mobile menu; the
      language switcher from `/our-story/`; Arabic right-to-left on a phone.
- [ ] `/sitemap-index.xml`, `/robots.txt`, `/privacy/`, `/cookies/` load. `/manifiesto` redirects to `/es/manifesto/`.
- [ ] `/es/our-story/que-paso-con-las-tierras-de-nuestros-abuelos/` returns **404** (draft).
- [ ] **Join us**: send a test. A success message appears and a row is added
      in phpMyAdmin → `registrations`.
- [ ] **Footer newsletter**: subscribe with your own address. A confirmation email arrives
      and the link → «Confirmar» sets `status = confirmado`.
- [ ] The unsubscribe link sets `status = baja`.
- [ ] If the form says «no está disponible», check the `DB_*` variables and the app logs.
- [ ] Delete your test rows afterwards.

### 5. Connect the domain

From the site's *Domains* section, connect `pegasuslex.eu`: either point the domain's
nameservers to Hostinger or add the DNS records hPanel shows. Enable SSL, make
`https://pegasuslex.eu` primary and redirect `www`. Set `SITE_URL=https://pegasuslex.eu`.

### Static mode vs. Node mode (and the 403 error)

The build produces two folders:

- `dist/client/` contains the prerendered pages, assets, and sitemap. Use this folder
  as the web root if publishing a static copy.
- `dist/server/` contains the Node server that handles the forms (`/api/registration`,
  `/api/newsletter`, newsletter confirm/unsubscribe). The standalone server uses
  `dist/client/` as its public directory.

The Astro configuration uses `output: 'server'` for deployment. Public pages opt into
pre-rendering and the standalone Node server serves them alongside the API.

If a static upload shows **403 Forbidden**, check that its web root contains the
`index.html` generated in `dist/client/`.

**For the forms to work**, Hostinger must *run* the Node server (start command `npm start`,
entry file `dist/server/entry.mjs`) and route requests for `/api/` to it. A GET request to
`/api/registration` should return 405 because the endpoint accepts POST only. A 404 on
POST means the registration endpoint isn't being reached. A 503 indicates the endpoint
is running but the database connection is unavailable.

If hPanel shows no **Runtime logs** and the API returns 404, review the latest deployment
under **Build and output settings**. Select a backend preset and set the entry file to
`dist/server/entry.mjs` so Hostinger runs the server. If the domain was set up by uploading
static files, deploy the repository as a **Node.js Web App** and connect the domain to
that app.

### Settings to confirm in hPanel

These depend on Hostinger's current interface. Check them; I could not verify them from
here:

- [ ] The exact **Node 22 patch version** offered (needs ≥ 22.23.4).
- [ ] Where to set the **start command / entry file** for a Node.js Web App (`npm start` →
  `node --env-file-if-exists=.env ./dist/server/entry.mjs`). The server listens on `PORT`, which Hostinger
      normally provides. If it needs a fixed host, set `HOST=0.0.0.0`.
- [ ] Use `DB_HOST=127.0.0.1` from the Node.js app on the same Hostinger plan. Use the
      External connections hostname and an allowed source IP for checks from your computer.
- [ ] **Environment variables** for Node.js apps: where they are set, and whether build-time
      variables (`PUBLIC_CONTACT_EMAIL`) are supported.
- [ ] The temporary preview domain ends in `.hostingersite.com` (allowed in
      `astro.config.mjs → security.allowedDomains`). If it is different, add it there or the
      forms may reject posts on the preview.
- [ ] Whether **auto-deploy on push** to `main` is on.
- [ ] HTTPS certificate active and `www` → apex redirect.

The repository connection, nameservers and production deployment are left for you.

---

## Site structure and the Pegasus Network

The site is organised around three reasons people visit: *I experienced discrimination*,
*I want to understand what happened*, *I can help*. Every page below exists in English (`/`),
French (`/fr/`), Spanish (`/es/`) and Arabic (`/ar/`, right-to-left).

| Main navigation | URL | What it holds |
| --------------- | --- | ------------- |
| Get support | `/support/` | Hub → **Housing discrimination in Spain** guide (`/support/housing-discrimination-spain/`), offices & associations, lawyers, CEDRE 021 |
| Redouane’s story | `/redouane/` | **Permanent URL** of the Barcelona feature: Watch / Listen / Read the report, chapters, dated timeline, press cards, live case updates |
| Pegasus Network | `/network/` | Organisations & offices (`/network/organisations/`), lawyers (`/network/lawyers/`), Work together board (`/network/work-together/`), registration (`/network/join/`) |
| News & reports | `/news/` | Sourced updates by type, article pages with a public correction log, RSS per language (`/news/rss.xml`, `/fr/news/rss.xml`…) |
| About Pegasus | `/about/` | Why we created Pegasus (`/about/why-we-created-pegasus/`, draft founder copy), the idea behind the name (`/our-story/`), Oujda, the association, AI tools, manifesto |

Old URLs redirect (301): `/our-story/barceloneta/` → `/redouane/`, `/directory/` → `/network/organisations/`.

**Sources.** Every fact about Provivienda, Observatori DESCA, CEDRE and Barcelona’s OND is
checked against the primary source listed in [`docs/sources.md`](docs/sources.md). Important:
the Provivienda report’s interviewee “Mehdi” is Mehdi El Madyouni, **not** Redouane — only
page 28 names Redouane Mehdi.

### How the network works (PJ-11 → PJ-15)

```
Apply (form) → verify email (link + button) → editorial review (/admin) → published
            → private manage link emailed → update (re-reviewed) or withdraw at any time
```

- **Organisations** (`/network/join/organisation/`): name, website, type (public office,
  NGO, migrant-led, housing, research), country, service area, languages, services,
  eligibility, public contact, optional guide/report. The representative’s name and email are
  private. Editorial features (Provivienda, Observatori DESCA, Barcelona OND, CEDRE —
  `src/data/network-features.ts`) show **External resource** until an authorised
  representative registers, chooses “We are already featured” and is approved: then they
  show **Network member**.
- **Lawyers** (`/network/join/lawyer/`): jurisdictions, practice areas, languages,
  remote/in-person, what they can genuinely offer (free first consultation, reduced fee,
  pro bono, workshop, referrals only), capacity, public contact. The professional register
  and number are private; the editor ticks “Registration checked” to publish a **Verified**
  badge. “Availability last confirmed” updates whenever the lawyer confirms or edits.
- **Work together** (`/network/join/opportunity/`): who, what, where, language, time,
  deadline. Responses are sent privately to the organiser (Reply-To = responder); nothing is
  published. Organisers mark requests Open / Filled / Completed from their manage link.
- **News**: editors publish sourced updates with translations in `/admin/news/`; approved
  members submit updates from their manage page. Each record has type (News, Case update,
  Research report, Community event), territory, original source, publication date, last
  substantive update, translations and editor. Approving an update immediately refreshes the
  news index, homepage, RSS, the organisation profile (`org_key`) and the related case page
  (`related_case`: `redouane` or `hamid`) — these pages are server-rendered, so no rebuild is
  needed. Editing with a correction note adds a dated public entry under “Corrections and
  changes”.

All submissions live in MySQL (tables in `db/schema.sql`), never in the Astro content
collections or `dist/`.

### Editors (`/admin/`)

```bash
npm run editor:create -- editor@pegasuslex.eu "Editor Name"   # prints a password once
npm run db:seed                                               # 3 sourced news items (idempotent)
```

Set `NOTIFY_EMAIL` so editors receive an email when something is waiting for review. The
dashboard (English only) uses a 12-hour session cookie scoped to `/admin` — the only cookie the
site itself sets, documented on the cookie page.

### The housing guide (PJ-13)

The incident worksheet runs entirely in the browser: nothing is stored or sent. **Download my
timeline** builds an HTML file on the device; **Find support near me** opens the directory
filtered to Spain. The section on recordings is intentionally a placeholder until a
**qualified local lawyer** has reviewed country-specific guidance.

### Testing the journeys

The five PJ-16 journeys (visitor, association, lawyer, editor, activist) were tested in all
four languages against a local MariaDB and a mail catcher (98/98 checks). To repeat locally,
run a throwaway MariaDB and Mailpit, point `DB_*` and `SMTP_*` at them, and **do not** use the
production `.env`.

## Content and editorial rules

### Stories (`src/content/stories/<lang>/*.md`)

Every story starts as a draft (`draft: true`). Drafts:

- render only in `npm run dev`, with a red **BORRADOR** banner and `noindex`;
- are **never built** in production: no page, no link on the «Our story» page in any language, no sitemap entry.

The draft `es/que-paso-con-las-tierras-de-nuestros-abuelos.md` (Spanish only, `translationKey: abuelos-land`) contains placeholders only
(`[Pendiente: …]`). No facts, names, documents or allegations are invented.

The story layout (`src/layouts/StoryLayout.astro`) has these sections, all set in
frontmatter:

| Field           | Purpose                                                                 |
| --------------- | ----------------------------------------------------------------------- |
| `testimony`     | Family accounts, shown as testimony. In production **only entries with `consent: true` are shown**. |
| `timeline`      | Events, each marked `documentado`, `testimonio` or `por-verificar`.    |
| `sources`       | Documents: what each one **establishes** and what it does **not**.      |
| `openQuestions` | What is still unknown.                                                  |

**To publish:** replace every placeholder with sourced content, review it, set
`draft: false` and `publishedAt`. Published stories get a **WhatsApp share** button with
their canonical URL and title.

### Verified directory (`src/content/directory/entries.json`)

The structure for the *Red de migrantes y diásporas* is ready. It is empty until real,
verified organisations are supplied. See `src/content/directory/README.md`.

### Contact address and privacy

- `PUBLIC_CONTACT_EMAIL` (build time) adds an email link on the participation page and a
  privacy contact on `/privacy/` (all languages). Without it, the privacy page tells people to use the form.
- **Before opening the forms to the public**, set `PRIVACY.controller` in
  `src/config/site.ts` to the legal name of the person or organisation responsible for the
  data. Review `/privacy/` in each language: the retention periods are 24 months for registrations and
  30 days for unconfirmed sign-ups.

### Hero artwork

The transparent [Pegasus in flight](src/assets/pegasus-in-flight.webp) was created with
built-in ImageGen using the illustration in `src/assets/pegasus-placeholder.svg` as a
reference. Astro serves responsive sizes on the homepage and founder page. The home
artwork rises into place once and respects the visitor’s reduced-motion preference.
The Arabic edition mirrors it to face the headline.

Run `npm run og` after changing the illustration to regenerate all four share images.
Arabic lettering requires an Arabic system font such as Noto Naskh Arabic.

<details>
<summary>Image generation prompt</summary>

```text
Use case: sketch-to-render
Asset type: transparent website hero illustration for Pegasus Justice
Image 1 is the current Pegasus artwork. Use its charcoal-black body, ember-red eye accent, and thin red wing edge as the visual reference. Redraw it as one powerful Pegasus in flight with a more expressive and realistic horse face.
A heroic black stallion soars up toward the upper left in a dynamic three-quarter view. Show a clearly readable eye and profile, sculpted cheekbones, flared nostrils, alert ears, a strong neck and chest, and a mane swept back by the wind. Its forelegs tuck naturally in the air as two huge feathered wings open in a strong upstroke, with one high wing silhouetted prominently. Give the horse realistic equine anatomy and exactly four legs. Include the whole horse, tail, hooves and wing tips within a nearly square composition, with a small even margin.
Render it as refined cinematic editorial illustration with graphite and cool silver highlights that stay legible on a nearly black website, a restrained red rim along parts of the feathers, and a small warm ember catchlight in the visible eye. The face is the focal point. The mood is confident, graceful and powerful.
Genuinely transparent background with clean edges. The art should contain the one Pegasus alone. No lettering, scenery, ground, frames, or extra objects.
```

</details>

### Languages and translations

**How it is organised**

- `src/i18n/config.ts`: the locales (`en` default at `/`; `fr`, `es`, `ar` prefixed), the
  route paths, and helpers. **URL slugs are the same in every language**
  (`/manifesto/`, `/fr/manifesto/`…), so the equivalent page is always predictable and a
  shared or bookmarked URL stays in its language. There is no automatic redirect based on
  the browser language.
- `src/i18n/ui/<lang>.ts`: typed UI dictionaries for navigation, buttons, form labels and
  messages, directory filters, accessibility labels, result and error pages, emails and SEO
  descriptions. `en.ts` defines the shape: TypeScript fails `npm run check` if another
  language misses a key.
- `src/content/pages/<lang>/<key>.md`: long-form pages (founder's story, manifesto, the four
  initiatives, privacy, cookies). Entries are linked across languages by `translationKey`.
- `src/content/stories/<lang>/<slug>.md`: stories, linked by `translationKey`. A story may
  exist in only some languages.
- Arabic pages get `lang="ar" dir="rtl"`, the Noto Naskh / Noto Kufi Arabic typefaces
  (self-hosted), and CSS logical properties. Latin fragments inside Arabic text (the domain,
  the founder's name, dates, source titles) are isolated with `<bdi>`. Dates use each
  language's format, with Latin digits in Arabic.

**Language switcher.** «English · Français · Español · العربية» sits in a bar at the top of
every page, outside the mobile menu. Each link opens the equivalent page. If a translation
is missing, the link goes to that language's homepage and is tagged («home», «accueil»,
«inicio», «الرئيسية»), and the page shows a notice listing those languages.

**SEO.** Every page has a localized title, description and Open Graph tags
(`og:locale` + `og:locale:alternate`), a localized share image
(`public/og/pegasus-justice-og-<lang>.png`), a self-referencing canonical URL, and
reciprocal `hreflang` links to every existing translation, with English as `x-default`. The
sitemap lists published pages in all languages with their alternates. Drafts, thank-you,
error and newsletter pages are excluded.

**Adding or editing a translation**

1. UI text: edit `src/i18n/ui/<lang>.ts` (keep the same keys as `en.ts`).
2. A page: edit `src/content/pages/<lang>/<key>.md`. Keep `translationKey`, `urlSlug` and
   `number` identical across languages; quote YAML values that contain `: `.
3. A story in another language: add `src/content/stories/<lang>/<slug>.md` with the same
   `translationKey`. Keep source links and dates identical.
4. Run `npm run check && npm run build`.

**Old URLs.** The previous Spanish-only and Darija URLs redirect (301) to their new
equivalents: `/manifiesto` → `/es/manifesto/`, `/darija` → `/ar/`, etc. (see
`astro.config.mjs → redirects`).

**Needs human review before publication**

- The founder's origin story in all four languages
  (`src/content/pages/*/founder-story.md`).
- All Arabic editorial copy (`src/i18n/ui/ar.ts`, `src/content/pages/ar/`), by a native
  editor of Modern Standard Arabic.
- French copy, ideally by a native speaker.

### Founder's story: the Barcelona case

The four editions of `/our-story/barceloneta/` share the chronology and archive in
`src/data/barcelona-case.ts`. Add an interview, correction or court update to
`BARCELONA_SOURCES` with its original title, outlet, URL, publication date, language
and a short caption in each language. Use `status: 'draft'` while checking an entry,
then switch it to `'published'` to include it in the archive. Reference the source ID
from `BARCELONA_TIMELINE` if it supports a timeline entry. Use `reportedBy` when the
date is the source's publication date. A later procedural update needs a dated source
or a court document cleared for publication.

The opening and closing prose lives in `src/content/pages/<lang>/barceloneta.md`.
See [the editorial record](editorial/barcelona/README.md) for private review captures
and reuse status.

### Advertising (Google AdSense)

- Publisher ID `ca-pub-1396567798016930`, set in `src/config/site.ts → ADSENSE`.
- The AdSense loader script is added in `<head>` (`src/layouts/BaseLayout.astro`) **only on
  pages that allow ads**. Exclusions are language-neutral paths (`AD_EXCLUDED_PATHS`), so
  they apply identically to `/`, `/fr/`, `/es/` and `/ar/`:
  - **With ads (8 per language):** homepage, initiatives and their four pages, directory,
    manifesto.
  - **Never ads:** the founder's story, the Barceloneta feature and published stories, participation/registration,
    newsletter pages, form errors, privacy, cookies, and every `noindex` page (drafts,
    thank-you pages, 404).
- `public/ads.txt` declares the publisher (`google.com, pub-1396567798016930, DIRECT,
  f08c47fec0942fa0`).
- The privacy and cookie pages (all four languages) describe AdSense, consent and the
  pages without ads. Keep them in sync if the exclusions change.

**Required in your AdSense account before ads are served in Europe:**

1. **Sites → add `pegasuslex.eu`** and request review (the script on the homepage and
   `ads.txt` allow verification once the site is live).
2. **Privacy & messaging → European regulations → create and publish a GDPR consent
   message** for `pegasuslex.eu`, in English, French, Spanish and Arabic. Google requires a
   certified consent platform for visitors in the EEA, UK and Switzerland. Google's own
   message is certified and is delivered by the same script, so no code change is needed.
   Enable its **privacy and cookie settings link** so visitors can change their choice, as
   the cookie policy says.
3. Choose **Auto ads** or create ad units. Auto ads only appear on pages that load the
   script, so the exclusions above are respected.

---

## AI agents and machine-readable data

The site describes itself to AI agents as well as to people:

- **robots.txt** declares Content Signals (`search=yes, ai-input=yes, ai-train=no`) and names each AI crawler: search engines and assistants are allowed, training crawlers (GPTBot, ClaudeBot, CCBot, Google-Extended…) are refused.
- **Sitemaps** carry `<lastmod>`: the latest commit date for pre-rendered pages, and row dates for news, organisations and requests (`src/pages/sitemap-live.xml.ts`).
- **JSON-LD** on every page (`src/lib/structured-data.ts`): Organization, WebSite and the page (AboutPage, ContactPage, CollectionPage, a NewsArticle on news items). Add the organisation's public profiles to `ORG.sameAs` in `src/config/site.ts`.
- **/llms.txt** summarises the site and links its key pages (`src/lib/agent.ts`).
- **Homepages** (`/`, `/fr/`, `/es/`, `/ar/`) answer `Accept: text/markdown` with Markdown and send a `Link` header pointing to the Markdown version, llms.txt and the MCP server card (`src/middleware.ts`).
- **MCP server** at `/mcp`: read-only, stateless JSON-RPC over POST with the tools `get_site_overview`, `list_news`, `list_organisations` and `list_open_requests` (`src/pages/mcp.ts`, `src/lib/server/agent-tools.ts`). It is described at `/.well-known/mcp/server-card.json`.
- **WebMCP**: every page registers the same tools with `navigator.modelContext` when the browser supports it (`src/scripts/webmcp.ts`). The newsletter form is annotated with `toolname`/`tooldescription`.

Quick checks after a deploy:

```sh
curl -sI https://pegasuslex.eu/ | grep -i '^link'
curl -s -H 'Accept: text/markdown' https://pegasuslex.eu/ | head
curl -s https://pegasuslex.eu/.well-known/mcp/server-card.json | head
curl -s -X POST https://pegasuslex.eu/mcp -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

## Project structure

```
astro.config.mjs          site URL, Node adapter, CSRF/allowed domains, sitemap
db/schema.sql             MySQL tables (registrations, newsletter_subscribers)
db/cleanup.sql            retention clean-up
scripts/db.mjs            db:migrate / db:check / db:cleanup
src/i18n/                 locales, routes, typed UI dictionaries (en, fr, es, ar)
src/config/site.ts        site name, contact address, privacy settings, ad exclusions
src/config/forms.ts       stable form option values
src/data/barcelona-case.ts  shared sources for the Barcelona case (all languages)
src/lib/server/           database pool, validation, newsletter logic, mail, security
src/pages/api/            POST /api/registration, POST /api/newsletter
src/content.config.ts     schemas: stories, directory
src/content/              pages/<lang>/, stories/<lang>/ (Markdown), directory JSON
src/layouts/              BaseLayout (SEO, header, footer), StoryLayout, InitiativeLayout
src/components/           Hero, Header (accessible mobile menu), Footer, ShareWhatsApp…
src/pages/[...lang]/      every page, generated for /, /fr/, /es/, /ar/
src/pages/404.astro       one 404 page in all four languages
public/                   favicon, robots.txt, localized og images
scripts/build-og.mjs      regenerates the four Open Graph images
```

SEO: see [Languages and translations](#languages-and-translations). The sitemap is at
`/sitemap-index.xml`.

Accessibility: semantic landmarks, skip link, visible focus ring, AA contrast (ember red
is used for text only in its lighter `#E2554B` variant). The mobile menu works with
keyboard (Enter/Space, Escape) and touch. Without JavaScript the menu is shown expanded
and all content is readable.

---

## Architecture: now and next

**1. Public website (now).** Astro + TypeScript, pre-rendered pages plus a small Node.js
server for the registration and newsletter forms, which store data in Hostinger MySQL.
Deployed on Hostinger through the Node.js Web App option from GitHub (`main`), at
`pegasuslex.eu`.

**2. Future application.**

- Front end: React + TypeScript at `app.pegasuslex.eu`.
- API: Java / Spring Boot, packaged with Docker, deployed on **Render (Frankfurt)**.
- Database: PostgreSQL on Render, same region (Frankfurt), for EU data residency.
- The public website keeps its own forms and MySQL; it links to the app. Registrations
  can be migrated to PostgreSQL later if the app takes them over.

**3. Future AI integration.**

- Spring Boot calls the LLM **server-side only**. No model keys in the browser or in this
  repository.
- Retrieval uses **reviewed sources organised by jurisdiction** (country). Each source
  carries its publication date and last human review date.
- Answers show **citations** and state **uncertainty** explicitly. They identify the
  decision and deadlines in a letter and suggest questions for a professional. They are
  not legal advice.
- Phase 1 uses **example (fictional) letters** only. Handling private documents comes
  later, once access control, retention and deletion rules are defined.
- Languages: Spanish and Darija first; Arabic and French planned.

```
pegasuslex.eu (Astro + Node forms, Hostinger) ──► Hostinger MySQL
        │ links
        ▼
app.pegasuslex.eu (React + TS) ──► Spring Boot API (Docker, Render Frankfurt)
                                        ├─► PostgreSQL (Render Frankfurt)
                                        ├─► Reviewed sources by jurisdiction
                                        └─► LLM provider (server-side)
```
