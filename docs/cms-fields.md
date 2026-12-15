# Admin panel – content fields

The front-end pages are built so every dynamic part maps to a field the admin panel will manage.
Each list on the site uses **one repeated HTML template** (marked with an HTML comment such as
`<!-- BLOG CARD · admin fields: ... -->`), so the backend only needs to loop over records and fill
these fields in.

---

## 1. Blog posts
Used on: `blog.html` (list), `blog/<slug>.html` (details), Home page "Insights" section.

| Field | Type | Example / notes |
|---|---|---|
| `title` | text | How Indian SMEs can start using AI without a big budget |
| `slug` | text, unique | `ai-for-small-business` → URL `/blog/ai-for-small-business` |
| `category` | select (from Categories) | AI, Software, Cloud, Data, Drones, IoT, Design, Guides |
| `excerpt` | text (1–2 lines) | Shown on cards and under the title on the details page |
| `cover_image` | image, 16:10, min 1600×1000 | Card, featured block and details page header |
| `content` | rich text | Allowed: H2, H3, paragraph, bold, link, bullet / numbered list, quote (with author), image with caption |
| `author` | relation → Team member | Shows photo, name and designation |
| `published_date` | date | Newest first |
| `read_time` | number (minutes) | Can be auto-calculated: words ÷ 200 |
| `tags` | list of text | Shown at the end of the article |
| `is_featured` | yes / no | One post shown in the big "Featured" block on the blog list |
| `status` | draft / published | Only published posts appear |
| `seo_title`, `seo_description` | text | `<title>` and meta description; fall back to title / excerpt |

**Automatic on the details page (no admin field needed):** table of contents (built from H2
headings), reading progress bar, share buttons, previous / next article, 3 related posts
(same category first).

## 2. Blog categories
| Field | Type |
|---|---|
| `name` | text |
| `slug` | text |
| `order` | number |

## 3. Team members
Used on: `about.html` (team slider), blog author boxes.

| Field | Type | Notes |
|---|---|---|
| `name` | text | |
| `designation` | text | e.g. Java Developer, Web Designer TL |
| `photo` | image, **4:5 ratio**, min 800×1000 | Same size for everyone looks best |
| `linkedin_url` | url | LinkedIn icon on the photo |
| `order` | number | Position in the slider |
| `is_active` | yes / no | Hide people who left |

## 4. Portfolio / case studies (portfolio.html + portfolio/<slug>.html)
Built by `.claude/generators/build-portfolio.js`; sample content in `.claude/generators/portfolio-data.js`.
One record per project; the list page shows them by `order` and filters by `service`.

| Field | Type | Where it shows |
|---|---|---|
| `title` | text | Card, detail hero, prev/next links |
| `slug` | text | URL: portfolio/`slug`.html |
| `client_name` | text (can be anonymous, e.g. "FMCG distributor") | Facts card, testimonial |
| `industry` | text | Card badge, hero badge, facts, industries strip |
| `service` | link to a Service | Card, hero badge, filter, facts (links to the service page) |
| `location`, `year`, `duration`, `team_size` | text | Hero badge (year) + facts card |
| `cover_image` | image (wide) | Card + detail hero |
| `solution_image` | image (wide) | "What we built" box |
| `short_description` | 1–2 lines | Card, detail hero |
| `results` | 3 × (value + label), e.g. "40%" / "Less admin time" | Detail results; the first one also shows on the card |
| `challenge` + `challenge_points` (3) | text / list | "The challenge" |
| `solution` | text | "Our solution" |
| `features` | 4 × (icon + title + text) | "Key features" |
| `outcome` | short text | "The result" |
| `tech_stack` | tags | "Technologies used" |
| `testimonial` | quote + name + role (optional) | Detail page; featured ones also on the list page |
| `is_featured`, `order` | yes/no, number | Home "Selected work", list order, "Client voices" |
| `seo_title`, `seo_description` | text | Page `<title>` and meta description |

Links: `portfolio.html?service=<service-slug>` opens the list already filtered (used by "View all work" on service pages).

## 5. Contact form submissions
Form on `contact.html` sends: `name`*, `phone`*, `email`*, `company`, `service` (dropdown, one value),
`budget`, `timeline`, `message`*, `source`, `nda_requested` (yes/no). (* = required)

## 6. Job openings (Careers page)
Each job is one `<article class="job">` card in `careers.html` (template built by
`.claude/generators/build-careers.js`). Only jobs with `status = open` are shown.

