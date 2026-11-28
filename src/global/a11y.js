// Accessibility fixes for markup the Designer can't reach (#57 Lighthouse: Accessibility + Agentic Browsing).
// Everything else (names on the navbar, footer and cookie banner, contrast) is set in Webflow.
// - One main landmark per page: pages are built as .page-container > navbar, sections, footer, and
//   Webflow can't wrap the sections, so the page container becomes the main region where no page
//   already has one.
// - Names for icon-only links that live in CMS embeds or on the development template.
// - The development price list: Finsweet gives its sort buttons role="columnheader", so the header
//   row and the list need row/table roles around them.

const NAMES = [
  // [selector, label]  (only applied where the element has no name yet)
  ['.dnb-mobile_toggle', 'Development menu'],
  ['#shareBtn', 'Share this development'],
];

function name(el, label) {
  if (!el.getAttribute('aria-label') && !el.textContent.trim()) el.setAttribute('aria-label', label);
}

function mainLandmark() {
  if (document.querySelector('main, [role="main"]')) return;
  document.querySelector('.page-container')?.setAttribute('role', 'main');
}

function iconLinks() {
  NAMES.forEach(([sel, label]) => document.querySelectorAll(sel).forEach((el) => name(el, label)));
  // Property search: the map pin beside each development's name
  document.querySelectorAll('.li_pin-link a').forEach((a) => {
    const title = a.closest('.li_title')?.querySelector('h2, h3')?.textContent.trim();
    name(a, title ? `Show ${title} on the map` : 'Show on the map');
  });
}

function priceListRoles() {
  const header = (trigger) => trigger.closest('.pg_ci-top');
  const apply = () => {
    document.querySelectorAll('[fs-list-element="sort-trigger"][role="columnheader"]').forEach((t) => {
      const row = header(t);
      if (!row || row.getAttribute('role') === 'row') return;
      row.setAttribute('role', 'row');
      const table = row.parentElement;
      table.setAttribute('role', 'table');
      if (!table.hasAttribute('aria-label')) table.setAttribute('aria-label', 'Price list and availability');
    });
  };
  apply();
  // Finsweet adds the roles once its list loads, after this runs.
  const list = document.querySelector('[fs-list-element="sort-trigger"]');
  if (!list) return;
  const obs = new MutationObserver(apply);
  obs.observe(list, { attributes: true, attributeFilter: ['role'] });
  setTimeout(() => obs.disconnect(), 15000);
}

export default function a11y() {
  mainLandmark();
  iconLinks();
  priceListRoles();
}
