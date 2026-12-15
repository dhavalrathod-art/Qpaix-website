/* Portfolio list: filter projects by service.
   Buttons: [data-filter="all" | service-slug], cards: [data-service="service-slug"].
   Supports a link like portfolio.html?service=drone-services */
(function () {
  const grid = document.getElementById('pf-grid');
  if (!grid) return;
  const buttons = [...document.querySelectorAll('.pf-filter')];
  const cards = [...grid.querySelectorAll('[data-service]')];
  const count = document.getElementById('pf-count');
  const empty = document.getElementById('pf-empty');

  function apply(key) {
    let shown = 0;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === key)));
    cards.forEach((c) => {
      const on = key === 'all' || c.dataset.service === key;
      c.hidden = !on;
      if (on) { shown++; c.classList.add('is-visible'); }
    });
    count.textContent = shown;
    empty.hidden = shown > 0;
  }

  buttons.forEach((b) => b.addEventListener('click', () => {
    apply(b.dataset.filter);
    const url = new URL(location.href);
    if (b.dataset.filter === 'all') url.searchParams.delete('service'); else url.searchParams.set('service', b.dataset.filter);
    history.replaceState(null, '', url);
  }));

  const wanted = new URLSearchParams(location.search).get('service');
  if (wanted && buttons.some((b) => b.dataset.filter === wanted)) apply(wanted);
})();
