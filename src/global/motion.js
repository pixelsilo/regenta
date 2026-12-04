// Scroll reveals, parallax and card hovers. Replaces every Webflow interaction on the site (#57, Nov 2026):
// the classic (IX2) ones and the newer GSAP ones, so Webflow no longer loads its interactions engine, GSAP or
// ScrollTrigger, and nothing sits hidden until those load. Values are the ones the interactions used.
//
// 1. Reveals, set in Webflow with the ps attribute (unchanged): [ps="grow"] grows in itself,
//    [ps="grow-children"] its children one after another, [ps="grow-group"] its [ps="grow-item"]s one after
//    another. Scale .95 → 1 and fade in, 0.6s, 0.2s apart, once the top is 15% up the window. Anything already
//    on screen when the page loads stays as it is (no flash); reduced motion: no reveals.
// 2. Parallax: images and blocks drift as their section scrolls through the window (PARALLAX below), eased
//    like the old interactions' smoothing. Uses the CSS `translate` property, so it adds to any transform
//    set in Webflow and to the reveal's scale.
// 3. Card hovers through .is-hover combo classes (lib/card-hover.js): services cards (.ssg_link) and the
//    Property search results (.li_thumb-link).

import cardHover from '../lib/card-hover.js';

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');
const REVEAL = { duration: 600, stagger: 200, easing: 'cubic-bezier(.25,.46,.45,.94)', start: 0.85 };

// Items in a sideways-snapping list (the services slider's cards) rise in instead of growing: a scaled card has a
// smaller box, so the list snaps to a different place while it reveals and jumps back ~13px when it finishes.
function hidden(el) {
  const snap = el.parentElement && getComputedStyle(el.parentElement).scrollSnapType;
  return snap && /\b(x|both|inline)\b/.test(snap) ? ['translate', '0 1.5rem'] : ['scale', '0.95'];
}

function reveals() {
  const groups = [];
  document.querySelectorAll('[ps="grow"]').forEach((el) => groups.push({ trigger: el, items: [el] }));
  document.querySelectorAll('[ps="grow-children"]').forEach((el) => groups.push({ trigger: el, items: [...el.children] }));
  document.querySelectorAll('[ps="grow-group"]').forEach((el) => groups.push({ trigger: el, items: [...el.querySelectorAll('[ps="grow-item"]')] }));
  if (REDUCED.matches || !('IntersectionObserver' in window)) return;

  const line = window.innerHeight * REVEAL.start;
  const waiting = new Map();
  groups.forEach((group) => {
    const box = group.trigger.getBoundingClientRect();
    if (!box.height && !box.width) return; // hidden (tab, closed panel): leave it alone
    if (box.top < line) return; // on screen already
    group.items.forEach((el) => { el.style.opacity = '0'; el.style[hidden(el)[0]] = hidden(el)[1]; });
    waiting.set(group.trigger, group);
  });
  if (!waiting.size) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const group = waiting.get(entry.target);
      if (!group) return;
      io.unobserve(entry.target);
      waiting.delete(entry.target);
      group.items.forEach((el, i) => {
        const [prop, from] = hidden(el);
        el.style.opacity = '';
        el.style[prop] = '';
        el.animate([{ opacity: 0, [prop]: from }, { opacity: 1, [prop]: prop === 'scale' ? '1' : '0 0' }], {
          duration: REVEAL.duration, delay: i * REVEAL.stagger, easing: REVEAL.easing, fill: 'backwards',
        });
      });
    });
  }, { rootMargin: `0px 0px -${Math.round((1 - REVEAL.start) * 100)}% 0px` });
  waiting.forEach((group) => io.observe(group.trigger));
}

// Each section: the element that drives it, when its progress runs from 0 to 1, and what moves.
// enter: 0 when the section's top meets the bottom of the window, 1 when its bottom leaves the top.
// top: 0 when its top is at the top of the window (heroes at the top of the page), 1 when its bottom is.
const PARALLAX = [
  { trigger: '.home-hero_bg-holder', from: 'top', move: [['.home-hero_bg-image', 'y', 5, -5, '%']] },
  { trigger: '.scroll-image-div', move: [['.scroll-image', 'y', 0, -10, '%']] },
  { trigger: '.section-land-strip', move: [['.regenta-homes_bg-strip', 'x', 0, -25, '%'], ['.sbs_content-right', 'y', -2, 2, 'rem']] },
  {
    trigger: '.regenta-homes_section',
    move: [
      ['.regenta-homes-circle', 'y', 8, -8, 'rem'],
      ['.regenta-homes_content', 'y', 4, -4, 'rem'],
      ['.rb_image-1', 'y', 4, -4, '%'],
      ['.hh_dots-copy', 'y', 0, -8, 'rem'],
    ],
  },
];
const SMOOTH = 0.12; // share of the remaining distance covered per frame

