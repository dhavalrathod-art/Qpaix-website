# Home Version 1 (archived 2026-12-11)

`index-v2.html` = the classic navy Home design ("Version 1"). The team chose Version 2
(`index.html`, image slider + rounded pill header), so Version 1 is no longer used.

- Removed from the site root and from the header "Home" dropdown (the dropdown is hidden;
  Home is now a plain link to `index.html`).
- It uses only shared files: `css/style.css`, `js/tailwind-config.js`, `js/components.js`,
  `js/main.js` (classic header/footer = no `data-header` on `<body>`).

## How to bring it back
1. Move `_archive/version-1/index-v2.html` back to the site root.
2. In `js/components.js`, add `children: HOME_VERSIONS` back to the Home item in `NAV`.