| Field | Type | Example |
|---|---|---|
| `title` | text | Java Developer |
| `slug` | text | java-developer (used in `careers.html?role=java-developer#apply`) |
| `department` | Development / AI / Quality / Design | Development |
| `experience` | text | 2–4 years |
| `job_type` | Full-time / Internship | Full-time |
| `location` | text | Ahmedabad (On-site) |
| `openings` | number | 2 |
| `summary` | short text (1–2 lines) | Build and maintain business applications… |
| `skills` | tags | Java, Spring Boot, MySQL |
| `responsibilities` | list | What you'll do |
| `requirements` | list | What we're looking for |
| `good_to_have` | tags | Microservices, AWS basics |
| `status` | open / closed | open |
| `order` | number | 1 |

The "Position" dropdown in the apply form = all open job titles + "Internship / Fresher"
+ "General application".

## 7. Job applications (one common form on careers.html)
Form sends: `position`*, `name`*, `phone`*, `email`*, `city`, `experience`*, `notice_period`,
`expected_ctc`, `profile_link` (LinkedIn / portfolio URL), `resume`* (file: PDF/DOC/DOCX, max 5 MB),
`message`, `consent`* (yes). Admin needs: list + filter by position, download resume,
status (new / shortlisted / interview / rejected / hired), HR notes. (* = required)

## 8. Services (services.html + services/<slug>.html)
Built by `.claude/generators/build-services.js`; sample content in `.claude/generators/services-data.js`.
One record per service; the overview page lists them by `order`, each detail page uses one template.

| Field | Type | Where it shows |
|---|---|---|
| `title` | text | Card, hero badge, menus |
| `slug` | text | URL: services/`slug`.html |
| `icon` | icon name | Card, hero, "Other services" |
| `order` | number | Order on overview page and menus |
| `short_description` | 1–2 lines | Overview card, mega menu |
| `tags` | 3 tags | Overview card chips |
| `card_image` / `hero_image` | image (wide) | Overview card + detail hero |
| `hero_title` | 2 parts (normal + highlighted) | Detail hero H1 |
| `intro` | short text | Detail hero |
| `stats` | 3 × (value + label) | Detail hero cards |
| `overview_title`, `overview_text` (2 paragraphs), `key_points` (4) | text / list | Overview section |
| `side_image` | image (portrait) | Overview section |
| `offerings` | 6 × (icon + title + text) | "What we offer" |
| `benefits` | 4 × (title + text) | "Why Qpaix" |
| `process` | 4 × (title + text) | "How we work" |
| `technologies` | tags | "Tools we use" |
| `related_projects` | links to Portfolio items | "Recent projects" |
| `faqs` | list of (question + answer) | FAQ |
| `contact_value` | text | Pre-selects the service on contact.html (`?service=...`) |
| `seo_title`, `seo_description` | text | Page `<title>` and meta description |

## 9. Industries (industries.html)
Built by `.claude/generators/build-industries.js`; sample content in `.claude/generators/industries-data.js`.
One page; each record is one block, shown in `order`. The picker at the top jumps to `industries.html#<anchor>`.

| Field | Type | Where it shows |
|---|---|---|
| `name` | text | Picker tile, block title |
| `anchor` | text (e.g. `healthcare`) | Link: industries.html#`anchor` (also used by portfolio "Industry" links) |
| `icon` | icon name | Picker tile, block title |
| `order` | number | Order on the page |
| `image` | image (landscape) | Block photo |
| `highlight_stat` | value + label | Navy box on the photo |
| `tagline` | 1 line | Under the title |
| `intro` | 1–2 lines | Under the tagline |
| `challenges` | 3 short lines | "Common challenges" |
| `solutions` | 4 × (title + short text) | "What we build" |
| `services` | links to Services | "Related services" chips |
| `case_studies` | links to Portfolio items | "Case study: …" link (first one) |

## 10. Life at Qpaix (team.html)
Built by `.claude/generators/build-team.js` (content at the top of that file). Photos in `img/life/` come from the
old qpaix.com "Life at Qpaix" page, resized to max 1400px.

| Collection / field | Type | Where it shows |
|---|---|---|
| `hero_photos` | 3 images | Hero collage |
| `stats` | 4 × (number + suffix + label) | Card under the hero |
| `culture` | 6 × (icon + title + text) | "Our culture" |
| **Gallery** `photo`, `caption`, `category` (celebrations / outings / recognition / office), `order` | image + text | "Moments we love" (filter + lightbox) |
| **Stories** `photo`, `tag`, `title`, `text` | first one is shown big | "Trips, games and festivals" |
| `award_photos` | 4 images | "Recognition" |
| `day_schedule` | list of (time + title + text) | "A day at Qpaix" |
| **Team voices** `name`, `role`, `quote`, `photo` (optional) | text | "Hear it from the team" |
| `perks` | list of (icon + text) | "Join us" box |

---

## Legal pages (not in the admin panel)
`privacy-policy.html` and `terms.html` are plain text pages built by `.claude/generators/build-legal.js`.
They change rarely, so they are edited in the generator, not in the admin panel. There is no CEO / leadership
content anywhere on the site (removed on 2026-12-15 at the owner's request).