function parallax() {
  if (REDUCED.matches) return;
  const items = [];
  PARALLAX.forEach((config) => {
    document.querySelectorAll(config.trigger).forEach((trigger) => {
      const moves = [];
      config.move.forEach(([sel, axis, a, b, unit]) => {
        trigger.querySelectorAll(sel).forEach((el) => moves.push({ el, axis, a, b, unit }));
      });
      if (moves.length) items.push({ trigger, from: config.from || 'enter', moves, now: null, live: false });
    });
  });
  if (!items.length) return;

  const progress = (item) => {
    const box = item.trigger.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = item.from === 'top' ? -box.top / box.height : (vh - box.top) / (vh + box.height);
    return Math.min(1, Math.max(0, p));
  };
  const apply = (item) => {
    item.moves.forEach(({ el, axis, a, b, unit }) => {
      const v = (a + (b - a) * item.now).toFixed(3) + unit;
      el.style.translate = axis === 'x' ? `${v} 0` : `0 ${v}`;
    });
  };

  let frame = 0;
  const tick = () => {
    frame = 0;
    let moving = false;
    items.forEach((item) => {
      if (!item.live) return;
      const target = progress(item);
      if (item.now === null) item.now = target;
      else item.now += (target - item.now) * SMOOTH;
      if (Math.abs(target - item.now) < 0.0005) item.now = target;
      else moving = true;
      apply(item);
    });
    if (moving) frame = requestAnimationFrame(tick);
  };
  const kick = () => { if (!frame) frame = requestAnimationFrame(tick); };

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const item = items.find((i) => i.trigger === entry.target);
      if (item) item.live = entry.isIntersecting;
    });
    kick();
  });
  items.forEach((item) => {
    item.now = progress(item);
    apply(item);
    io.observe(item.trigger);
  });
  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', kick);
}

// Services cards: the photo zooms, the copy opens, the emblem and arrow slide in and the card fills green.
// The whole-card link (.ssg_link-block) was hidden until hover; it's always there now so keyboards reach it,
// and on touch screens the first tap opens the card and the second follows the link (as before).
// The green fill is its own layer (.ssg_fill) fading in by opacity. It used to be .ssg_content's background-color
// fading in, which Chrome occasionally painted wrongly (the overlay flashed off) when moving quickly between cards.
// The zoom grows .ssg_image-div's box (inset 0 to -5%).
const SSG_PARTS = '.ssg_image-div, .ssg_fill, .ssg_copy, .service-card-arrow, .ssg_dots';
const TOUCH = window.matchMedia('(hover: none)');

function serviceCards() {
  const cards = document.querySelectorAll('.ssg_link');
  if (!cards.length) return;
  const roots = new Set([...cards].map((card) => card.parentElement));
  roots.forEach((root) => cardHover(root, '.ssg_link', SSG_PARTS));
  document.addEventListener('click', (e) => {
    if (!TOUCH.matches) return;
    const card = e.target.closest('.ssg_link');
    if (!card || card.classList.contains('is-hover')) return;
    e.preventDefault();
    document.querySelectorAll('.ssg_link.is-hover').forEach((other) => {
      other.classList.remove('is-hover');
      other.querySelectorAll(SSG_PARTS).forEach((el) => el.classList.remove('is-hover'));
    });
    card.classList.add('is-hover');
    card.querySelectorAll(SSG_PARTS).forEach((el) => el.classList.add('is-hover'));
  }, true);
}

export default function motion() {
  reveals();
  parallax();
  serviceCards();
  // Property search results: photo zooms, development logo fades in (.li_thumb / .li_development-logo .is-hover)
  document.querySelectorAll('.li_thumb-link').forEach((link) => {
    const root = link.closest('.w-dyn-items') || link.parentElement;
    if (root.dataset.liHover) return;
    root.dataset.liHover = '1';
    cardHover(root, '.li_thumb-link', '.li_thumb, .li_development-logo');
  });
}
