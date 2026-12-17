# Qpaix Website Redesign – Project Handoff

> **For the AI assistant reading this:** this file is the complete context of the project so far
> (last updated **2026-12-15**, admin demo). Read it fully before making any change. The owner may continue from a
> different account, with only this file and the project folder, so do not ask them to repeat anything
> written here.

---

## 1. How to work with the owner (important)

- The owner writes in **romanized Gujarati mixed with English** (e.g. "aa section ma margin aapo").
  **Reply in the same romanized Gujarati style**, short and clear, with small tables where useful.
- **Explain the plan first, then build.** Work **step by step** and say what changed after each step.
  When the owner says "tame nakki karo" (you decide), pick the simplest good option, build it and explain why.
- After every change, **check it in the browser** (desktop ~1280–1440px, tablet 768px, mobile 375–390px):
  no sideways scroll, no broken images, no console errors. Say clearly what was verified.
- **Never push to GitHub.** Owner: *"github pan kai push nathi karvu, atyare ahiya j rakho"*. The owner pushes.
  **Do not commit** unless the owner asks.
- Do exactly what was asked. Don't reorder / rename things that were not mentioned.
- When the owner doesn't like a change ("na maja aavi", "je hatu ae j kari dyo"), **revert it fully**.
- Use **dummy content / Unsplash images** where real data is missing, mark them with `TODO` comments and
  tell the owner what is still dummy. Check every new Unsplash URL with `curl` (HTTP 200) before using it.
