/* Life at Qpaix: gallery filter + lightbox.
   Filter buttons: .lf-filter[data-filter], photos: .lf-item[data-cat] > button[data-full][data-caption] */
(function () {
  const grid = document.getElementById('lf-grid');
  if (!grid) return;
  const items = [...grid.querySelectorAll('.lf-item')];
  const buttons = [...document.querySelectorAll('.lf-filter')];

  // ----- filter -----
  buttons.forEach((b) => b.addEventListener('click', () => {
    const key = b.dataset.filter;
    buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    items.forEach((it) => { it.hidden = !(key === 'all' || it.dataset.cat === key); });
  }));

  // ----- lightbox -----
  const lb = document.getElementById('lightbox');
  const img = lb.querySelector('[data-lb-img]');
  const cap = lb.querySelector('[data-lb-cap]');
  let list = [];
  let idx = 0;
  let opener = null;

  function show(i) {
    idx = (i + list.length) % list.length;
    const b = list[idx];
    img.src = b.dataset.full;
    img.alt = b.dataset.caption;
    cap.textContent = b.dataset.caption + '  ·  ' + (idx + 1) + ' / ' + list.length;
  }
  function open(btn) {
    list = items.filter((it) => !it.hidden).map((it) => it.querySelector('button'));
    opener = btn;
    show(list.indexOf(btn));
    lb.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    lb.querySelector('[data-lb-close]').focus();
  }
  function close() {
    lb.hidden = true;
    document.documentElement.style.overflow = '';
    if (opener) opener.focus();
  }

  grid.addEventListener('click', (e) => { const b = e.target.closest('button[data-full]'); if (b) open(b); });
  lb.querySelector('[data-lb-close]').addEventListener('click', close);
  lb.querySelector('[data-lb-prev]').addEventListener('click', () => show(idx - 1));
  lb.querySelector('[data-lb-next]').addEventListener('click', () => show(idx + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  document.addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
})();
