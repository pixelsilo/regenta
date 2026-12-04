// Navigation: mobile menu toggle and the navbar background fade-in once the page scrolls.
// Was: an HtmlEmbed ("navbar-animation") inside the navigation component (snippets/embeds/global-nav.html).

// Phone menu tabs: Homes / Services. Both link sets ([data-nm-set]) are built in the Navbar component;
// the sliding pill is .nm_seg_knob (.is-right for Services), the active tab .nm_seg_btn.is-active and
// the shown set .nm_set.is-on, all styled in Webflow. [data-nm-buyer] is only rendered when the
// component's Buyer links property is on, so the menu opens on Homes on buyer pages.
function menuTabs(menu) {
  const panel = menu?.querySelector('[data-nm-panel]');
  if (!panel) return null;
  const buttons = [...panel.querySelectorAll('[data-nm-tab]')];
  const sets = [...panel.querySelectorAll('[data-nm-set]')];
  const knob = panel.querySelector('.nm_seg_knob');
  const marker = panel.querySelector('[data-nm-buyer]');
  const home = marker && !marker.classList.contains('w-condition-invisible') ? 'homes' : 'services';
  sets.forEach((set) => { set.id ||= `nm-set-${set.getAttribute('data-nm-set')}`; });
  const show = (key) => {
    buttons.forEach((b) => {
      const on = b.getAttribute('data-nm-tab') === key;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      b.setAttribute('aria-controls', `nm-set-${b.getAttribute('data-nm-tab')}`);
    });
    sets.forEach((s) => s.classList.toggle('is-on', s.getAttribute('data-nm-set') === key));
    knob?.classList.toggle('is-right', key === 'services');
  };
  buttons.forEach((b) => {
    b.addEventListener('click', () => show(b.getAttribute('data-nm-tab')));
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const next = buttons[(buttons.indexOf(b) + 1) % buttons.length];
      next.focus();
      show(next.getAttribute('data-nm-tab'));
    });
  });
  show(home);
  return { reset: () => show(home) };
}

// Expandable groups in the phone menu (Dec 2026): a [data-nm-more="<id>"] button opens and closes the .nm_sub with
// that id (the four services under "Services overview" on the Services tab). Open/closed is .is-open on the group
// (grid rows 0fr to 1fr, Webflow) and on the button's chevron (.nm_more_icon); closed groups are inert so their
// links aren't tabbable. The label swaps Show/Hide. Every group closes again each time the menu opens.
function menuGroups(menu) {
  const groups = [...(menu?.querySelectorAll('[data-nm-more]') || [])].map((btn) => {
    const target = document.getElementById(btn.getAttribute('data-nm-more'));
    if (!target) return null;
    const label = btn.querySelector('.button-text');
    const showText = label?.textContent.trim() || '';
    const set = (open) => {
      target.classList.toggle('is-open', open);
      btn.querySelector('.nm_more_icon')?.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      target.inert = !open;
      if (label && showText.startsWith('Show')) label.textContent = open ? showText.replace(/^Show/, 'Hide') : showText;
    };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    set(false);
    return set;
  }).filter(Boolean);
  return { reset: () => groups.forEach((set) => set(false)) };
}

export default function nav() {
  const toggle = document.querySelector('.toggle-button');
  const menu = document.querySelector('.navbar-mobile');
  const tabs = menuTabs(menu);
  const groups = menuGroups(menu);
  if (toggle && menu) {
    // The menu icon's three lines turn into a cross through .is-open combos on .nav-burger_line (Webflow);
    // it was a Lottie animation run by a Webflow interaction.
    const lines = () => document.querySelectorAll('.toggle-button .nav-burger_line');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      document.body.style.overflow = open ? 'hidden' : '';
      toggle.setAttribute('aria-expanded', String(open));
      lines().forEach((line) => line.classList.toggle('is-open', open));
      if (open) { tabs?.reset(); groups.reset(); } // always opens on the side of the page you're on, groups closed
    });
  }

  // .navbar_faded starts at opacity 0 in CSS; show it once the page has scrolled.
  const faded = document.querySelector('.navbar_faded');
  if (faded) {
    const update = () => { faded.style.opacity = window.scrollY === 0 ? '0' : '1'; };
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  // Compact navbar: scrolling down adds `is-compact` to the navbar, its logo and the
  // "previously SiteSales" label; scrolling up (or reaching the top) removes it.
  // Sizes, fade and transitions are the `is-compact` combo classes in Webflow.
  // Replaces the old IX2 page triggers (navbar-shrink / navbar-grow).
  const bar = document.querySelector('.navbar');
  if (bar) {
    const els = [bar, ...bar.querySelectorAll('.navbar_logo, .previously-sitesales')];
    const STEP = 8; // px of travel before a direction counts, so tiny jitters don't toggle it
    let last = window.scrollY;
    let compact = null;
    const set = (on) => {
      if (on === compact) return;
      compact = on;
      els.forEach((el) => el.classList.toggle('is-compact', on));
    };
    // Scrolls the page makes itself (a filter change bringing the results back into view, the list
    // getting shorter, switching to map view) aren't the visitor scrolling up, so they mustn't grow
    // the nav back. Code that's about to move the page dispatches `nav:hold` on window; scroll
    // events are ignored for that long (default 800ms) and the nav stays as it is. A real scroll
    // afterwards works as normal.
    let holdUntil = 0;
    window.addEventListener('nav:hold', (e) => {
      holdUntil = Math.max(holdUntil, performance.now() + (e.detail?.ms || 800));
    });
    const onScroll = () => {
      if (menu && menu.classList.contains('open')) return;
      if (document.documentElement.hasAttribute('data-nav-hold')) return; // phone map view (map-view.js)
      if (performance.now() < holdUntil) { last = window.scrollY; return; }
      const y = window.scrollY;
      if (y <= 0) { set(false); last = 0; return; }
      if (Math.abs(y - last) < STEP) return;
      set(y > last);
      last = y;
    };
    set(window.scrollY > 0);
    window.addEventListener('scroll', onScroll, { passive: true });
  }
}
