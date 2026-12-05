# pegasuslex

Public website of **Pegasus Justice** — <https://pegasuslex.eu>.

An independent initiative born in Oujda, Morocco: memory, land and justice. The site is
written in Spanish, with Darija (Arabic script, right-to-left) versions of the homepage
and the manifesto.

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
npm run build      # astro check + build into dist/ (dist/client + dist/server)
npm start          # run the production server (dist/server/entry.mjs), port 8080 by default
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

Optional: `npm run og` regenerates the Open Graph image (`public/og/pegasus-justice-og.png`)
from the hero artwork.

---

## Forms and database

| Form | Where | Saved in | Notes |
| ---- | ----- | -------- | ----- |
| **Registro** (share your story / collaborate) | `/colabora/#registro` | `registrations` | Name, email, how to help, message; optional country, city, languages, phone; optional newsletter opt-in. The team gets a short notice at `NOTIFY_EMAIL` (without the message). |
| **Boletín** (newsletter) | Footer of every page (Spanish and Darija) | `newsletter_subscribers` | Status `pendiente` → `confirmado` after the email link → `baja` after unsubscribing. |

How it works:

- Endpoints: `POST /api/registro`, `POST /api/newsletter`. Confirmation and unsubscribe pages:
  `/newsletter/confirmar/?token=…`, `/newsletter/baja/?token=…`. These pages ask for a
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
- If the database is not configured or unreachable, the forms answer «El formulario no está
  disponible en este momento» (HTTP 503). The rest of the site keeps working.
- **Reading submissions:** hPanel → Databases → **phpMyAdmin** → tables `registrations` and
  `newsletter_subscribers` (Export → CSV for a list of confirmed subscribers:
  `WHERE status = 'confirmado'`). Each subscriber has an `unsubscribe_token`. Every
  newsletter you send must include
  `https://pegasuslex.eu/newsletter/baja/?token=<unsubscribe_token>`.
- **Retention:** run `db/cleanup.sql` monthly (phpMyAdmin → SQL, or `npm run db:cleanup`). It
  deletes unconfirmed sign-ups after 30 days and registrations after 24 months, as promised
  on `/privacidad/`.

### Environment variables

Set them in hPanel (Node.js app → Environment variables) and locally in `.env` (never
commit it). `PUBLIC_CONTACT_EMAIL` is read **at build time**; all the others are read
**at runtime**, so changing them only needs a restart.

| Variable | Required | Example / notes |
| -------- | -------- | --------------- |
| `DB_HOST` | yes | Shown in hPanel → Databases (often `localhost` for apps on the same plan; confirm). |
| `DB_PORT` | no | `3306` |
| `DB_NAME` | yes | `u123456789_pegasus` |
| `DB_USER` | yes | `u123456789_pegasus` |
| `DB_PASSWORD` | yes | The database user's password. |
| `IP_HASH_SALT` | recommended | Random secret: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `SITE_URL` | recommended | `https://pegasuslex.eu`. Used in email links. Use the preview URL while testing. |
| `SMTP_HOST` | for newsletter | `smtp.hostinger.com` |
| `SMTP_PORT` | for newsletter | `465` (SSL) |
| `SMTP_USER` | for newsletter | A Hostinger mailbox, e.g. `boletin@pegasuslex.eu` |
| `SMTP_PASSWORD` | for newsletter | That mailbox's password |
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
3. Optional: open **phpMyAdmin** and import `db/schema.sql`. If you skip this, the app
   creates the tables on the first submission.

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
   | Framework preset   | **Astro** (then check the fields below) |
   | Node.js version    | **22.x** (must be ≥ 22.23.4)            |
   | Root directory     | `/`                                     |
   | Install command    | `npm ci` (or the default `npm install`) |
   | Build command      | `npm run build`                         |
   | Start command      | `npm start`                             |
   | Entry file (if asked) | `dist/server/entry.mjs`              |
   | Output directory (if asked) | `dist`                         |

4. Add the **environment variables** from the table above. Set `PUBLIC_CONTACT_EMAIL`
   before the build, because it is used at build time.
5. Deploy. Hostinger gives a temporary preview URL.

### 4. Verify the preview

- [ ] Homepage, navigation, mobile menu, Darija pages (`/darija/`, `/darija/manifiesto/`).
- [ ] `/sitemap-index.xml`, `/robots.txt` load. `/privacidad/` loads.
- [ ] `/nuestra-lucha/que-paso-con-las-tierras-de-nuestros-abuelos/` returns **404** (draft).
- [ ] **Colabora → Regístrate**: send a test. A green message appears and a row is added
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

### Settings to confirm in hPanel

