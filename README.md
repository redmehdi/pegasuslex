# pegasuslex

Public website of **Pegasus Justice** — <https://pegasuslex.eu>.

An independent initiative born in Oujda, Morocco: memory, land and justice. The site is
written in Spanish, with Darija (Arabic script, right-to-left) versions of the homepage
and the manifesto.

- **Stack:** Astro 7 + TypeScript, Markdown content collections, plain CSS. No React.
- **Output:** fully static (`dist/`). No database, no server code, no LLM credentials.
- **Runtime for the build:** Node.js 22 (≥ 22.23.4, required by Astro 7) and npm.

---

## Local development

```bash
nvm use            # .nvmrc → Node 22 (any 22.x ≥ 22.23.4)
npm ci             # install exact versions from package-lock.json
npm run dev        # dev server at http://localhost:4321 (shows drafts, marked BORRADOR)
npm run check      # Astro + TypeScript diagnostics
npm run build      # astro check + static build into dist/
npm run preview    # serve dist/ at http://localhost:4321 — what production will look like
```

`npm run build` runs `astro check` first, so a type error fails the deployment instead of
shipping. The build prints one expected warning,
`The collection "directory" does not exist or is empty`. It is harmless: the directory is
empty on purpose (see below).

Optional: `npm run og` regenerates the Open Graph image (`public/og/pegasus-justice-og.png`)
from the hero artwork.

---

## Deploying on Hostinger (Node.js / Web App from GitHub)

The Astro project is at the repository root so that Hostinger detects it.

1. **Push** this repository to GitHub and merge into `main`.
2. In **hPanel → Websites → Create site** (or *Add website*), choose **Node.js / Web App**,
   then **Import Git repository**.
3. Authorise GitHub if asked, select this repository and the **`main`** branch.
4. Build settings:

   | Setting            | Value                                  |
   | ------------------ | -------------------------------------- |
   | Framework preset   | **Astro**                              |
   | Node.js version    | **22.x** (must be ≥ 22.23.4)           |
   | Install command    | `npm ci` (or Hostinger's default `npm install`) |
   | Build command      | `npm run build`                        |
   | Output directory   | `dist`                                 |
   | Root directory     | `/` (repository root)                  |

5. Optional environment variable (build time): `PUBLIC_CONTACT_EMAIL=contact@…`. See
   [Contact address](#contact-address).
6. Deploy. Hostinger gives the site a temporary preview URL.
7. **Verify the preview:**
   - Homepage shows the hero, «La justicia se defiende de pie», both buttons work.
   - Navigation: Inicio, Nuestra lucha, Iniciativas (and its 4 pages), Manifiesto, Colabora.
   - On a phone: the «Menú» button opens and closes the menu.
   - `/darija/` and `/darija/manifiesto/` render right-to-left; the language switch
     appears only on the homepage and manifesto.
   - `/sitemap-index.xml` and `/robots.txt` load.
   - `/nuestra-lucha/que-paso-con-las-tierras-de-nuestros-abuelos/` returns **404**
     (the draft must not be published).
8. **Connect the domain** `pegasuslex.eu` from the site's *Domains* section. Either point
   the domain's nameservers to Hostinger or add the DNS records hPanel shows you. Then
   enable SSL and make `https://pegasuslex.eu` the primary domain (redirect `www` to it).

### Settings to confirm in hPanel

These depend on Hostinger's current interface. Check them; I could not verify them from
here:

- [ ] The exact **Node 22 patch version** offered. Astro 7.4 needs **≥ 22.23.4**. If only an
      older 22.x is available, tell me: we can pin a different Astro release (but versions
      up to 7.4.6 carry security advisories).
- [ ] The **Astro preset** fills in `npm run build` and `dist` (correct them if not).
- [ ] Whether the site is served as **static files** from `dist` (expected: no start command
      or entry file is needed). If a start command is required, use `npm run preview`
      only as a last resort and tell me.
- [ ] Whether **build-time environment variables** are supported (for `PUBLIC_CONTACT_EMAIL`).
- [ ] Whether **auto-deploy on push** to `main` is on.
- [ ] That `404.html` is used for unknown URLs and that URLs with a trailing slash
      (`/manifiesto/`) are served from `manifiesto/index.html`.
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

### Contact address

Set `PUBLIC_CONTACT_EMAIL` at build time (in hPanel, or in a local `.env` file — see
`.env.example`). When it is empty, «Colabora» lists the ways to help and states that the
contact channel is being prepared. It shows no form and no button that looks like it
submits. When it is set, «Comparte tu historia» and «Quiero colaborar» become `mailto:`
links with a pre-filled subject.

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
astro.config.mjs          site URL, static output, sitemap (+ hreflang es/ary)
src/config/site.ts        site name, navigation, contact address, language pairs
src/content.config.ts     schemas: stories, directory
src/content/              Markdown stories (drafts), directory JSON
src/data/initiatives.ts   the four initiatives and their honest status
src/layouts/              BaseLayout (SEO, header, footer), StoryLayout, InitiativeLayout
src/components/           Hero, Header (accessible mobile menu), Footer, ShareWhatsApp…
src/pages/                es pages, darija/ pages, 404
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

**1. Public website (now).** Astro + TypeScript, static output, deployed on Hostinger
through the Node.js Web App option from GitHub (`main`), served at `pegasuslex.eu`.

**2. Future application.**

- Front end: React + TypeScript at `app.pegasuslex.eu`.
- API: Java / Spring Boot, packaged with Docker, deployed on **Render (Frankfurt)**.
- Database: PostgreSQL on Render, same region (Frankfurt), for EU data residency.
- The public website stays static and only links to the app.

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
pegasuslex.eu (Astro, static, Hostinger)
        │ links
        ▼
app.pegasuslex.eu (React + TS) ──► Spring Boot API (Docker, Render Frankfurt)
                                        ├─► PostgreSQL (Render Frankfurt)
                                        ├─► Reviewed sources by jurisdiction
                                        └─► LLM provider (server-side)
```
