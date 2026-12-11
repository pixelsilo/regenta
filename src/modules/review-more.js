// Review more (#57): the purchaser reviews on the New Homes Sales service page.
// Webflow structure (root has data-module="review-more"):
//   [data-rev-body]                  wraps the Reviews collection list (filtered by "Show on New Homes Sales", limit 6)
//     .w-dyn-item                    one per review (.svc2-rev_item)
//     [data-rev-fade]                gradient over the bottom of the list
//   [data-rev-more]                  the button: a link to /purchaser-stories, so it works without this script
//     [data-rev-label]               its text ("Load more")
//     [data-rev-icon-more]           down arrow for "Load more", hidden with .is-hidden once it becomes the link
//     [data-rev-icon]                arrow-out icon, hidden with .is-hidden until the button becomes the link
//
// Three reviews show in full. Any more (up to three) peek out under the fade with "Load more".
// Clicking it shows them in full and the button becomes "See all purchaser stories" with the arrow,
// linking to /purchaser-stories. With three or fewer reviews it starts as that link.
// Classes added (styled in Webflow): .is-peek on the extra items (cut to a short height),
// .is-peek-more on the second and third extra items (hidden on tablet and phone, where cards stack).

const SHOWN = 3;

export default function reviewMore(root) {
  const items = [...root.querySelectorAll('[data-rev-body] .w-dyn-item')];
  const fade = root.querySelector('[data-rev-fade]');
  const btn = root.querySelector('[data-rev-more]');
  const label = btn?.querySelector('[data-rev-label]');
  const icon = btn?.querySelector('[data-rev-icon]');
  const iconMore = btn?.querySelector('[data-rev-icon-more]');
  const extra = items.slice(SHOWN);
  let open = false;

  const toStories = () => {
    open = true;
    if (fade) fade.style.display = 'none';
    if (label) label.textContent = 'See all purchaser stories';
    icon?.classList.remove('is-hidden');
    iconMore?.classList.add('is-hidden');
  };

  const peek = (on) => {
    extra.forEach((item, i) => {
      item.classList.toggle('is-peek', on);
      item.classList.toggle('is-peek-more', on && i > 0);
      item.inert = on; // half-hidden cards can't be tabbed into or read out
      if (on) item.setAttribute('aria-hidden', 'true');
      else item.removeAttribute('aria-hidden');
    });
  };

  if (!extra.length || !btn) {
    toStories();
    return;
  }

  peek(true);
  btn.addEventListener('click', (event) => {
    if (open) return; // now a plain link to /purchaser-stories
    event.preventDefault();
    peek(false);
    toStories();
  });
}
