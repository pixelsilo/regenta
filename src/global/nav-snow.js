// Christmas: gentle snow in the top-left corner of the navbar (Luke, 2 Dec 2026).
// A canvas sits between the navbar's background (.navbar_green, z 0) and its content (.navbar_content, z 1),
// so flakes fall behind the logo and links. Flakes are densest in the top-left corner and fade out towards
// the right and before the bottom of the navbar, so nothing ever falls below it.
// Runs 1 December to 6 January only (add ?snow to preview it outside those dates), and not at all for
// visitors who ask for reduced motion. Flakes take the logo's colour, so they suit the dark and white navs.

const SEASON = (d) => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export default function navSnow() {
  const nav = document.querySelector('.navbar');
  if (!nav || nav.querySelector('[data-nav-snow]')) return;
  const forced = new URLSearchParams(location.search).has('snow');
  if (!forced && !SEASON(new Date())) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.setAttribute('data-nav-snow', '');
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'absolute', top: '0', left: '0', zIndex: '0', pointerEvents: 'none',
    width: 'min(34rem, 70%)', height: '100%',
  });
  // Last child: after .navbar_green (z 0) so it paints over the background, still under .navbar_content (z 1).
  nav.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const logo = nav.querySelector('.navbar_logo') || nav;

  let w = 0, h = 0, dpr = 1, colour = '255,255,255';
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
    f.y = anywhere ? Math.random() * h : -4 - Math.random() * 10;
    f.t = 0;
    return f;
  };

  const resize = () => {
    const box = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = box.width; h = box.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const target = Math.round(Math.max(16, Math.min(48, w / 9)));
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
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.t += dt;
      f.y += f.vy * dt;
      const x = f.x0 + f.vx * f.t + Math.sin(f.t * f.freq + f.phase) * f.sway;
      if (f.y > h + 4 || x > w + 4) { spawn(f, false); continue; }
      // Fade towards the bottom of the navbar and towards the right, so it reads as a corner of snow.
      const fade = (1 - smooth(0.4, 0.95, f.y / h)) * (1 - smooth(0.25, 1, x / w));
      if (fade <= 0.01) continue;
      ctx.globalAlpha = f.alpha * fade;
      ctx.fillStyle = `rgb(${colour})`;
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
}
