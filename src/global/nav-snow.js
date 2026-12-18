// Christmas: gentle snow in the top-left corner of the navbar (Luke, 2 Dec 2026).
// A canvas sits after the navbar's background (.navbar_green, z 0) and under its content (.navbar_content, z 1),
// so flakes fall behind the logo and links. Flakes are densest in the top-left corner and fade out towards
// the right and before the bottom of the navbar, so nothing shows below it.
// The navbar changes height as the page scrolls. The canvas keeps a fixed height and the fade follows the
// navbar's current bottom edge each frame, so the snow carries on smoothly while the navbar resizes.
// It is the last thing to start: after the page has fully loaded and the browser is idle, then it fades in.
// Runs 1 December to 6 January only (add ?snow to preview it outside those dates), and not at all for
// visitors who ask for reduced motion. Flakes take the logo's colour, so they suit the dark and white navs.

const SEASON = (d) => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const HEIGHT = 140; // px: taller than the navbar at its largest, so resizing never clips or resets the canvas

function run(nav) {
  if (nav.querySelector('[data-nav-snow]')) return;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('data-nav-snow', '');
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'absolute', top: '0', left: '0', zIndex: '0', pointerEvents: 'none',
    width: 'min(34rem, 70%)', height: `${HEIGHT}px`, opacity: '0', transition: 'opacity 1.6s ease',
  });
  nav.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const logo = nav.querySelector('.navbar_logo') || nav;

  let w = 0, dpr = 1, navH = nav.getBoundingClientRect().height, colour = '255,255,255';
  const flakes = [];

  // A flake: depth z (0 far, 1 near) sets size, speed and brightness; each sways on its own rhythm.
  const spawn = (f, anywhere) => {
    const z = Math.random() ** 1.4;
    f.z = z;
    f.r = 0.5 + z * 1.9 + Math.random() * 0.3;
    f.vy = 7 + z * 20 + Math.random() * 6;           // px per second
    f.vx = 1.5 + Math.random() * 5;                   // a light breeze to the right
    f.sway = 3 + Math.random() * 10;
    f.freq = 0.3 + Math.random() * 0.9;
    f.phase = Math.random() * Math.PI * 2;
    f.alpha = 0.45 + z * 0.5;
    f.x0 = w * Math.random() ** 1.8 - 10;             // most start near the left edge
    f.y = anywhere ? Math.random() * navH : -4 - Math.random() * 10;
    f.t = 0;
    return f;
  };

  // Only the width can change (window resizes); the height is fixed.
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.getBoundingClientRect().width;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(HEIGHT * dpr);
    const target = Math.round(Math.max(18, Math.min(52, w / 8)));
    while (flakes.length < target) flakes.push(spawn({}, true));
    flakes.length = target;
  };
  const readColour = () => {
    const m = getComputedStyle(logo).color.match(/\d+(\.\d+)?/g);
    if (m) colour = `${m[0]},${m[1]},${m[2]}`;
  };

  let last = performance.now(), raf = 0, colourTimer = 0;
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    colourTimer += dt;
    if (colourTimer > 0.5) { colourTimer = 0; readColour(); }
    navH = nav.getBoundingClientRect().height;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, HEIGHT);
    ctx.fillStyle = `rgb(${colour})`;
    for (const f of flakes) {
      f.t += dt;
      f.y += f.vy * dt;
      const x = f.x0 + f.vx * f.t + Math.sin(f.t * f.freq + f.phase) * f.sway;
      if (f.y > HEIGHT || x > w + 4) { spawn(f, false); continue; }
      // Fade towards the navbar's current bottom edge and towards the right: a corner of snow.
      const fade = (1 - smooth(0.4, 0.95, f.y / navH)) * (1 - smooth(0.25, 1, x / w));
      if (fade <= 0.01) continue;
      ctx.globalAlpha = f.alpha * fade;
      ctx.beginPath();
      ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
      if (f.z > 0.6) { // near flakes get a soft halo
        ctx.globalAlpha = f.alpha * fade * 0.18;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    raf = requestAnimationFrame(frame);
  };

  const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  new ResizeObserver(resize).observe(canvas);
  resize();
  readColour();
  start();
  requestAnimationFrame(() => { canvas.style.opacity = '1'; });
}

export default function navSnow() {
  const nav = document.querySelector('.navbar');
  if (!nav) return;
  const forced = new URLSearchParams(location.search).has('snow');
  if (!forced && !SEASON(new Date())) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Start last: once everything else has loaded, when the browser has a quiet moment.
  const whenIdle = () => (window.requestIdleCallback
    ? window.requestIdleCallback(() => run(nav), { timeout: 3000 })
    : setTimeout(() => run(nav), 1500));
  if (document.readyState === 'complete') whenIdle();
  else window.addEventListener('load', whenIdle, { once: true });
}
