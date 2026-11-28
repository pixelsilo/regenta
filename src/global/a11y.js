// Accessibility fixes for markup the Designer can't reach (#57 Lighthouse: Accessibility + Agentic Browsing).
// Everything else (names on the navbar, footer and cookie banner, contrast) is set in Webflow.
// - One main landmark per page: pages are built as .page-container > navbar, sections, footer, and
//   Webflow can't wrap the sections, so the page container becomes the main region where no page
//   already has one.
// - Names for icon-only links that live in CMS embeds or on the development template.
// - The development price list's sort links: plain buttons, not orphaned column headers.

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

// Finsweet marks each sort link role="columnheader" with aria-sort, but the price list isn't a
// table (the rows are a Webflow collection list), so that role has no row or table to sit in.
// Make them plain buttons whose name says the current sort instead, and keep it in step as
// Finsweet updates aria-sort on each click.
const SORT = { ascending: 'sorted low to high', descending: 'sorted high to low' };
function priceListButtons() {
  const triggers = [...document.querySelectorAll('[fs-list-element="sort-trigger"]')];
  if (!triggers.length) return;
  const fix = (t) => {
    const sort = t.getAttribute('aria-sort');
    if (t.getAttribute('role') === 'columnheader') t.setAttribute('role', 'button');
    if (sort === null) return;
    t.removeAttribute('aria-sort');
    const label = t.textContent.trim().replace(/\s+/g, ' ');
    t.setAttribute('aria-label', SORT[sort] ? `Sort by ${label}, ${SORT[sort]}` : `Sort by ${label}`);
  };
  const obs = new MutationObserver((records) => records.forEach((r) => fix(r.target)));
  triggers.forEach((t) => {
    fix(t);
    obs.observe(t, { attributes: true, attributeFilter: ['role', 'aria-sort'] });
  });
}

export default function a11y() {
  mainLandmark();
  iconLinks();
  priceListButtons();
}
