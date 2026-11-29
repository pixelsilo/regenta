// Cookie consent. Replaces Finsweet Cookie Consent v1 (fs-cc.js in the site head) and its six Webflow
// interactions (#57, Nov 2026). The cookies component keeps its markup and fs-cc attributes; they're just
// hooks for this code now.
//
// What GTM relies on stays exactly as Finsweet did it (see README > Cookie consent; the analytics agency set
// GTM up from Pixel Silo's "GTM Consent Setup" PDF):
// - Cookie `fs-cc`: {"id", "consents": {analytics, essential, marketing, personalization, uncategorized}},
//   JSON then URI-encoded twice, 180 days, path /, SameSite Lax. GTM's consent-mode tag reads it.
// - `fs-cc-updated=true` alongside it once any optional category has been allowed.
// - dataLayer events `<category>-activated`: for each newly allowed category when the visitor chooses, and
//   for every allowed category (essential included) on each page load after that. GTM tags fire on these.
// - Taking a category back reloads the page so scripts that already ran stop.
//
// The banner (no choice yet), the preferences dialog and the corner button are shown and animated here; their
// looks are Webflow classes (toggle on: .fs-cc-prefs_checkbox-field.is-on / .fs-cc-prefs_toggle.is-on).
// In the panel, the main button is "Accept all" (allows everything) until a switch is changed, then
// "Save my choices" (saves the switches). Reject all turns everything off. All three save and close.

const COOKIE = 'fs-cc';
const UPDATED = 'fs-cc-updated';
const DAYS = 180;
const OPTIONAL = ['analytics', 'marketing', 'personalization', 'uncategorized'];
const ALL = ['analytics', 'essential', 'marketing', 'personalization', 'uncategorized'];
const EASE = 'cubic-bezier(.23,1,.32,1)';
const PHONE = window.matchMedia('(max-width: 767px)');
const CARD_OFF = 'translateY(calc(100% + 2rem))'; // the banner card sits 1.25rem above the bottom edge
const panelOff = () => (PHONE.matches ? 'translateY(100%)' : 'translateX(calc(100% + 1rem))');

function read() {
  const raw = document.cookie.split('; ').find((c) => c.startsWith(`${COOKIE}=`));
  if (!raw) return null;
  try {
    const data = JSON.parse(decodeURIComponent(decodeURIComponent(raw.slice(COOKIE.length + 1))));
    return data && data.consents ? data : null;
  } catch (e) {
    return null;
  }
}

function setCookie(name, value) {
  const expires = new Date(Date.now() + DAYS * 864e5).toUTCString();
  document.cookie = `${name}=${value}; expires=${expires}; path=/; SameSite=Lax`;
}

function id() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';
  const bytes = crypto.getRandomValues(new Uint8Array(21));
  return Array.from(bytes, (b) => chars[b & 63]).join('');
}

const push = (category) => {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: `${category}-activated` });
};

// Show/hide: the banner card slides up from the corner, the corner button fades, the settings panel
// fades its backdrop while the panel slides in from the right (up from the bottom on phones).
function show(el, display, from, duration = 450) {
  if (!el) return;
  el.style.transform = ''; // clear anything an old interaction left inline (it parked the banner off screen)
  el.style.opacity = '';
  el.style.display = display;
  el.animate?.([from, { opacity: 1, transform: 'none' }], { duration, easing: EASE });
}
function hide(el, to, duration = 350) {
  if (!el || getComputedStyle(el).display === 'none') return;
  const done = () => { el.style.display = 'none'; };
  const anim = el.animate?.([{}, to], { duration, easing: EASE });
  if (anim) anim.onfinish = done;
  else done();
}

