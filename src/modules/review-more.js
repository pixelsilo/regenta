// Review more (#57): the purchaser reviews on the New Homes Sales service page.
// Webflow structure (root has data-module="review-more"):
//   [data-rev-body]                  wraps the Reviews collection list (filtered by "Show on New Homes Sales",
//                                    sorted by Name, limit 9)
//     .w-dyn-item                    one per review (.svc2-rev_item); the card's class is bound to Card style
//                                    (normal | big | dark), as on Purchaser Stories
//     [data-rev-fade]                gradient over the bottom of the list
//   [data-rev-more]                  the button: a link to /purchaser-stories, so it works without this script
//     [data-rev-label]               its text ("Load more")
//     [data-rev-icon-more]           down arrow for "Load more", hidden with .is-hidden once it becomes the link
//     [data-rev-icon]                arrow-out icon, hidden with .is-hidden until the button becomes the link
//
// Three reviews show in full. The next three peek out under the fade with "Load more"; any after that wait.
// "Load more" opens the list to all of them with an eased height change, then the button becomes
// "See all purchaser stories" with the arrow, linking to /purchaser-stories. With three or fewer reviews
// it starts as that link.
// Classes added (styled in Webflow): .is-peek on the peeking row (cut to a short height), .is-peek-more on
// its 2nd and 3rd cards (hidden on tablet and phone, where cards stack), .is-hold on the rest (hidden).
// "Site Sales" in a review reads Regenta, as on Purchaser Stories.

import { rename } from './purchaser-stories.js';

const SHOWN = 3;
const EASE = 'cubic-bezier(.23, 1, .32, 1)';

export default function reviewMore(root) {
  const body = root.querySelector('[data-rev-body]');
  const items = [...root.querySelectorAll('[data-rev-body] .w-dyn-item')];
  const fade = root.querySelector('[data-rev-fade]');
  const btn = root.querySelector('[data-rev-more]');
  const label = btn?.querySelector('[data-rev-label]');
  const icon = btn?.querySelector('[data-rev-icon]');
  const iconMore = btn?.querySelector('[data-rev-icon-more]');
  const peekRow = items.slice(SHOWN, SHOWN * 2);
  const held = items.slice(SHOWN * 2);
  const extra = [...peekRow, ...held];
  let open = false;

  items.forEach((item) => rename(item, true));

  const toStories = () => {
    open = true;
    if (label) label.textContent = 'See all purchaser stories';
    icon?.classList.remove('is-hidden');
    iconMore?.classList.add('is-hidden');
  };

  const setHidden = (item, on) => {
    item.inert = on; // half-hidden and waiting cards can't be tabbed into or read out
    if (on) item.setAttribute('aria-hidden', 'true');
    else item.removeAttribute('aria-hidden');
  };

  if (!extra.length || !btn || !body) {
    if (fade) fade.style.display = 'none';
    toStories();
    return;
  }

  peekRow.forEach((item, i) => {
    item.classList.add('is-peek');
    item.classList.toggle('is-peek-more', i > 0);
    setHidden(item, true);
  });
  held.forEach((item) => {
    item.classList.add('is-hold');
    setHidden(item, true);
  });

  btn.addEventListener('click', (event) => {
    if (open) return; // now a plain link to /purchaser-stories
    event.preventDefault();

    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const from = body.offsetHeight;
    // Cards not on screen yet (the waiting row, and on phones the peeking row's 2nd and 3rd) fade in
    const arriving = extra.filter((item) => getComputedStyle(item).display === 'none');
    extra.forEach((item) => {
      item.classList.remove('is-peek', 'is-peek-more', 'is-hold');
      setHidden(item, false);
    });
    const to = body.offsetHeight;
    toStories();

    if (still || !body.animate) {
      if (fade) fade.style.display = 'none';
      return;
    }

    // Grow the list from its peeking height to its full height, fade the gradient out,
    // and bring in the cards that were waiting.
    body.style.overflow = 'hidden';
    const grow = body.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: 900, easing: EASE });
    grow.onfinish = grow.oncancel = () => { body.style.overflow = ''; };
    if (fade) {
      fade.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: 'ease-out' })
        .onfinish = () => { fade.style.display = 'none'; };
    }
    arriving.forEach((item, i) => {
      item.animate(
        [{ opacity: 0, transform: 'translateY(1rem)' }, { opacity: 1, transform: 'none' }],
        { duration: 700, delay: 150 + i * 80, easing: EASE, fill: 'backwards' },
      );
    });
  });
}
