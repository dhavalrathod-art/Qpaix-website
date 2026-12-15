/* Qpaix admin panel – front-end DEMO.
   Every module (Blog, Portfolio, Team, Jobs) is described once in MODULES below; the list, the editor
   form, add / edit / delete and the dashboard are drawn from that description.
   Data: js/demo-data.js (the site's current sample content), then saved in this browser (localStorage).
   Nothing here changes the live website. The real CMS will replace this storage later. */
(function () {
  const Auth = window.QpaixAuth;
  const SEED = window.QPAIX_DEMO;
  const STORE_KEY = 'qpaix-admin-demo-v1';

  // ---------- helpers ----------
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const slugify = (s) => String(s).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70);
  const today = () => new Date().toISOString().slice(0, 10);
  const fmtDate = (d) => (d ? new Date(d.length === 10 ? d + 'T00:00:00' : d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
  const svg = (p, c = 'w-5 h-5') => `<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2Z"/>',
    blog: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
    portfolio: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    team: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    jobs: '<path d="M20 7h-4V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2Z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    star: '<path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
  };

  // ---------- modules ----------
  const MODULES = {
    blog: {
      label: 'Blog posts', one: 'blog post', icon: I.blog, statuses: ['Published', 'Draft'],
      page: (r) => `../blog/${r.slug}.html`, thumb: 'cover', thumbRatio: 'aspect-[16/10] w-16 sm:w-24',
      title: (r) => r.title, sub: (r) => `${r.category} · ${r.author || 'No author'}`,
      meta: (r) => [fmtDate(r.date), r.read ? `${r.read} min read` : ''],
      flags: (r) => (r.featured ? ['Featured'] : []),
      filterBy: 'category',
      fields: () => [
        { key: 'title', label: 'Title', type: 'text', required: true, full: true },
        { key: 'slug', label: 'URL slug', type: 'slug', from: 'title', prefix: '/blog/', full: true },
        { key: 'category', label: 'Category', type: 'select', options: SEED.categories, required: true },
        { key: 'author', label: 'Author', type: 'select', options: () => db.team.map((t) => t.name), required: true },
        { key: 'date', label: 'Published date', type: 'date', required: true },
        { key: 'read', label: 'Read time (minutes)', type: 'number', min: 1 },
        { key: 'cover', label: 'Cover image', type: 'image', ratio: '16:10', hint: '16:10, at least 1600 × 1000 px', required: true, full: true },
        { key: 'excerpt', label: 'Short summary', type: 'textarea', rows: 3, hint: '1–2 lines, shown on blog cards', required: true, full: true },
        { key: 'content', label: 'Article', type: 'textarea', rows: 10, hint: 'In the real CMS this becomes a rich-text editor (headings, lists, images).', full: true },
        { key: 'tags', label: 'Tags', type: 'tags', hint: 'Separate with commas', full: true },
        { key: 'featured', label: 'Show as the big featured post on the blog page', type: 'toggle', full: true },
        { key: 'status', label: 'Status', type: 'select', options: ['Published', 'Draft'], required: true },
      ],
      blank: () => ({ title: '', slug: '', category: SEED.categories[0], author: db.team[0]?.name || '', date: today(), read: 5, cover: '', excerpt: '', content: '', tags: [], featured: false, status: 'Draft' }),
    },
    portfolio: {
      label: 'Portfolio', one: 'project', icon: I.portfolio, statuses: ['Published', 'Draft'],
      page: (r) => `../portfolio/${r.slug}.html`, thumb: 'cover', thumbRatio: 'aspect-[16/10] w-16 sm:w-24',
      title: (r) => r.title, sub: (r) => `${r.client} · ${r.industry}`,
      meta: (r) => [r.service, r.year],
      flags: (r) => (r.featured ? ['Featured'] : []),
      filterBy: 'service',
      fields: () => [
        { key: 'title', label: 'Project name', type: 'text', required: true, full: true },
        { key: 'slug', label: 'URL slug', type: 'slug', from: 'title', prefix: '/portfolio/', full: true },
        { key: 'client', label: 'Client', type: 'text', required: true, hint: 'Name or a short description, e.g. "Multi-specialty clinic chain"' },
        { key: 'industry', label: 'Industry', type: 'select', options: SEED.industries, required: true },
        { key: 'service', label: 'Service', type: 'select', options: SEED.services, required: true },
        { key: 'location', label: 'Location', type: 'text' },
        { key: 'year', label: 'Year', type: 'text' },
        { key: 'duration', label: 'Duration', type: 'text', hint: 'e.g. 5 months' },
        { key: 'cover', label: 'Cover image', type: 'image', ratio: '16:10', hint: '16:10, at least 1600 × 1000 px', required: true, full: true },
        { key: 'short', label: 'Short description', type: 'textarea', rows: 3, required: true, full: true },
        { key: 'results', label: 'Results', type: 'textarea', rows: 3, hint: 'One per line: number + label, e.g. "40% Less admin time"', full: true },
        { key: 'tech', label: 'Technologies', type: 'tags', hint: 'Separate with commas', full: true },
        { key: 'featured', label: 'Show as the big featured project on the portfolio page', type: 'toggle', full: true },
        { key: 'status', label: 'Status', type: 'select', options: ['Published', 'Draft'], required: true },
      ],
      blank: () => ({ title: '', slug: '', client: '', industry: SEED.industries[0], service: SEED.services[0], location: 'Ahmedabad, Gujarat', year: String(new Date().getFullYear()), duration: '', cover: '', short: '', results: '', tech: [], featured: false, status: 'Draft' }),
    },
    team: {
      label: 'Team members', one: 'team member', icon: I.team, statuses: ['Active', 'Hidden'],
      page: () => '../about.html#team', thumb: 'photo', thumbRatio: 'aspect-[4/5] w-12 sm:w-14', round: true,
      title: (r) => r.name, sub: (r) => r.role,
      meta: (r) => [`Position ${r.order}`, r.linkedin ? 'LinkedIn added' : 'No LinkedIn'],
      flags: () => [],
      sort: (a, b) => (a.order || 0) - (b.order || 0),
      fields: () => [
        { key: 'name', label: 'Full name', type: 'text', required: true },
        { key: 'role', label: 'Designation', type: 'text', required: true, hint: 'e.g. Java Developer' },
        { key: 'photo', label: 'Photo', type: 'image', ratio: '4:5', hint: '4:5 portrait, at least 800 × 1000 px. Same size for everyone looks best.', required: true, full: true },
        { key: 'linkedin', label: 'LinkedIn profile URL', type: 'url', hint: 'https://www.linkedin.com/in/…', full: true },
        { key: 'order', label: 'Position in the slider', type: 'number', min: 1, hint: '1 = first' },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Hidden'], required: true, hint: 'Hidden = removed from the website, kept here' },
      ],
      blank: () => ({ name: '', role: '', photo: '', linkedin: '', order: db.team.length + 1, status: 'Active' }),
    },
    jobs: {
      label: 'Job openings', one: 'job opening', icon: I.jobs, statuses: ['Open', 'Closed'],
      page: (r) => `../careers.html?role=${r.slug}`, thumb: null,
      title: (r) => r.title, sub: (r) => `${r.dept} · ${r.exp} · ${r.type}`,
      meta: (r) => [`${r.openings} opening${r.openings > 1 ? 's' : ''}`, r.location],
      flags: () => [],
      filterBy: 'dept',
      fields: () => [
        { key: 'title', label: 'Job title', type: 'text', required: true, full: true },
        { key: 'slug', label: 'URL slug', type: 'slug', from: 'title', prefix: '/careers.html?role=', full: true },
        { key: 'dept', label: 'Department', type: 'select', options: ['Development', 'AI', 'Quality', 'Design', 'Sales', 'HR & Admin'], required: true },
        { key: 'type', label: 'Job type', type: 'select', options: ['Full-time', 'Part-time', 'Internship', 'Contract'], required: true },
        { key: 'exp', label: 'Experience', type: 'text', required: true, hint: 'e.g. 2–4 years' },
        { key: 'openings', label: 'Number of openings', type: 'number', min: 1, required: true },
        { key: 'location', label: 'Location', type: 'text', full: true },
        { key: 'summary', label: 'Short summary', type: 'textarea', rows: 3, required: true, full: true },
        { key: 'skills', label: 'Key skills', type: 'tags', hint: 'Separate with commas', full: true },
        { key: 'status', label: 'Status', type: 'select', options: ['Open', 'Closed'], required: true, hint: 'Closed = hidden from the Careers page' },
      ],
      blank: () => ({ title: '', slug: '', dept: 'Development', type: 'Full-time', exp: '', openings: 1, location: 'Ahmedabad (on-site)', summary: '', skills: [], status: 'Open' }),
    },
  };

  // ---------- data ----------
  const seedDb = () => {
    const d = JSON.parse(JSON.stringify({ blog: SEED.blog, portfolio: SEED.portfolio, team: SEED.team, jobs: SEED.jobs }));
    d.team.forEach((t) => { t.status = t.active === false ? 'Hidden' : 'Active'; delete t.active; });
    const now = Date.now();
    Object.keys(MODULES).forEach((k) => d[k].forEach((r, i) => { r.live = true; r.updated = now - (i + 1) * 36e5 * 7; }));
    return d;
  };
  let db;
  try { db = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { db = null; }
  if (!db || !Object.keys(MODULES).every((k) => Array.isArray(db[k]))) db = seedDb();
  const save = () => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(db)); return true; } catch (e) { toast('Browser storage is full. Use a smaller image or an image link.'); return false; }
  };
  const isOn = (m, r) => r.status === MODULES[m].statuses[0];

  // ---------- user ----------
  const user = Auth.user() || {};
  $('[data-user-name]').textContent = user.name || 'Admin';
  $('[data-user-email]').textContent = user.email || '';
  $('[data-user-initials]').textContent = (user.name || 'A').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  $('[data-logout]').addEventListener('click', (e) => { e.preventDefault(); Auth.logout(); location.replace('index.html'); });

  // ---------- sidebar ----------
  const side = $('[data-side]'), sideOv = $('[data-side-overlay]');
  const sideOpen = (o) => { side.classList.toggle('is-open', o); sideOv.classList.toggle('is-open', o); };
  const COLLAPSE_KEY = 'qpaix-admin-collapsed';
  const desk = window.matchMedia('(min-width: 1024px)');
  const toggleBtn = $('[data-side-toggle]');
  const setCollapsed = (c) => {
    document.body.classList.toggle('adm-collapsed', c);
    localStorage.setItem(COLLAPSE_KEY, c ? '1' : '0');
    syncToggle();
  };
  const syncToggle = () => {
    const c = document.body.classList.contains('adm-collapsed');
    if (desk.matches) { toggleBtn.setAttribute('aria-label', c ? 'Expand sidebar' : 'Collapse sidebar'); toggleBtn.title = c ? 'Expand sidebar' : 'Collapse sidebar'; toggleBtn.setAttribute('aria-expanded', String(!c)); }
    else { toggleBtn.setAttribute('aria-label', 'Open menu'); toggleBtn.title = 'Open menu'; toggleBtn.setAttribute('aria-expanded', String(side.classList.contains('is-open'))); }
  };
  document.body.classList.toggle('adm-collapsed', localStorage.getItem(COLLAPSE_KEY) === '1');
  toggleBtn.addEventListener('click', () => { if (desk.matches) setCollapsed(!document.body.classList.contains('adm-collapsed')); else { sideOpen(true); syncToggle(); } });
  desk.addEventListener('change', () => { sideOpen(false); syncToggle(); });
  syncToggle();
  $('[data-side-close]').addEventListener('click', () => sideOpen(false));
  sideOv.addEventListener('click', () => sideOpen(false));
  const renderNav = (route) => {
    const items = [['overview', 'Dashboard', I.home, null], ...Object.entries(MODULES).map(([k, m]) => [k, m.label, m.icon, db[k].length])];
    $('[data-nav]').innerHTML = items.map(([k, l, ic, n]) => `<a href="#${k}" class="${route === k ? 'is-active' : ''}" ${route === k ? 'aria-current="page"' : ''} title="${l}">${svg(ic)}<span class="adm-label">${l}</span>${n === null ? '' : `<span class="adm-count">${n}</span>`}</a>`).join('');
  };

  // ---------- toast ----------
  let toastT;
  function toast(msg) {
    const t = $('[data-toast]'); $('[data-toast-text]').textContent = msg; t.classList.add('is-open');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-open'), 2600);
  }

  // ---------- views ----------
  const view = $('[data-view]');
  const state = { q: '', filter: 'all', status: 'all' };

  function renderOverview() {
    $('[data-page-title]').textContent = 'Dashboard';
    const cards = Object.entries(MODULES).map(([k, m]) => {
      const on = db[k].filter((r) => isOn(k, r)).length;
      return `<a href="#${k}" class="group rounded-[1.5rem] bg-white border border-line p-5 hover:border-accent-500/50 hover:shadow-lift transition">
        <div class="flex items-center justify-between"><span class="w-11 h-11 rounded-2xl bg-navy-900 text-accent-400 grid place-items-center">${svg(m.icon)}</span><span class="text-muted group-hover:text-navy-900 transition-colors">${svg(I.arrow, 'w-4 h-4')}</span></div>
        <p class="mt-5 font-heading text-3xl font-extrabold text-navy-900">${db[k].length}</p>
        <p class="text-sm font-semibold text-navy-900">${m.label}</p>
        <p class="mt-1 text-xs text-muted">${on} ${m.statuses[0].toLowerCase()} · ${db[k].length - on} ${m.statuses[1].toLowerCase()}</p>
      </a>`;
    }).join('');
    const recent = Object.entries(MODULES).flatMap(([k, m]) => db[k].map((r) => ({ k, m, r }))).sort((a, b) => b.r.updated - a.r.updated).slice(0, 6);
    view.innerHTML = `
      <div class="rounded-[2rem] bg-navy-950 bg-grid text-white p-6 sm:p-8 relative overflow-hidden">
        <div class="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-accent-500/20 blur-3xl"></div>
        <p class="relative text-sm text-accent-300 font-semibold">Welcome back, ${esc(user.name || 'Admin')}</p>
        <h1 class="relative mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight">What would you like to update today?</h1>
        <div class="relative mt-6 flex flex-wrap gap-2">
          ${Object.entries(MODULES).map(([k, m]) => `<button type="button" class="btn btn-sm btn-pill bg-white/10 text-white hover:bg-accent-500 hover:text-navy-950" data-new="${k}">${svg(I.plus, 'w-4 h-4')}New ${m.one}</button>`).join('')}
        </div>
      </div>
      <div class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">${cards}</div>
      <div class="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr] items-start">
        <section class="rounded-[1.5rem] bg-white border border-line">
          <p class="px-5 sm:px-6 pt-5 font-heading font-extrabold text-navy-900">Recently updated</p>
          <ul class="mt-2 divide-y divide-line">${recent.map(({ k, m, r }) => `
            <li class="adm-row px-5 sm:px-6 py-3.5 flex items-center gap-4">
              <span class="w-9 h-9 shrink-0 rounded-xl bg-canvas text-navy-700 grid place-items-center">${svg(m.icon, 'w-4 h-4')}</span>
              <span class="min-w-0 flex-1"><span class="block text-sm font-semibold text-navy-900 truncate">${esc(m.title(r))}</span><span class="block text-xs text-muted">${m.label} · ${fmtDate(new Date(r.updated).toISOString())}</span></span>
              <button type="button" class="adm-icon-btn" aria-label="Edit ${esc(m.title(r))}" data-edit="${k}:${r.id}">${svg(I.edit, 'w-4 h-4')}</button>
            </li>`).join('')}
          </ul>
        </section>
        <section class="grid gap-6">
          <div class="rounded-[1.5rem] bg-white border border-line p-5 sm:p-6">
            <p class="flex items-center gap-2 font-heading font-extrabold text-navy-900">${svg(I.info, 'w-5 h-5 text-accent-600')}Demo mode</p>
            <p class="mt-2 text-sm text-muted leading-relaxed">Everything you add, edit or delete here is saved only in this browser. The live website does not change yet. In the next phase this panel will publish to the website.</p>
            <button type="button" class="mt-4 btn btn-outline btn-pill btn-sm" data-reset>${svg(I.reset, 'w-4 h-4')}Reset demo data</button>
          </div>
          <div class="rounded-[1.5rem] border border-dashed border-line p-5 sm:p-6">
            <p class="font-heading font-extrabold text-navy-900">Form messages</p>
            <p class="mt-2 text-sm text-muted leading-relaxed">Contact and job application forms will be sent to <strong class="text-navy-900">hr@qpaix.com</strong>. Coming in the next phase.</p>
          </div>
        </section>
      </div>`;
  }

  function renderList(m) {
    const M = MODULES[m];
    $('[data-page-title]').textContent = M.label;
    let rows = db[m].slice();
    rows.sort(M.sort || ((a, b) => (b.date || '').localeCompare(a.date || '') || b.updated - a.updated));
    const filters = M.filterBy ? ['all', ...new Set(db[m].map((r) => r[M.filterBy]))] : [];
    if (state.filter !== 'all' && M.filterBy) rows = rows.filter((r) => r[M.filterBy] === state.filter);
    if (state.status !== 'all') rows = rows.filter((r) => r.status === state.status);
    if (state.q) { const q = state.q.toLowerCase(); rows = rows.filter((r) => JSON.stringify([M.title(r), M.sub(r)]).toLowerCase().includes(q)); }

    const thumb = (r) => {
      if (!M.thumb) return `<span class="w-12 h-12 shrink-0 rounded-2xl bg-navy-900 text-accent-400 grid place-items-center">${svg(M.icon)}</span>`;
      const src = r[M.thumb];
      return `<span class="${M.thumbRatio} shrink-0 rounded-xl overflow-hidden bg-navy-50 block">${src ? `<img src="${esc(src)}" alt="" class="w-full h-full object-cover" loading="lazy">` : ''}</span>`;
    };
    view.innerHTML = `
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-navy-900 tracking-tight">${M.label}</h1>
          <p class="mt-1 text-sm text-muted">${db[m].length} total · ${db[m].filter((r) => isOn(m, r)).length} ${M.statuses[0].toLowerCase()}</p>
        </div>
        <button type="button" class="btn btn-primary btn-pill" data-new="${m}">${svg(I.plus, 'w-4 h-4')}Add ${M.one}</button>
      </div>
      <div class="mt-6 rounded-[1.5rem] bg-white border border-line">
        <div class="p-4 sm:p-5 flex flex-col gap-3 md:flex-row md:items-center border-b border-line">
          <label class="relative md:w-72">
            <span class="sr-only">Search</span>
            <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">${svg(I.search, 'w-4 h-4')}</span>
            <input type="search" class="field pl-10 py-2.5" placeholder="Search ${M.label.toLowerCase()}" value="${esc(state.q)}" data-search>
          </label>
          <div class="flex flex-wrap gap-2 md:ml-auto">
            ${['all', ...M.statuses].map((s) => `<button type="button" class="adm-chip ${state.status === s ? 'is-active' : ''}" data-status="${s}">${s === 'all' ? 'All' : s}</button>`).join('')}
          </div>
        </div>
        ${filters.length > 2 ? `<div class="px-4 sm:px-5 py-3 flex gap-2 overflow-x-auto border-b border-line">${filters.map((f) => `<button type="button" class="adm-chip shrink-0 ${state.filter === f ? 'is-active' : ''}" data-filter="${esc(f)}">${f === 'all' ? 'All' : esc(f)}</button>`).join('')}</div>` : ''}
        ${rows.length ? `<ul class="divide-y divide-line">${rows.map((r) => `
          <li class="adm-row px-4 sm:px-5 py-4 flex items-center gap-3 sm:gap-4">
            ${thumb(r)}
            <div class="min-w-0 flex-1">
              <p class="font-semibold text-navy-900 leading-snug flex flex-wrap items-center gap-2"><span class="truncate max-w-full">${esc(M.title(r))}</span>${M.flags(r).map((f) => `<span class="inline-flex items-center gap-1 rounded-full bg-accent-50 text-accent-700 px-2 py-0.5 text-[11px] font-semibold">${svg(I.star, 'w-3 h-3')}${f}</span>`).join('')}</p>
              <p class="mt-0.5 text-sm text-muted truncate">${esc(M.sub(r))}</p>
              <p class="mt-1 text-xs text-muted/80 xl:hidden"><span class="sm:hidden font-semibold ${isOn(m, r) ? 'text-emerald-700' : 'text-slate-500'}">${esc(r.status)} · </span>${M.meta(r).filter(Boolean).map(esc).join(' · ')}</p>
            </div>
            <div class="hidden xl:block w-40 shrink-0 text-sm text-muted">${M.meta(r).filter(Boolean).map((x) => `<span class="block truncate">${esc(x)}</span>`).join('')}</div>
            <button type="button" class="adm-badge ${isOn(m, r) ? 'is-on' : 'is-off'} hidden sm:inline-flex" title="Click to switch" data-flip="${r.id}">${esc(r.status)}</button>
            <div class="flex items-center">
              ${r.live && M.page ? `<a href="${esc(M.page(r))}" target="_blank" rel="noopener" class="adm-icon-btn hidden sm:grid" aria-label="View on website">${svg(I.eye, 'w-4 h-4')}</a>` : ''}
              <button type="button" class="adm-icon-btn" aria-label="Edit ${esc(M.title(r))}" data-edit="${m}:${r.id}">${svg(I.edit, 'w-4 h-4')}</button>
              <button type="button" class="adm-icon-btn is-danger" aria-label="Delete ${esc(M.title(r))}" data-del="${m}:${r.id}">${svg(I.trash, 'w-4 h-4')}</button>
            </div>
          </li>`).join('')}</ul>` : `<div class="px-6 py-16 text-center"><p class="font-semibold text-navy-900">Nothing found</p><p class="mt-1 text-sm text-muted">Try another search or filter, or add a new ${M.one}.</p></div>`}
      </div>`;
    const s = $('[data-search]');
    s.addEventListener('input', () => { state.q = s.value; const pos = s.selectionStart; renderList(m); const n = $('[data-search]'); n.focus(); n.setSelectionRange(pos, pos); });
  }

  // ---------- routing ----------
  function route() {
    const r = location.hash.slice(1) || 'overview';
    const key = MODULES[r] ? r : 'overview';
    renderNav(key);
    if (key === 'overview') renderOverview(); else renderList(key);
    sideOpen(false);
  }
  window.addEventListener('hashchange', () => { state.q = ''; state.filter = 'all'; state.status = 'all'; route(); window.scrollTo(0, 0); });

  // ---------- editor ----------
  const drawer = $('[data-drawer]'), drawerOv = $('[data-drawer-overlay]'), form = $('[data-drawer-form]');
  let editing = null; // { m, id|null, draft }

  const fieldHtml = (f, v) => {
    const id = `f-${f.key}`, req = f.required ? ' <span class="text-red-500">*</span>' : '';
    const label = `<label class="field-label" for="${id}">${f.label}${req}</label>`;
    const hint = f.hint ? `<p class="mt-1.5 text-xs text-muted">${f.hint}</p>` : '';
    const err = `<p class="adm-err">${f.type === 'image' ? 'Please add an image.' : 'This field is required.'}</p>`;
    const wrap = (inner) => `<div class="${f.full ? 'sm:col-span-2' : ''}" data-field="${f.key}">${inner}</div>`;
    switch (f.type) {
      case 'textarea': return wrap(`${label}<textarea id="${id}" name="${f.key}" rows="${f.rows || 4}" class="field resize-y" ${f.required ? 'required' : ''}>${esc(v)}</textarea>${err}${hint}`);
      case 'select': {
        const opts = typeof f.options === 'function' ? f.options() : f.options;
        const all = v && !opts.includes(v) ? [v, ...opts] : opts;
        return wrap(`${label}<select id="${id}" name="${f.key}" class="field" ${f.required ? 'required' : ''}>${all.map((o) => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>${err}${hint}`);
      }
      case 'toggle': return wrap(`<label class="flex items-center justify-between gap-4 rounded-2xl border border-line px-4 py-3.5 cursor-pointer"><span class="text-sm font-medium text-navy-900">${f.label}</span><input type="checkbox" name="${f.key}" class="sr-only" ${v ? 'checked' : ''}><span class="adm-toggle" aria-hidden="true"></span></label>`);
      case 'tags': return wrap(`${label}<input id="${id}" name="${f.key}" type="text" class="field" value="${esc((v || []).join(', '))}">${hint}`);
      case 'slug': return wrap(`${label}<div class="flex items-stretch rounded-xl overflow-hidden"><span class="hidden sm:flex items-center px-3 bg-canvas border border-r-0 border-line rounded-l-xl text-sm text-muted whitespace-nowrap">${esc(f.prefix)}</span><input id="${id}" name="${f.key}" type="text" class="field sm:rounded-l-none" value="${esc(v)}" placeholder="filled from the ${f.from}" data-slug></div><p class="mt-1.5 text-xs text-muted">Made from the ${f.from} automatically. Change it only if needed.</p>`);
      case 'image': return wrap(`${label}
        <div class="grid gap-3 sm:grid-cols-[180px_1fr] items-start">
          <div class="rounded-2xl overflow-hidden bg-navy-50 ${f.ratio === '4:5' ? 'aspect-[4/5] w-32 sm:w-full' : 'aspect-[16/10]'} grid place-items-center text-navy-300" data-img-preview>${v ? `<img src="${esc(v)}" alt="" class="w-full h-full object-cover">` : svg(I.upload, 'w-7 h-7')}</div>
          <div>
            <label class="adm-drop flex flex-col items-center justify-center gap-1 px-4 py-5 text-center cursor-pointer" data-drop>
              <span class="text-accent-600">${svg(I.upload, 'w-6 h-6')}</span>
              <span class="text-sm font-semibold text-navy-900">Upload a photo</span>
              <span class="text-xs text-muted">Click or drag a JPG / PNG here</span>
              <input type="file" accept="image/*" class="sr-only" data-file>
            </label>
            ${err}
            <input type="url" name="${f.key}" class="field mt-3 text-sm" placeholder="…or paste an image link" value="${v && !String(v).startsWith('data:') ? esc(v) : ''}" data-img-url>
            <input type="hidden" name="${f.key}__data" value="${v && String(v).startsWith('data:') ? 'kept' : ''}">
            ${hint}
          </div>
        </div>`);
      default: return wrap(`${label}<input id="${id}" name="${f.key}" type="${f.type === 'url' ? 'url' : f.type}" ${f.min ? `min="${f.min}"` : ''} class="field" value="${esc(v)}" ${f.required ? 'required' : ''}>${err}${hint}`);
    }
  };

  function openEditor(m, id) {
    const M = MODULES[m];
    const rec = id ? db[m].find((r) => r.id === id) : null;
    editing = { m, id: rec ? rec.id : null, img: {} };
    const data = rec ? JSON.parse(JSON.stringify(rec)) : M.blank();
    $('[data-drawer-title]').textContent = rec ? `Edit ${M.one}` : `New ${M.one}`;
    $('[data-drawer-delete]').classList.toggle('hidden', !rec);
    form.className = 'flex-1 overflow-y-auto px-5 sm:px-7 py-6 grid gap-5 sm:grid-cols-2 content-start';
    form.innerHTML = M.fields().map((f) => fieldHtml(f, data[f.key])).join('');
    M.fields().filter((f) => f.type === 'image').forEach((f) => { editing.img[f.key] = data[f.key] || ''; wireImage(f.key); });
    const slug = form.querySelector('[data-slug]');
    if (slug) {
      const srcF = M.fields().find((f) => f.type === 'slug').from;
      let manual = !!rec;
      slug.addEventListener('input', () => { manual = true; });
      form.elements[srcF].addEventListener('input', () => { if (!manual) slug.value = slugify(form.elements[srcF].value); });
    }
    form.querySelectorAll('.field').forEach((el) => el.addEventListener('input', () => el.classList.remove('is-invalid')));
    drawer.classList.add('is-open'); drawerOv.classList.add('is-open'); document.body.classList.add('adm-lock');
    setTimeout(() => form.querySelector('input:not([type=hidden]):not(.sr-only), textarea, select')?.focus(), 320);
  }

  function wireImage(key) {
    const box = form.querySelector(`[data-field="${key}"]`);
    const prev = box.querySelector('[data-img-preview]'), drop = box.querySelector('[data-drop]'), file = box.querySelector('[data-file]'), url = box.querySelector('[data-img-url]');
    const show = (src) => { editing.img[key] = src; prev.innerHTML = src ? `<img src="${esc(src)}" alt="" class="w-full h-full object-cover">` : svg(I.upload, 'w-7 h-7'); drop.classList.remove('is-invalid'); };
    const read = (f) => {
      if (!f || !f.type.startsWith('image/')) return toast('Please choose an image file.');
      const fr = new FileReader();
      fr.onload = () => {
        const img = new Image();
        img.onload = () => { // shrink so the demo fits in browser storage
          const max = 1200, k = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          url.value = ''; show(c.toDataURL('image/jpeg', 0.8));
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(f);
    };
    file.addEventListener('change', () => read(file.files[0]));
    url.addEventListener('input', () => show(url.value.trim()));
    ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
    ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('is-over'); }));
    drop.addEventListener('drop', (e) => read(e.dataTransfer.files[0]));
  }

  function closeEditor() {
    drawer.classList.remove('is-open'); drawerOv.classList.remove('is-open'); document.body.classList.remove('adm-lock'); editing = null;
  }

  function saveEditor() {
    if (!editing) return;
    const { m } = editing, M = MODULES[m];
    const out = {}; let bad = null;
    M.fields().forEach((f) => {
      const el = form.elements[f.key];
      let v;
      if (f.type === 'toggle') v = el.checked;
      else if (f.type === 'tags') v = el.value.split(',').map((s) => s.trim()).filter(Boolean);
      else if (f.type === 'number') v = el.value === '' ? '' : Number(el.value);
      else if (f.type === 'image') v = editing.img[f.key] || '';
      else v = el.value.trim();
      if (f.type === 'slug') v = slugify(v || form.elements[f.from].value);
      out[f.key] = v;
      const empty = v === '' || v === null || (Array.isArray(v) && !v.length);
      if (f.required && empty) {
        if (f.type === 'image') form.querySelector(`[data-field="${f.key}"] [data-drop]`).classList.add('is-invalid');
        else el.classList.add('is-invalid');
        bad = bad || form.querySelector(`[data-field="${f.key}"]`);
      }
    });
    if (bad) { bad.scrollIntoView({ behavior: 'smooth', block: 'center' }); toast('Please fill in the required fields.'); return; }
    if (out.featured) db[m].forEach((r) => { if (r.id !== editing.id) r.featured = false; }); // only one featured item
    if (editing.id) {
      const rec = db[m].find((r) => r.id === editing.id);
      Object.assign(rec, out, { updated: Date.now() });
    } else {
      db[m].unshift({ id: m[0] + Date.now().toString(36), ...out, live: false, updated: Date.now() });
    }
    if (!save()) return;
    const name = M.title(out);
    closeEditor(); route();
    toast(`"${name}" saved`);
  }

  $('[data-drawer-save]').addEventListener('click', saveEditor);
  form.addEventListener('submit', (e) => { e.preventDefault(); saveEditor(); });
  document.querySelectorAll('[data-drawer-close]').forEach((b) => b.addEventListener('click', closeEditor));
  drawerOv.addEventListener('click', closeEditor);
  $('[data-drawer-delete]').addEventListener('click', () => { if (editing && editing.id) askDelete(editing.m, editing.id); });

  // ---------- delete ----------
  const modal = $('[data-modal]'), modalOv = $('[data-modal-overlay]');
  let pending = null;
  function askDelete(m, id) {
    const M = MODULES[m], r = db[m].find((x) => x.id === id); if (!r) return;
    pending = { m, id };
    $('[data-modal-title]').textContent = `Delete this ${M.one}?`;
    const soft = { team: 'You can also set the status to "Hidden" to remove it from the website but keep it here.', jobs: 'You can also set the status to "Closed" to hide it from the Careers page but keep it here.', blog: 'You can also set the status to "Draft" to hide it from the website but keep it here.', portfolio: 'You can also set the status to "Draft" to hide it from the website but keep it here.' }[m];
    $('[data-modal-text]').innerHTML = `"<strong class="text-navy-900">${esc(M.title(r))}</strong>" will be removed. ${soft}`;
    modal.classList.add('is-open'); modalOv.classList.add('is-open');
    setTimeout(() => $('[data-modal-cancel]').focus(), 50);
  }
  const closeModal = () => { modal.classList.remove('is-open'); modalOv.classList.remove('is-open'); pending = null; };
  $('[data-modal-cancel]').addEventListener('click', closeModal);
  modalOv.addEventListener('click', closeModal);
  $('[data-modal-ok]').addEventListener('click', () => {
    if (!pending) return;
    const { m, id } = pending, M = MODULES[m], r = db[m].find((x) => x.id === id);
    db[m] = db[m].filter((x) => x.id !== id);
    save(); closeModal(); if (editing) closeEditor(); route();
    toast(`"${M.title(r)}" deleted`);
  });
  document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (pending) closeModal(); else if (editing) closeEditor(); else sideOpen(false); });

  // ---------- clicks inside views ----------
  view.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    const cur = location.hash.slice(1);
    if (t.dataset.new) openEditor(t.dataset.new);
    else if (t.dataset.edit) { const [m, id] = t.dataset.edit.split(':'); openEditor(m, id); }
    else if (t.dataset.del) { const [m, id] = t.dataset.del.split(':'); askDelete(m, id); }
    else if (t.dataset.status) { state.status = t.dataset.status; renderList(cur); }
    else if (t.dataset.filter) { state.filter = t.dataset.filter; renderList(cur); }
    else if (t.dataset.flip) {
      const M = MODULES[cur], r = db[cur].find((x) => x.id === t.dataset.flip);
      r.status = isOn(cur, r) ? M.statuses[1] : M.statuses[0]; r.updated = Date.now();
      save(); renderList(cur); renderNav(cur); toast(`"${M.title(r)}" is now ${r.status.toLowerCase()}`);
    } else if ('reset' in t.dataset) {
      db = seedDb(); save(); route(); toast('Demo data reset');
    }
  });

  route();
})();