export default function consent() {
  const banner = document.querySelector('[fs-cc="banner"]');
  const prefs = document.querySelector('[fs-cc="preferences"]');
  const manager = document.querySelector('[fs-cc="manager"]');
  if (!banner && !prefs && !manager) return;
  const boxes = prefs ? [...prefs.querySelectorAll('[fs-cc-checkbox]')] : [];
  let state = read();
  let lastFocus = null;

  // On every page once a choice exists: tell GTM what's allowed (Finsweet sent these in this order).
  if (state) ALL.forEach((c) => { if (state.consents[c]) push(c); });
  // Finsweet clears its one-off "just updated" flag on the next page load; so do we.
  if (document.cookie.split('; ').some((c) => c.startsWith(`${UPDATED}=`))) {
    document.cookie = `${UPDATED}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax`;
  }

  const paint = (box) => {
    const field = box.closest('.fs-cc-prefs_checkbox-field');
    field?.classList.toggle('is-on', box.checked);
    field?.querySelector('.fs-cc-prefs_toggle')?.classList.toggle('is-on', box.checked);
  };
  const fill = () => boxes.forEach((box) => {
    box.checked = !!state?.consents[box.getAttribute('fs-cc-checkbox')];
    paint(box);
  });

  // The panel's main button reads "Accept all" until a switch is changed from how the panel opened, then
  // "Save my choices" (flipping it back returns to "Accept all"). Reject all is always beside it.
  const submitLabel = prefs?.querySelector('[fs-cc="submit"] .button-text');
  let opened = [];
  const dirty = () => boxes.some((box, i) => box.checked !== opened[i]);
  const label = () => {
    if (submitLabel) submitLabel.textContent = dirty() ? 'Save my choices' : 'Accept all';
  };
  boxes.forEach((box) => box.addEventListener('change', () => { paint(box); label(); }));

  const openPrefs = () => {
    if (!prefs) return;
    lastFocus = document.activeElement;
    fill();
    opened = boxes.map((box) => box.checked);
    label();
    show(prefs, 'flex', { opacity: 0 }, 300);
    prefs.querySelector('form')?.animate?.([{ transform: panelOff() }, { transform: 'none' }], { duration: 500, easing: EASE });
    if (prefs.hasAttribute('fs-cc-scroll')) document.body.style.overflow = 'hidden';
    prefs.querySelector('input, a[href], [tabindex="0"]')?.focus({ preventScroll: true });
  };
  const closePrefs = () => {
    if (!prefs) return;
    if (getComputedStyle(prefs).display !== 'none') prefs.querySelector('form')?.animate?.([{}, { transform: panelOff() }], { duration: 350, easing: EASE });
    hide(prefs, { opacity: 0 }, 350);
    document.body.style.overflow = '';
    lastFocus?.focus?.({ preventScroll: true });
  };
  const closeBanner = () => {
    hide(banner, { transform: CARD_OFF });
    show(manager, 'block', { opacity: 0 });
  };

  const save = (next) => {
    const before = state?.consents || {};
    const consents = { analytics: false, essential: true, marketing: false, personalization: false, uncategorized: false, ...next, essential: true };
    state = { id: state?.id || id(), consents };
    setCookie(COOKIE, encodeURIComponent(encodeURIComponent(JSON.stringify(state))));
    if (OPTIONAL.some((c) => consents[c])) setCookie(UPDATED, 'true');
    closeBanner();
    closePrefs();
    // Taking something back: reload so tags that already ran on this page stop.
    if (OPTIONAL.some((c) => before[c] && !consents[c])) {
      window.location.reload();
      return;
    }
    OPTIONAL.forEach((c) => { if (consents[c] && !before[c]) push(c); });
  };

  const actions = {
    allow: () => save({ analytics: true, marketing: true, personalization: true, uncategorized: true }),
    deny: () => save({}),
    submit: () => {
      if (!dirty()) return actions.allow();
      const picked = { uncategorized: !!state?.consents.uncategorized };
      boxes.forEach((box) => { picked[box.getAttribute('fs-cc-checkbox')] = box.checked; });
      save(picked);
    },
    'open-preferences': openPrefs,
    close: (el) => (el.closest('[fs-cc="preferences"]') ? closePrefs() : closeBanner()),
  };

  // Controls that are divs (close buttons, the corner button) get button semantics for keyboards.
  document.querySelectorAll('[fs-cc="close"], [fs-cc="open-preferences"]').forEach((el) => {
    if (el.matches('a[href], button')) return;
    el.setAttribute('role', 'button');
    el.tabIndex = 0;
  });
  if (prefs) {
    prefs.setAttribute('role', 'dialog');
    prefs.setAttribute('aria-modal', 'true');
    prefs.setAttribute('aria-label', 'Cookie preferences');
  }
  banner?.setAttribute('role', 'region');
  banner?.setAttribute('aria-label', 'Cookie consent');

  const run = (e) => {
    const el = e.target.closest('[fs-cc]');
    const action = el && actions[el.getAttribute('fs-cc')];
    if (!action) return;
    e.preventDefault();
    action(el);
  };
  document.addEventListener('click', run);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && prefs && prefs.style.display === 'flex') closePrefs();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[fs-cc][role="button"]')) run(e);
  });
  // The preferences sit in a Webflow form: never let it post to Webflow (Enter in the form, or webflow.js).
  prefs?.querySelector('form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    e.stopImmediatePropagation();
    actions.submit();
  }, true);

  // Corner button once a choice exists, banner until then (both start hidden in Webflow).
  if (state) show(manager, 'block', { opacity: 0 });
  else {
    if (manager) manager.style.display = 'none';
    show(banner, 'flex', { transform: CARD_OFF }, 600);
  }
}
