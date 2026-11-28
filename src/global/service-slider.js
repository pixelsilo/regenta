// Services slider (service-slider component: Home, About, Careers). Replaces Slick (#57 Lighthouse).
// The list (.slider_cl) is a native horizontal scroller styled in Webflow: cards are sized to show
// 3.5 / 2.5 / 1.5 at a time, snap to the list's left padding, and stop one card per swipe
// (scroll-snap-stop), which is how Slick moved. This file adds what the browser doesn't:
// - the arrow buttons (.slider-prev / .slider-next in the same .section) move one card, and dim
//   (opacity 0.5, disabled) at either end, as before;
// - click-and-drag with a mouse moves one card in the drag direction, like Slick's draggable,
//   and a drag doesn't follow the card's link.
// Touch and trackpad scrolling are the browser's own.

const DRAG_START = 6; // px a mouse must move before it counts as a drag rather than a click
const SNAP_BACK = 650; // ms to keep snapping off while a drag settles (Safari has no scrollend)

function step(list) {
  const cards = list.children;
  if (cards.length < 2) return list.clientWidth;
  return cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
}

function maxScroll(list) {
  return list.scrollWidth - list.clientWidth;
}

function setArrow(btn, off) {
  if (!btn) return;
  btn.disabled = off;
  btn.style.opacity = off ? '0.5' : '1';
}

function goTo(list, left) {
  list.scrollTo({ left: Math.max(0, Math.min(left, maxScroll(list))), behavior: 'smooth' });
}

function initSlider(list) {
  if (list.hasAttribute('data-slider-ready')) return;
  list.setAttribute('data-slider-ready', '');
  const section = list.closest('.section') || document;
  const prev = section.querySelector('.slider-prev');
  const next = section.querySelector('.slider-next');

  // Arrows dim at the ends.
  let frame = 0;
  const update = () => {
    frame = 0;
    setArrow(prev, list.scrollLeft <= 2);
    setArrow(next, list.scrollLeft >= maxScroll(list) - 2);
  };
  const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
  list.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  update();

  // One card per click, from the card currently at the start.
  const move = (dir) => {
    const s = step(list);
    const index = Math.round(list.scrollLeft / s);
    goTo(list, (index + dir) * s);
  };
  prev?.addEventListener('click', () => { if (!prev.disabled) move(-1); });
  next?.addEventListener('click', () => { if (!next.disabled) move(1); });

  // Mouse drag: follow the pointer, then settle one card in the drag direction.
  let drag = null;
  let suppressClick = false;
  let restore = 0;
  list.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = { x: e.clientX, left: list.scrollLeft, index: Math.round(list.scrollLeft / step(list)), moved: false };
  });
  list.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(dx) < DRAG_START) return;
      drag.moved = true;
      clearTimeout(restore);
      list.style.scrollSnapType = 'none'; // or the browser fights the drag
      list.style.cursor = 'grabbing';
      list.setPointerCapture(e.pointerId);
    }
    list.scrollLeft = drag.left - dx;
  });
  const end = (e) => {
    if (!drag) return;
    const { moved, index, x } = drag;
    drag = null;
    if (!moved) return;
    suppressClick = true;
    setTimeout(() => { suppressClick = false; }, 0);
    list.style.cursor = '';
    const dir = e.clientX < x ? 1 : -1;
    goTo(list, (index + dir) * step(list));
    restore = setTimeout(() => { list.style.scrollSnapType = ''; }, SNAP_BACK);
  };
  list.addEventListener('pointerup', end);
  list.addEventListener('pointercancel', end);
  // A drag that ends on a card shouldn't open it.
  list.addEventListener('click', (e) => {
    if (suppressClick) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  // Stop the browser dragging the card's image or link instead.
  list.addEventListener('dragstart', (e) => e.preventDefault());
}

export default function serviceSlider() {
  document.querySelectorAll('.slider_cl').forEach(initSlider);
}
