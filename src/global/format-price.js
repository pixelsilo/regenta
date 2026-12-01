// Formats raw CMS prices ("445000") with thousands separators ("445,000").
// Targets #price (the ID is repeated on every listing card) and [data-price].
// Was: Site settings > Head (snippets/site-code/site-head.html).
export default function formatPrice() {
  document.querySelectorAll('[id="price"], [data-price]').forEach((el) => {
    const raw = el.textContent.trim();
    const value = parseFloat(raw);
    if (!raw || Number.isNaN(value)) return;
    el.textContent = value.toLocaleString('en-US');
  });

  // Property Search cards: the "To let from £… pcm" line ([data-rent], .li_rent, hidden in Webflow)
  // shows only when the development has a Rent from (pcm) figure in the CMS (1 Dec 2026).
  document.querySelectorAll('[data-rent]').forEach((line) => {
    const amount = line.querySelector('[data-price]');
    if (amount && amount.textContent.trim() && !amount.classList.contains('w-dyn-bind-empty')) line.style.display = 'block';
  });
}