These depend on Hostinger's current interface. Check them; I could not verify them from
here:

- [ ] The exact **Node 22 patch version** offered (needs ≥ 22.23.4).
- [ ] Where to set the **start command / entry file** for a Node.js Web App (`npm start` →
      `node ./dist/server/entry.mjs`). The server listens on `PORT`, which Hostinger
      normally provides. If it needs a fixed host, set `HOST=0.0.0.0`.
- [ ] The MySQL **host** to use from the Node.js app (`localhost` or the hostname shown in
      hPanel). Also check whether remote access must be enabled.
- [ ] **Environment variables** for Node.js apps: where they are set, and whether build-time
      variables (`PUBLIC_CONTACT_EMAIL`) are supported.
- [ ] The temporary preview domain ends in `.hostingersite.com` (allowed in
      `astro.config.mjs → security.allowedDomains`). If it is different, add it there or the
      forms may reject posts on the preview.
- [ ] Whether **auto-deploy on push** to `main` is on.
- [ ] HTTPS certificate active and `www` → apex redirect.

The repository connection, nameservers and production deployment are left for you.

---

## Content and editorial rules

### Stories (`src/content/stories/*.md`)

Every story starts as a draft (`draft: true`). Drafts:

- render only in `npm run dev`, with a red **BORRADOR** banner and `noindex`;
- are **never built** in production: no page, no link in «Nuestra lucha», no sitemap entry.

The draft `que-paso-con-las-tierras-de-nuestros-abuelos.md` contains placeholders only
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

- `PUBLIC_CONTACT_EMAIL` (build time) adds an email link on Colabora and a privacy contact
  on `/privacidad/`. Without it, the privacy page tells people to use the form.
- **Before opening the forms to the public**, set `PRIVACY.controller` in
  `src/config/site.ts` to the legal name of the person or organisation responsible for the
  data. Review `/privacidad/`: the retention periods are 24 months for registrations and
  30 days for unconfirmed sign-ups.

### Hero artwork (placeholder)

`src/assets/pegasus-placeholder.svg` is an **original placeholder** drawn for this
project: a dark winged horse, standing, head raised. It is not final artwork.

To replace it:

1. **Preferred:** a new SVG with the same `viewBox="0 0 800 800"`. Keep the class names
   `pj-glow`, `pj-horse`, `pj-wing`, `pj-feathers`, `pj-edge` (the wing's leading edge) and
   `pj-glint` (same path as `pj-edge`) so the ember-light animation keeps working. Save it
   over the placeholder.
2. **Raster image:** add an optimised WebP/AVIF (about 1600×1600, < 200 KB, licence on
   file) and swap `<Pegasus …/>` in `src/components/Hero.astro` for Astro's `<Image>`
   with `loading="eager"` and explicit `width`/`height`. The ember sweep would then need
   its own overlay path.
3. Run `npm run og` to regenerate the social image.

The animation is CSS-only. It plays once: a thin ember line runs along the wing, followed
by a subtle reveal. The heading and buttons are visible immediately. With
`prefers-reduced-motion: reduce`, the final still composition is shown.

### Darija

`src/pages/darija/index.astro` and `src/pages/darija/manifiesto.astro` (`lang="ary"`,
`dir="rtl"`). Other pages link to the Spanish versions and label them «(بالإسبانية)».
**Have a native Darija speaker review these texts before launch.**

---

## Project structure

```
astro.config.mjs          site URL, Node adapter, CSRF/allowed domains, sitemap
db/schema.sql             MySQL tables (registrations, newsletter_subscribers)
db/cleanup.sql            retention clean-up
scripts/db.mjs            db:migrate / db:check / db:cleanup
src/config/site.ts        site name, navigation, contact address, privacy settings
src/config/forms.ts       form options and messages (es / ary)
src/lib/server/           database pool, validation, newsletter logic, mail, security
src/pages/api/            POST /api/registro, POST /api/newsletter
src/pages/newsletter/     confirm / unsubscribe pages (server-rendered)
src/content.config.ts     schemas: stories, directory
src/content/              Markdown stories (drafts), directory JSON
src/data/initiatives.ts   the four initiatives and their honest status
src/layouts/              BaseLayout (SEO, header, footer), StoryLayout, InitiativeLayout
src/components/           Hero, Header (accessible mobile menu), Footer, ShareWhatsApp…
src/pages/                es pages, darija/ pages, privacidad, thank-you/error pages, 404
public/                   favicon, robots.txt, og image
scripts/build-og.mjs      regenerates the Open Graph image
```

SEO: each page has a title, description, canonical URL, Open Graph and Twitter tags, and
`hreflang` alternates where a Darija version exists. The sitemap is generated at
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
