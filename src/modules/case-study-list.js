// Case studies listing (/case-studies, #57). Mock: mocks/case-studies-v2.html.
// A wall of photo cards laid out like Purchaser Stories, filtered by service.
// Root: the section with data-module="case-study-list". Everything is built and styled in Webflow
// (cards, card styles, chips, sheet); this only lays the cards out in columns, filters them by service,
// keeps the counts and hero figures current, and shows the launch date as a year.
//
//   .cs-grid                    the Collection List; its items are laid out in .cs-col columns here
//     .cs-card                  one per case study (Collection Item). Its class (and its photo's, body's,
//                               shade's and summary's) is bound to the Card style option: normal / tall /
//                               sand / photo, styled as combo classes in Webflow
//       .csl-tag                the card's service pills (nested list of Related Services)
//       [data-csl-launch] .cs-stat_value   bound to the launch date; shown as just the year
//       .csl-stat (no data-csl-launch) .cs-stat_value   Number of units (homes), summed for the hero
//   [data-csl-filter="<name>"]  filter buttons: desktop chips (.csl-chip) and phone sheet options (.csl-opt);
//                               "" = all. Active state: .is-active on both
//   [data-csl-count]            "18 case studies"; [data-csl-value] the phone button's current service
//   .csl-opt_n                  count beside each sheet option
//   [data-csl-open] / [data-csl-sheet] (.is-open) / [data-csl-close]   the phone filter sheet
//   [data-cs-fig="count|homes"] .button-text   hero figures (anywhere on the page)
//
// Layout: cards go left to right into the shortest column (3 columns, 2 below 992px, 1 below 600px),
// newest first as the Collection List sorts them.

const COLS = [[599, 1], [991, 2], [Infinity, 3]];
const text = (el) => (el?.textContent || '').trim();
const plural = (n) => `${n} case ${n === 1 ? 'study' : 'studies'}`;

export default function caseStudyList(root) {
  const list = root.querySelector('.cs-grid');
  const cards = [...root.querySelectorAll('.cs-card')].map((el) => ({
    el,
    services: [...el.querySelectorAll('.csl-tag')].map(text),
    // Homes only (Webflow drops a stat whose field is empty, so don't just take the first value)
    homes: Number.parseInt(text(el.querySelector('.csl-stat:not([data-csl-launch]) .cs-stat_value')).replace(/[^\d]/g, ''), 10) || 0,
  }));
  if (!list || !cards.length) return;

  // Launch date as a year ("Feb 28, 2025" -> "2025")
  root.querySelectorAll('[data-csl-launch] .cs-stat_value').forEach((v) => {
    const year = text(v).match(/\d{4}/);
    if (year) v.textContent = year[0];
  });

  // Hero figures, from the cards themselves
  const fig = (name, value) => {
    const el = document.querySelector(`[data-cs-fig="${name}"] .button-text`);
    if (el) el.textContent = value.toLocaleString('en-GB');
  };
  fig('count', cards.length);
  fig('homes', cards.reduce((n, c) => n + c.homes, 0));

  // --- layout: columns filled left to right -------------------------------------------
  let filter = '';
  let colCount = 0;
  function layout(force) {
    const n = COLS.find(([w]) => window.innerWidth <= w)[1];
    if (n === colCount && !force) return;
    colCount = n;
    const cols = Array.from({ length: n }, () => {
      const col = document.createElement('div');
      col.className = 'cs-col';
      return col;
    });
    list.replaceChildren(...cols);
    list.removeAttribute('role'); // cards sit in columns now, not a list
    cards.forEach((c) => {
      if (filter && !c.services.includes(filter)) return;
      cols.reduce((a, b) => (b.offsetHeight < a.offsetHeight ? b : a)).appendChild(c.el);
    });
  }

  // --- filters ---------------------------------------------------------------------------
  const buttons = [...root.querySelectorAll('[data-csl-filter]')];
  const countOf = (s) => cards.filter((c) => !s || c.services.includes(s)).length;
  buttons.forEach((b) => {
    const s = b.getAttribute('data-csl-filter') || '';
    const n = countOf(s);
    if (!n) b.style.display = 'none'; // a service with no case studies yet
    const badge = b.querySelector('.csl-opt_n');
    if (badge) badge.textContent = String(n);
  });

  const count = root.querySelector('[data-csl-count]');
  const value = root.querySelector('[data-csl-value]');
  const sheet = root.querySelector('[data-csl-sheet]');

  function setFilter(s) {
    filter = s;
    buttons.forEach((b) => {
      const on = (b.getAttribute('data-csl-filter') || '') === s;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    if (count) count.textContent = plural(countOf(s));
    if (value) value.textContent = s || 'All services';
    layout(true);
  }

  const openSheet = () => {
    if (!sheet) return;
    sheet.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    sheet.querySelector('.csl-opt.is-active, .csl-opt')?.focus({ preventScroll: true });
  };
  const closeSheet = () => {
    if (!sheet?.classList.contains('is-open')) return;
    sheet.classList.remove('is-open');
    document.body.style.overflow = '';
    root.querySelector('[data-csl-open]')?.focus({ preventScroll: true });
  };

  root.addEventListener('click', (e) => {
    const f = e.target.closest('[data-csl-filter]');
    if (f) {
      setFilter(f.getAttribute('data-csl-filter') || '');
      if (sheet?.contains(f)) closeSheet();
      return;
    }
    if (e.target.closest('[data-csl-open]')) { openSheet(); return; }
    if (e.target.closest('[data-csl-close]')) closeSheet();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

  setFilter('');
  let resizeQueued = false;
  window.addEventListener('resize', () => {
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(() => { resizeQueued = false; layout(); });
  });
  // Re-pack once fonts and photos have their real heights
  document.fonts?.ready.then(() => layout(true));
  window.addEventListener('load', () => layout(true));
}