- Things the owner rejected before (don't suggest again): an icon next to the contact form heading;
  making all inner-page hero sections the same height (each page keeps its own hero height).

---

## 2. Project overview

| Item | Value |
|---|---|
| Company | **Qpaix Infitech Private Limited** – software, AI, data, cloud, IoT, drone & IT consulting, Ahmedabad |
| Old site | www.qpaix.com (outdated, being replaced) |
| Target clients | **Indian SMEs** (mainly Gujarat / India) |
| Scope now | **Front-end only** – plain **HTML + Tailwind CSS (Play CDN 3.4.16)** + vanilla JS, dummy content |
| Later | Backend / CMS + admin panel. **Not decided yet** – the owner will decide in a meeting with the CEO. My recommendation given: a headless CMS (e.g. Strapi) + rebuild the static pages on save. Until then: front-end only. |
| Folder | `C:\Users\DHAVAL\Downloads\Qpaix-Website` |
| GitHub | https://github.com/dhavalrathod-art/Qpaix-website (branch `main`) |
| Live (Vercel) | https://qpaix-website.vercel.app/ (auto-deploys from GitHub; preset "Other", no build step) |

### Company details (real, use these)
- **Email:** info@qpaix.com · **Phone:** +91 79 4605 9032 (WhatsApp link `917946059032` – to confirm)
- **Address:** 14th Floor, D&C Dynasty, Near Stadium Circle, C.G. Road, Swastik Society, Navrangpura, Ahmedabad, Gujarat 380009
- **Hours:** Mon – Sat, 10:00 AM – 7:00 PM (to confirm)
- **LinkedIn:** https://www.linkedin.com/company/qpaix-infitech-private-limited/ · Instagram / Facebook / YouTube URLs still `#`
- **No CEO / leadership content anywhere on the site.** The owner asked on 2026-12-15 to remove it completely (no CEO name, photo, message or contact). Do not add it back.

### Team (About page, in this order)
Rinkal Rathod (Java Developer), Hiten Jadavra (Java Developer), Darshan Ranpariya (Java Developer),
Avinash Chauhan (QA Engineer), Savan Aghera (Web Designer TL), Alka Singh (HR Executive),
Dhaval Rathod (UI & Web Designer), Sahil Bhavsar (AI Developer), Priya Mistri (AI Developer),
Shruten Parmar (Full Stack Developer), Neha Koyani (Java Developer).
Photos are dummy Unsplash portraits; LinkedIn URLs are `#`. Company has 30+ employees; more will come from the admin panel.

---

## 3. Design system

**Brand colour `#042439`** (logo navy), accent **cyan `#06B6D4`**. Tokens in `js/tailwind-config.js`:

| Token | Value | Use |
|---|---|---|
| `navy-900` / `navy-950` / `navy-700` | #042439 / #021624 / #0B3A5C | primary & headings / dark sections / hover |
| `accent-500` (`-50…700`) | #06B6D4 | CTAs, highlights (navy text on cyan, never white on cyan) |
| `canvas` · `ink` · `muted` · `line` | #F5F8FB · #0F172A · #64748B · #E2E8F0 | light bg · text · secondary text · borders |

- **Favicon (2026-12-17):** owner's white Q mark `img/q-fav.png` on brand navy #042439 → `favicon.ico` (16/32/48, site root), `img/favicon/` favicon-16/32/48.png (rounded square), apple-touch-icon.png (180, full square), icon-192/512.png. Every page and every generator head has 3 tags: icon .ico, icon 32 png, apple-touch-icon. Made with PowerShell System.Drawing (no npm).
- **Fonts:** headings *Plus Jakarta Sans* (`font-heading`), body *Inter*.
- **Reusable classes (`css/style.css`):** `.btn` + `.btn-primary / -accent / -outline / -outline-light / -ghost`, `.btn-sm / -lg`,
  `.btn-pill` (used everywhere in V2), `.eyebrow`, `.badge`, `.badge-navy`, `.card`, `.card-hover`, `.field` / `.field-label`
  (`select.field` has a custom arrow), `.icon-fill` (fills navy on parent `.group` hover), `.faq` / `.faq-icon`, `.dot-link`,
  `.u-link`, `.bg-grid`, `.bg-dots`, `.text-gradient`, `.burger`, `.wa-tab`, `shadow-lift`, `[data-reveal]` (scroll reveal),
  `data-count="50"` (number count-up, in `js/main.js`).
- `[hidden] { display:none !important }` is global.
- **Tailwind gotcha:** CDN styles load after `style.css`; use a more specific selector to override a utility.
- **Common V2 page pattern:** navy `bg-grid` banner (breadcrumb, big H1 with `.text-gradient`) → white card overlapping the
  banner (`-mt-16 md:-mt-20`) → sections → navy rounded band → FAQ → footer (big CTA comes from the footer).
- Style guide: `style-guide.html`.

---

## 4. Shared header / footer (`js/components.js`)

Every page has `<div id="site-header"></div>` … `<div id="site-footer"></div>` and loads `js/components.js` then `js/main.js`.

- **`SITE`** object: email, phone, WhatsApp, address, hours, social URLs – edit once, used everywhere.
- **`SERVICES`** (7) → `services/<slug>.html`: software-development, enterprise-ai, data-analytics, cloud-services,
  iot-solutions, drone-services, it-consulting.
- **`NAV`**: Home (plain link – the "Home versions" dropdown was **hidden on 2026-12-11**; `HOME_VERSIONS` const still exists,
  add `children: HOME_VERSIONS` to show it again), About, Services (mega menu), Industries, Portfolio, Blog, Careers.
- **Services mega menu:** 7 services on the left; on the right a **navy grid box "Explore everything we do"** with a
  **"View all services"** button → `services.html` (the old "Free consultation / Book a Free Call" box was removed on request).
  Mobile menu: "View all services" is a full-width outline button.
- **`<body>` attributes:** `data-page="home|about|services|industries|portfolio|blog|careers|contact|team"` (active menu),
  `data-header="pill"` (**Version 2 header + footer – use on every page**), `data-no-cta`.
- WhatsApp tab: fixed left edge, vertically centred. Root path is computed from the script URL (works in sub-folders).

---

## 5. Pages built (all Version 2 design)

| Page | File | Notes |
|---|---|---|
| Home | `index.html` | Hero slider (3 slides; each "Explore service" → its service page), About collage, Services switcher, Why Qpaix bento, Process, **Selected work** bento (3 cards → `portfolio/<slug>.html`), Tech marquee (each pill has the real logo in original brand colours in a small white circle, 2026-12-15; files in `img/tech/`: 15 from Devicon, OpenAI + Power BI from Simple Icons; React Native reuses react.svg), Insights. `css/home-v2.css`, `js/home-v2.js`. |
| Home V1 | `_archive/version-1/index-v2.html` | **Archived** 2026-12-11. `_archive/version-1/NOTES.md` says how to restore. Old live link `/index-v2.html` now shows Coming soon. |
| About | `about.html` | Banner (3 team photos cross-fade), story + stats, mission/vision, values, journey, team slider (`#team`), office + map. **Edit directly** (no generator). |
| Contact | `contact.html` | Form: **"Select a service" dropdown** (`#c-service`) + **budget dropdown** (row 1), timeline + source (row 2), message, NDA checkbox. Validation + thank-you only (**not connected**). A Vercel function + Resend version was built and then **removed on 2026-12-15 at the owner's request** (no hr@ mailbox / Resend account yet). If needed again: POST JSON to `/api/contact` (Vercel function `api/contact.js`, Resend REST API, env `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM`); the code is in git history (commit ee49e75). `contact.html?service=Cloud%20Services` pre-selects the service. Right column cards all 16px apart. |
| Blog list / details | `blog.html`, `blog/<slug>.html` (9) | Featured post, category chips, search. Details: cover hero, share rail, TOC, progress bar. `css/blog.css`, `js/blog.js`. |
| Services | `services.html` + `services/<slug>.html` (7) | Overview: banner, bento of 7 cards, "Not sure which service" box, process, engagement models, tech, FAQ. Detail: image hero + "Get a free quote" (→ contact with service pre-selected), overview, 6 offers, **"Why Qpaix" navy box and "How we work" 4 step cards as separate sections**, technologies (pills with logos, see below), related projects (→ case studies; "View all work" → `portfolio.html?service=<slug>`), FAQ, other services. |
| Careers | `careers.html` | Banner ("We're hiring for 5 roles"), perks, **5 dummy jobs** (Java ×2 openings, React, AI/ML, QA, UI/UX) with "View details" toggle, **one common apply form** (`#apply`; "Apply now" picks the role, scrolls, focuses), resume drop zone, HR email + call cards, hiring steps, FAQ. `careers.html?role=<slug>` works. `js/careers.js`. |
| Portfolio | `portfolio.html` + `portfolio/<slug>.html` (9) | **Blog-style list:** banner + stats, **big "Featured project" card** under the hero (project with `featured: true`), "All projects" heading + service filter chips (`js/portfolio.js`, `?service=<slug>`), 3-col cards, client voices, industries. Detail: image hero, facts card (client, industry → `industries.html#…`, service → service page, location, duration, team) + 3 results, challenge vs solution, 4 key features, result + tech + testimonial, prev/next, 3 more projects. |
| Industries | `industries.html` | **One page**, 8 blocks with anchors `#healthcare #education #agriculture #manufacturing #real-estate #retail #logistics #finance`. Banner, tile picker (jump links), each block: photo + stat, tagline, challenges, "What we build" (stacked under challenges – fixed a text overflow), related services, CTA + case-study link. Why Qpaix, FAQ. |
| Life at Qpaix | `team.html` | Footer link. Hero + photo collage, stats card, culture (6), **gallery** (20 photos, filter + **lightbox**, `js/team.js`), stories (trek, Della Adventure Park, box cricket, Christmas), recognition (award photos), "A day at Qpaix" (10:00–19:00), team voices (dummy quotes: Savan, Sahil, Avinash), perks + join us → careers. **Real photos** from the old site in `img/life/` (resized ≤1400px; white borders cropped from lonavala/mahabaleshwar). Old site videos return 404, so not used. |
| Privacy Policy / Terms | `privacy-policy.html`, `terms.html` | Built 2026-12-15 by `build-legal.js`. Same layout: navy banner ("Last updated" chip), sticky "On this page" list on desktop (highlights the current section), "In short" summary box, numbered sections, navy contact box, link to the other legal page. Text matches what the site really does: contact / careers / newsletter fields, services used (Vercel, Google Fonts, Google Maps, Tailwind CDN, Unsplash), no tracking cookies, Indian law (IT Act 2000, DPDP Act 2023), courts in Ahmedabad. TODO comments: confirm retention periods; add the Grievance Officer name if one is appointed. |
| Admin panel (DEMO) | `admin/index.html` (login), `admin/dashboard.html` | Built 2026-12-15 for the sir's demo. **Front-end only, no real security.** Footer link "Admin Login" (lock icon, opens a new tab) → `/admin/index.html`. Login set in `admin/js/admin-auth.js` (`DEMO`: admin@qpaix.com / admin@123, set by the owner 2026-12-15; the demo-access hint box was removed from the login page). Dashboard: overview (counts, quick "New …" buttons, recently updated, reset demo data, forms note), and 4 modules Blog posts, Portfolio, Team members, Job openings with search, status + category filter, add / edit (side drawer, required-field checks, auto URL slug, image upload or link, featured toggle), status switch (Published/Draft, Active/Hidden, Open/Closed) and delete with confirm. Seed data = current site content in `admin/js/demo-data.js` (rebuild: `build-admin-demo-data.js`). Changes are saved only in the browser (localStorage) and do **not** change the website pages. `admin/js/admin.js` describes each module once in `MODULES`. Pages have `noindex`. Header button left of the page title: on desktop it collapses the sidebar to icons only (84px, Q mark, tooltips; remembered in localStorage `qpaix-admin-collapsed`), on phones/tablets it opens the sidebar. |
| Coming soon | `404.html` | Vercel serves it for missing pages (absolute paths). |
| Style guide | `style-guide.html` | Internal reference. |

---

## 6. Admin-panel readiness

Every repeated item uses **one HTML template** with an `<!-- … admin fields: … -->` comment.
Field list for backend developers: **`docs/cms-fields.md`** – 1 Blog posts, 2 Blog categories, 3 Team,
4 Portfolio, 5 Contact form, 6 Job openings, 7 Job applications, 8 Services, 9 Industries, 10 Life at Qpaix.
Legal pages are not in the admin panel.
Keep adding a section there for every new collection.

---

## 7. Folder structure & tools

```
index.html  about.html  contact.html  blog.html  services.html  careers.html
portfolio.html  industries.html  team.html  404.html  style-guide.html
blog/  services/  portfolio/          generated detail pages
css/style.css  css/home-v2.css  css/blog.css
js/tailwind-config.js  js/components.js  js/main.js  js/home-v2.js  js/blog.js
js/careers.js  js/portfolio.js  js/team.js
img/            logo, 01–03.jpeg team photos, clients/ dummy logos, life/ real event photos (26)
docs/cms-fields.md                 admin field guide
_archive/version-1/  _archive/version-3/   removed home versions (+ NOTES.md)
.claude/        (git-ignored) serve.js, launch.json, CLAUDE.md, generators/
```

**Generators** (`.claude/generators/`, Node, write CRLF HTML). Edit the data/template, then run from the site root:

| Command | Writes | Data |
|---|---|---|
| `node .claude/generators/build-blog.js .` | `blog/*.html` | inside the file |
| `node .claude/generators/build-services.js .` | `services.html`, `services/*.html` | `services-data.js` |
| `node .claude/generators/build-careers.js .` | `careers.html` | inside the file |
| `node .claude/generators/build-portfolio.js .` | `portfolio.html`, `portfolio/*.html` | `portfolio-data.js` |
| `node .claude/generators/build-industries.js .` | `industries.html` | `industries-data.js` |
| `node .claude/generators/build-team.js .` | `team.html` | inside the file |
| `node .claude/generators/build-legal.js .` | `privacy-policy.html`, `terms.html` | inside the file (update `UPDATED` date when the text changes) |

Shared icons: `icons.js`. **Technology logos:** `tech-logos.js` maps every technology name to `img/tech/<file>.svg` (used by `build-services.js` → `techPill()`; Home marquee uses the same files). 63 files: brand logos in original colours from Devicon / Simple Icons; concepts and brands with no free logo (Tableau, Excel, Microsoft 365, Google Workspace, Nessus, LlamaIndex, Pinecone, Pix4D, DroneDeploy, LoRaWAN, Tally API, Multispectral sensors, Thermal cameras, RTK GPS, Firewalls, Endpoint security, ISO 27001, DPDP Act, Zero Trust) use a simple navy outline icon. A name missing from the map shows a plain pill. When adding a technology, add its logo file + map line. **Edit generated pages through their generator** (a direct edit is lost on the next run).
`about.html`, `contact.html`, `blog.html`, `index.html` are plain HTML – edit directly.

⚠️ `.gitignore` contains `.claude/`, so **the generators are NOT on GitHub**. They exist only in this folder.
If the project is cloned on another computer, the generators are missing. (Option to discuss with the owner:
move them to a tracked folder like `tools/generators/`.)

- **Local preview:** `node .claude/serve.js` → http://localhost:5500 (launch config name: `qpaix-site`; serves 404.html for missing pages).
- Git Bash `sed -i` turns CRLF into LF – files then show as modified with no real change. Prefer Node for edits.

---

## 8. History of decisions

1. Reviewed old qpaix.com: fake stats, lorem ipsum, dead links → full redesign.
2. Home V1, V2 (favourite), V3 built. V3 removed → `_archive/version-3/`. `index.html` = V2. **Only V2 design from now on.**
3. Built 404, About, Contact, Blog list + details.
4. A GitHub web-upload merge conflict once broke `blog.css`; advise pushing from the computer, not uploading on GitHub web.
5. **2026-12-11:** contact chips → dropdowns; hero-height experiment fully reverted; Careers built (one common form chosen as simplest);
   backend/CMS question answered, decision deferred to the CEO meeting; Services built; "Why Qpaix" and "How we work" split on
   service pages; Home dropdown hidden + V1 archived; mega menu "Free consultation" replaced by navy "Explore everything we do" box;
   Portfolio built, then reworked blog-style (featured card); Industries built (one page); Life at Qpaix built with old-site photos.
6. **2026-12-10:** `git push` was rejected and a `git pull` merge got stuck with 11 conflicted files (`blog/*.html`, `css/blog.css`,
   `js/blog.js`). The cause was the same blog files uploaded twice on GitHub web. Both versions had the same content and differed
   only in line endings (CRLF/LF), so the local copy was kept. Merge commit `eb65409`; the owner pushed it, so local `main` = `origin/main`.
7. **2026-12-10:** full review of the files, old qpaix.com and the Vercel site. Findings still open are listed under
   "Review findings" in section 9. Old site pages for reference: `/pages/about-us.html`, `/pages/careers.html`,
   `/pages/life-qpaix.html`, `/pages/blog.html`, `/pages/services/*.html` (6), `/pages/solutions/edTech|drone|healthcare.html`,
   `/pages/privacy-policy.html`, `/pages/terms-&-conditions.html`, `faq.html`.
8. **2026-12-13:** this handoff file updated for continuing from another account.
9. **2026-12-14:** status check. GitHub has no new commits after `eb65409`. All work from 2026-12-11 onwards is still only
   local and uncommitted (list in section 9), so the Vercel site does not show it yet.
10. **2026-12-15:** CEO / leadership content removed from the whole site at the owner's request: the CEO message section on `about.html` (photo, quote, name, dummy phone and ceo@qpaix.com) and its CSS; "founder" / "CEO" lines on Careers and Life at Qpaix (via their generators). Clients' own titles in case-study testimonials (e.g. "CEO, Farmer Producer Company") were kept, as they are not about Qpaix. `docs/cms-fields.md` section renumbered (no CEO module). Privacy Policy and Terms built with `build-legal.js`. Checked in the browser at 1366, 768 and 375 px: no sideways scroll, no console errors.
11. **2026-12-15:** demo admin panel built in `admin/` + "Admin Login" link in the footer bottom bar (`js/components.js`, pill and light footers). Checked at 1366, 768 and 375 px: login (wrong + right password), add / edit / delete / status switch / image upload, logout and the login guard. Test data was cleared afterwards.
12. **2026-12-15:** contact form connected to hr@qpaix.com (Option 2: Vercel function + Resend). Tested locally: function unit cases (missing key 503, invalid 422, honeypot/too-fast ignored, Resend failure 502, escaping, auto-reply only with a verified sender) and the form end to end in dry-run, desktop + mobile. Real sending is only testable on Vercel after the owner adds RESEND_API_KEY. Privacy Policy lists Resend.
13. **2026-12-15:** `.vercelignore` added (PROJECT-HANDOFF.md, docs/). All work committed, merged with the GitHub web uploads (kept local) and pushed. Next for the owner: Resend account + `RESEND_API_KEY` in Vercel (see docs/contact-form-setup.md).
14. **2026-12-15:** contact email flow removed again (owner: no HR account for Resend yet): `api/contact.js`, `docs/contact-form-setup.md`, the API part of `.claude/serve.js` and the Resend line in the Privacy Policy. Contact form is back to front-end validation + thank-you. Pushed.

---

## 9. Current status & what is left

**2026-12-15: everything was committed and pushed to GitHub `main` by Claude at the owner's request** (commit ee49e75 + merge 6b5915d). The two GitHub web uploads of the same day were older copies of the same files; the local versions were kept (verified: no content difference). Vercel deployed it in ~20 s; checked live: all pages 200, `/api/contact` answers (503 until `RESEND_API_KEY` is set), `PROJECT-HANDOFF.md` and `docs/` return 404 thanks to `.vercelignore`.
The GitHub repo is **public**, so everything in it (including the demo admin password in `admin/js/admin-auth.js`) can be read there.
Default rule stays: do not push unless the owner asks.

### Pages still to build
None. All pages linked from the header and footer exist (2026-12-15). Next phase: backend / admin panel.

### Content still dummy / needed from the owner
Real team photos (4:5) + LinkedIn URLs · Instagram/Facebook/YouTube URLs ·
real stats (years, projects, repeat %, team size) · client logos · **real case studies** (9 dummy projects) ·
**real job openings** (5 dummy) · service stats/projects · industries text · Life at Qpaix numbers, perks, team quotes,
photo captions (some festival names were guessed) · founding year · confirm WhatsApp, office hours, HR email/phone.

### Backend decisions so far
- **2026-12-15:** management chose **Option A: Git-based CMS** (content as files in GitHub, admin at /admin, no database / API server). Suggested tool: Decap CMS (login with GitHub). **Not connected to GitHub yet**: the owner asked for a front-end demo admin first (built, see section 5).
- **2026-12-15:** every website form (contact, careers apply, newsletter) must send its email to **hr@qpaix.com**.
- The owner is a web / UI-UX designer, not a backend developer: prefer options with the least custom code. Final backend choice still to be confirmed with management.

### Technical to-dos before launch
- Replace Tailwind Play CDN with a **Tailwind CLI build**.
- Connect forms (contact, careers apply + resume upload, newsletter, helpful votes) to hr@qpaix.com. A contact version with Vercel function + Resend exists in git history (ee49e75) but was removed until the owner has access to hr@qpaix.com / Resend.
- Build backend / CMS per `docs/cms-fields.md` (after the CEO decision).

### Review findings (2026-12-10, still open)
- **Stats don't match:** Home says **5+ Years** (`index.html`, `data-count="5"`), About says **7+ Years** (`about.html`). Confirm the real number.
- **Old URL redirects:** when the domain moves from the old site, add a `vercel.json` with redirects from the old URLs
  (section 8, item 7) to the new pages, so Google results and old links keep working. There is no `vercel.json` yet.
- **SEO:** no `og:image` (share preview on WhatsApp/LinkedIn) and no `canonical` tags on any page.
- **Images:** many Unsplash images are hotlinked. Replace them with real photos or copies in `img/` before launch.
- **Public internal pages:** `style-guide.html` is live; hide it or add `noindex` before launch.
- **Contact form:** the phone `pattern="[0-9+\s\-]{10,15}"` counts spaces, so it should count digits only. The required message
  field shows no error when left empty on blur, because the blur check only runs when the field has a value.
- **Copy:** "Reply within 24 hours" vs "within one business day" (contact page). Use one wording; with Mon–Sat hours, a
  Saturday message gets its reply on Monday.

### Known small issues (not decided)
- Blog details: the left share rail slightly overlaps the WhatsApp tab on desktop.
- On some tablet/laptop widths the WhatsApp tab covers the first letter of section headings.
