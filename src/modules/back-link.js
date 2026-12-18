// "Go back" link on the Case Studies template. Root: data-module="back-link" (the link at the top of the
// side panel, linked to /case-studies in the Designer). The label sits in [data-back-label].
//
// Came from another page on this site: the link goes back in history, to wherever the visitor was
// (a service page, the home page, another case study). From the case studies index it reads
// "Back to case studies", from a service page "Back to <service>", from anywhere else "Go back". Arrived from outside the site or straight to the page: it keeps its
// /case-studies link and reads "All case studies".

const INDEX_PATH = '/case-studies';

// Service page slug -> the name shown on the button ("Back to New Homes Sales").
// Names match the Services collection; a service not listed here just reads "Go back".
const SERVICES = {
  'market-intelligence': 'Market Intelligence',
  'development-consultancy': 'Development Consultancy',
  marketing: 'Brand & Marketing Strategy',
  sales: 'New Homes Sales',
  lettings: 'Lettings',
  acquisitions: 'Acquisitions',
  disposals: 'Disposals',
};

function sameSiteReferrer() {
  if (!document.referrer) return null;
  try {
    const ref = new URL(document.referrer);
    if (ref.origin !== window.location.origin) return null;
    if (ref.pathname === window.location.pathname) return null;
    return ref;
  } catch (e) {
    return null;
  }
}

export default function backLink(root) {
  const label = root.querySelector('[data-back-label]');
  const setLabel = (text) => {
    if (label) label.textContent = text;
  };

  const ref = sameSiteReferrer();
  if (!ref || window.history.length < 2) {
    setLabel('All case studies');
    return;
  }

  const path = ref.pathname.replace(/\/+$/, '') || '/';
  const service = path.match(/^\/services\/([^/]+)$/);
  if (path === INDEX_PATH) setLabel('Back to case studies');
  else if (service && SERVICES[service[1]]) setLabel(`Back to ${SERVICES[service[1]]}`);
  else setLabel('Go back');

  root.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    window.history.back();
  });
}
