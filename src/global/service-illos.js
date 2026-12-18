// Service illustrations (Luke, 4 Dec 2026). Drawn from the Regenta mark (the nine-dot diamond) and the big
// translucent circle in the service photos; sand on green. Mocked in mocks/service-brochure.html.
// [data-illo="<service slug>"]: the service's drawing, built when it scrolls into view, then a slow idle loop
//   (Market Intelligence: new data sets; Development Consultancy: the plan re-plans; Brand: ripples and turning
//   rings; New Homes Sales: homes selling while absorption fills). Lettings, Acquisitions and Disposals are drawn
//   live instead (see LIVE): occupancy over time; homes picked from a stream; offers rising for a home.
// [data-funnel]: the New Homes Sales "measures that matter" funnel; builds once on scroll.
// The CSS below only styles the generated SVG parts, which the Designer can't reach. Reduced motion: no build, no loop.

const CSS = `
  .illo svg { width:100%; height:auto; display:block; overflow:visible; }
  /* illustrations: hidden until .is-in builds them; .is-idle adds the slow loop */
  /* reset --d so a delay set on a parent (e.g. a card's reveal) never leaks into the drawing */
  .illo { --d:0ms; }
  .illo svg * { transition-delay:var(--d,0ms); }
  .il-ghost { fill:#e3e5db; opacity:0; transform:scale(0); transition:transform .5s cubic-bezier(.34,1.56,.64,1), opacity .5s ease; }
  .is-in .il-ghost { opacity:.1; transform:scale(1); }
  .il-dot { fill:#e3e5db; opacity:0; transform:scale(0); transition:transform .7s cubic-bezier(.34,1.56,.64,1), opacity .4s ease; }
  .il-line { stroke:#e3e5db; stroke-width:1.75; stroke-linecap:round; stroke-linejoin:round; fill:none; stroke-dasharray:1; stroke-dashoffset:1; transition:stroke-dashoffset 1.2s cubic-bezier(.65,0,.35,1); }
  .il-faint { stroke-opacity:.45; }
  .il-ring { stroke:#e3e5db; stroke-width:1.25; fill:none; opacity:0; transform:scale(.7); transition:transform 1.1s cubic-bezier(.2,.8,.2,1), opacity 1.1s ease; }
  .il-dashed { stroke-dasharray:3 7; stroke-width:1.5; }
  .il-disc { fill:#e3e5db; opacity:0; transform:scale(.4); transition:transform 1.3s cubic-bezier(.2,.8,.2,1), opacity 1.3s ease; }
  .il-fill { fill:#e3e5db; opacity:0; transition:opacity .9s ease; }
  .il-solid { fill:#e3e5db; opacity:0; transform:scale(0); transition:transform .8s cubic-bezier(.34,1.56,.64,1), opacity .5s ease; }
  .il-house { fill:#0b2b26; opacity:0; transition:opacity .5s ease; }
  .il-mover { fill:#e3e5db; opacity:0; transition:opacity .6s ease; }
  .il-pulse, .il-ripple { fill:none; stroke:#e3e5db; stroke-width:1; opacity:0; }
  .is-in .il-dot { opacity:.95; transform:scale(1); }
  .is-in .il-soft { opacity:.4; }
  .is-in .il-pop { opacity:1; }
  .is-in .il-line { stroke-dashoffset:0; }
  .is-in .il-ring { opacity:.4; transform:scale(1); }
  .is-in .il-disc { opacity:.14; transform:scale(1); }
  .is-in .il-fill { opacity:.16; }
  .is-in .il-solid { opacity:1; transform:scale(1); }
  .is-in .il-house { opacity:1; }

  .is-in .il-dot.off { opacity:0; transform:scale(0); }
  .il-dot { transition:transform .7s cubic-bezier(.34,1.56,.64,1), opacity .4s ease; }
  .il-peak { transition:transform 1s cubic-bezier(.65,0,.35,1); }
  /* DC junction dots: scale from their own centre, and pulse on once the walls are drawn */
  .il-j, .il-zone circle { transform-box:fill-box; transform-origin:center; }
  .is-in .il-j { animation:il-pop .6s cubic-bezier(.34,1.56,.64,1) both; animation-delay:var(--d); }
  @keyframes il-pop { 0% { transform:scale(0); opacity:0; } 60% { transform:scale(1.5); opacity:1; } 100% { transform:scale(1); opacity:.95; } }
  .il-hfill { fill:#e3e5db; opacity:0; transform:scale(.6); transition:transform .5s cubic-bezier(.34,1.56,.64,1), opacity .35s ease; }
  .il-hfill.sold { opacity:.95; transform:scale(1); }
  /* Disposals: offer bars grow from the baseline; the home glides between its spot and the winning bar */
  .il-bar { transform-box:fill-box; transform-origin:50% 100%; transform:scaleY(0); transition:transform 1s cubic-bezier(.2,.8,.2,1), fill-opacity .6s ease, stroke-opacity .6s ease; }
  .il-home { transition:transform 1.2s cubic-bezier(.65,0,.35,1); }
  .il-track { stroke:#e3e5db; stroke-opacity:.2; stroke-width:3; stroke-linecap:round; opacity:0; transition:opacity .6s ease; }
  .is-in .il-track { opacity:1; }
  .il-prog { stroke:#e3e5db; stroke-width:3; stroke-linecap:round; transform:scaleX(0); transform-origin:58px 192px; transition:transform .6s cubic-bezier(.2,.8,.2,1); }
  /* idle loop */
  .il-mover.on { opacity:1; }
  .il-drop.on { opacity:.85; }
  .is-idle .il-pulse { animation:il-pulse 3.2s cubic-bezier(.2,.6,.3,1) infinite; }
  .is-idle .il-ripple { animation:il-ripple 4.5s cubic-bezier(.2,.6,.3,1) infinite; }
  .is-idle .il-spin { animation:il-spin var(--dur,60s) linear infinite var(--dir,normal); }
  .is-idle .il-breathe { animation:il-breathe 3.4s ease-in-out infinite; }
  .is-idle .il-breathe-slow { animation:il-breathe-slow 7s ease-in-out infinite; }
  @keyframes il-pulse { 0% { transform:scale(1); opacity:.5; } 100% { transform:scale(2.4); opacity:0; } }
  @keyframes il-ripple { 0% { transform:scale(.6); opacity:.45; } 100% { transform:scale(4); opacity:0; } }
  @keyframes il-spin { to { transform:rotate(360deg); } }
  @keyframes il-breathe { 0%,100% { transform:scaleY(1); } 50% { transform:scaleY(1.05); } }
  @keyframes il-breathe-slow { 0%,100% { transform:scale(1); } 50% { transform:scale(1.045); } }
  @media (prefers-reduced-motion: reduce) {
    .illo svg * { transition:none !important; animation:none !important; }
    .il-mover, .il-pulse, .il-ripple { display:none; }
  }
  .funnel { width:100%; }
  .fsvg { width:100%; height:auto; display:block; overflow:visible; font-family:inherit; }
  .fsvg text { font-size:15px; font-weight:600; text-anchor:middle; }
  .fsvg .fs { font-size:13px; fill:#0b2b26; text-anchor:start; }
  .fsvg .fs.end { text-anchor:end; }
  /* build once on scroll: bands open out top to bottom, labels follow, then the extras */
  .fb { transform:scaleX(0); opacity:0; transition:transform .8s cubic-bezier(.2,.8,.2,1), opacity .4s ease; transition-delay:var(--d); }
  .fl, .fs { opacity:0; transition:opacity .6s ease; transition-delay:var(--d); }
  .fa { fill:none; stroke:#0b2b26; stroke-width:1.75; stroke-dasharray:.03 .03; stroke-linecap:round; opacity:0; transition:opacity .4s ease; transition-delay:var(--d); }
  .fa.solid { stroke-dasharray:1; stroke-dashoffset:1; opacity:1; transition:stroke-dashoffset .5s ease; transition-delay:var(--d); }
  .fa-head { fill:none; stroke:#0b2b26; stroke-width:1.75; stroke-linecap:round; stroke-linejoin:round; opacity:0; transition:opacity .4s ease; transition-delay:var(--d); }
  .fh { transform:scale(0); transition:transform .7s cubic-bezier(.34,1.56,.64,1); transition-delay:var(--d); }
  .fbar { stroke-dasharray:160; stroke-dashoffset:160; transition:stroke-dashoffset 1.1s cubic-bezier(.2,.8,.2,1); transition-delay:var(--d); }
  .funnel.is-in .fb { transform:scaleX(1); opacity:1; }
  .funnel.is-in .fl, .funnel.is-in .fs, .funnel.is-in .fa, .funnel.is-in .fa-head { opacity:1; }
  .funnel.is-in .fa.solid { stroke-dashoffset:0; }
  .funnel.is-in .fh { transform:scale(1); }
  .funnel.is-in .fbar { stroke-dashoffset:48; }
  @media (prefers-reduced-motion: reduce) { .fsvg * { transition:none !important; } }
  /* overview service cards (.ov-card): on hover or keyboard focus the Explore pill fills sand and its arrow nudges right.
     The card's own colour change and lift are Webflow hover styles; this part needs the parent's hover, which Webflow can't set. */
  .ov-card:hover .ov-card_go, .ov-card:focus-visible .ov-card_go { background-color:#e3e5db; color:#0b2b26; }
  .ov-card:hover .ov-card_arrow, .ov-card:focus-visible .ov-card_arrow { background-color:#0b2b26; color:#e3e5db; }
  .ov-card_arrow svg { transition:transform .4s cubic-bezier(.2,.8,.2,1); }
  .ov-card:hover .ov-card_arrow svg, .ov-card:focus-visible .ov-card_arrow svg { transform:translateX(2px); }
`;

// Illustrations (the original four): one language for all four, built from the Regenta mark (the nine-dot diamond)
// and the big translucent circle used in the service photos. Sand on green, nothing else.
// Two stages: a build when the panel scrolls into view (.is-in), then an idle loop that means something:
//   Market Intelligence: new data sets come in, the line follows, the peak is re-highlighted.
//   Development Consultancy: the plan is re-planned; walls move, the chosen room and the circle follow.
//   Brand & Marketing: ripples leave the mark, the audience rings turn.
//   New Homes Sales: homes on a development sell one by one while the absorption bar fills, then a new phase.
const dot = (x, y, r, cls, d, extra='') => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}" style="--d:${d}ms;transform-origin:${x}px ${y}px" ${extra}/>`;
const pulse = (x, y, r, delay, cls) => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}" style="transform-origin:${x}px ${y}px;animation-delay:${delay}ms"/>`;
const ease = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2;
// timers live on each svg, so several illustrations can run on one page
function stopIdle(svg){ if (!svg) return; (svg._t || []).forEach(clearTimeout); svg._t = []; cancelAnimationFrame(svg._raf); }
function later(svg, fn, ms){ (svg._t = svg._t || []).push(setTimeout(fn, ms)); }
function tween(svg, ms, step, done){ const t0 = performance.now(); const f = now => { const k = Math.min(1, (now - t0)/ms); step(ease(k)); if (k < 1) svg._raf = requestAnimationFrame(f); else done && done(); }; svg._raf = requestAnimationFrame(f); }

const MI = { cols:7, rows:8, dx:34, dy:22, x0:46, y0:186,
  sets:[[3,5,2,6,4,8,7],[5,4,6,3,7,5,6],[2,4,5,7,6,4,8],[6,7,5,4,3,5,4],[4,3,6,5,8,6,5]] };
const DC = { layouts:[
  { a:115, b:105, c:150, d:160, room:'tr' },
  { a:88,  b:140, c:84,  d:150, room:'bl' },
  { a:140, b:72,  c:122, d:172, room:'br' } ] };
const SALES = { cols:4, rows:3, x0:69, y0:52, gx:54, gy:46 };
const house = (x, y) => `M${x-11} ${y+10}V${y-2}L${x} ${y-12}L${x+11} ${y-2}V${y+10}Z`;

const ILLO = {
  mi: { svg: (() => {
    const { cols, rows, dx, dy, x0, y0, sets } = MI; let o = '';
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) o += dot(x0 + c*dx, y0 - r*dy, 2.6, 'il-ghost', c*35 + r*25);
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++)
      o += dot(x0 + c*dx, y0 - r*dy, 5.5, 'il-dot' + (r >= sets[0][c] ? ' off' : ''), 120 + c*110 + r*55, `data-c="${c}" data-r="${r}"`);
    const tops = sets[0].map((h, c) => [x0 + c*dx, y0 - (h-1)*dy]);
    o += `<path class="il-line il-trend" pathLength="1" style="--d:1150ms" d="M${tops.map(p=>p.join(' ')).join('L')}"/>`;
    const pk = tops[sets[0].indexOf(Math.max(...sets[0]))];
    o += `<g class="il-peak" style="transform:translate(${pk[0]}px,${pk[1]}px)">${dot(0, 0, 14, 'il-ring', 1800)}</g>`;
    return `<svg viewBox="0 0 300 210" fill="none">${o}</svg>`;
  })(), idle(svg){
    const { dx, dy, x0, y0, sets } = MI; let i = 0; let tops = sets[0].map(h => h);
    const path = svg.querySelector('.il-trend'), peak = svg.querySelector('.il-peak');
    const next = () => {
      i = (i + 1) % sets.length; const to = sets[i], from = tops.slice();
      svg.querySelectorAll('.il-dot[data-c]').forEach(el => {
        const c = +el.dataset.c, r = +el.dataset.r;
        el.style.setProperty('--d', (c*45 + Math.abs(r - to[c])*35) + 'ms');
        el.classList.toggle('off', r >= to[c]);
      });
      tween(svg, 1000, k => { const h = from.map((f, c) => f + (to[c] - f)*k);
        path.setAttribute('d', 'M' + h.map((v, c) => `${x0 + c*dx} ${y0 - (v-1)*dy}`).join('L')); }, () => { tops = to.slice(); });
      const m = to.indexOf(Math.max(...to));
      peak.style.transform = `translate(${x0 + m*dx}px,${y0 - (to[m]-1)*dy}px)`;
      later(svg, next, 3400);
    };
    later(svg, next, 1800);
  }},
  dc: { svg: (() => {
    let o = `<path class="il-line" pathLength="1" style="--d:100ms" d="M30 30H200V190H30Z"/>`;
    ['w1','w2','w3','w4'].forEach((w, i) => o += `<path class="il-line il-${w}" pathLength="1" style="--d:${450 + i*200}ms"/>`);
    o += `<rect class="il-fill il-room" style="--d:1700ms"/>`;
    for (let i = 0; i < 12; i++) o += `<circle class="il-dot il-j" r="4.5" style="--d:${1500 + i*45}ms"/>`;
    o += `<g class="il-zone"><circle class="il-disc" cx="0" cy="0" style="--d:1900ms"/><circle class="il-ring il-dashed" cx="0" cy="0" style="--d:1900ms"/></g>`;
    return `<svg viewBox="-35 0 300 220" fill="none" style="overflow:visible">${o}</svg>`;
  })(),
  // the rectangle of the highlighted room for a layout
  rect(L){ const { a, b, c, d } = L; return { tr:[a, 30, 200, c], bl:[30, b, a, 190], br:[d, c, 200, 190] }[L.room]; },
  draw(svg, L, R){
    const { a, b, c, d } = L;
    svg.querySelector('.il-w1').setAttribute('d', `M30 ${b}H${a}`);
    svg.querySelector('.il-w2').setAttribute('d', `M${a} 30V190`);
    svg.querySelector('.il-w3').setAttribute('d', `M${a} ${c}H200`);
    svg.querySelector('.il-w4').setAttribute('d', `M${d} ${c}V190`);
    const J = [[30,30],[200,30],[30,190],[200,190],[30,b],[a,b],[a,30],[a,190],[a,c],[200,c],[d,c],[d,190]];
    svg.querySelectorAll('.il-j').forEach((el, i) => { el.setAttribute('cx', J[i][0]); el.setAttribute('cy', J[i][1]); });
    R = R || ILLO.dc.rect(L);
    const room = svg.querySelector('.il-room');
    room.setAttribute('x', R[0] + 6); room.setAttribute('y', R[1] + 6);
    room.setAttribute('width', Math.max(0, R[2] - R[0] - 12)); room.setAttribute('height', Math.max(0, R[3] - R[1] - 12));
    // circle centred on the room, sized to cover it with a little margin
    const cx = (R[0] + R[2])/2, cy = (R[1] + R[3])/2, r = Math.hypot(R[2] - R[0], R[3] - R[1])/2 + 6;
    svg.querySelector('.il-zone').setAttribute('transform', `translate(${cx} ${cy})`);
    svg.querySelectorAll('.il-zone circle').forEach(el => el.setAttribute('r', r));
  }, idle(svg){
    const Ls = DC.layouts; let i = 0;
    const next = () => {
      const from = Ls[i]; i = (i + 1) % Ls.length; const to = Ls[i];
      const R0 = ILLO.dc.rect(from), R1 = ILLO.dc.rect(to);
      tween(svg, 1500, k => {
        const L = {}; ['a','b','c','d'].forEach(p => L[p] = from[p] + (to[p] - from[p])*k);
        ILLO.dc.draw(svg, L, R0.map((v, j) => v + (R1[j] - v)*k));
      });
      later(svg, next, 4400);
    };
    later(svg, next, 1600);
  }},
  mk: { svg: (() => {
    const cx = 150, cy = 108, u = 13; let o = '';
    o += pulse(cx, cy, 30, 0, 'il-ripple') + pulse(cx, cy, 30, 1500, 'il-ripple') + pulse(cx, cy, 30, 3000, 'il-ripple');
    [[0,-2],[-1,-1],[1,-1],[-2,0],[0,0],[2,0],[-1,1],[1,1],[0,2]].forEach(([p, q], i) => o += dot(cx + p*u, cy + q*u, 5.5, 'il-dot', 80 + i*70));
    [[52, [-40, 150], 70], [78, [15, 200, 290], -95], [100, [-70, 105, 235], 130]].forEach(([r, degs, dur], i) => {
      o += dot(cx, cy, r, 'il-ring', 750 + i*240);
      o += `<g class="il-spin" style="transform-origin:${cx}px ${cy}px;--dur:${Math.abs(dur)}s;--dir:${dur < 0 ? 'reverse' : 'normal'}">`;
      degs.forEach((deg, j) => { const t = deg*Math.PI/180; o += dot(cx + r*Math.cos(t), cy + r*Math.sin(t), 6, 'il-dot il-pop', 1450 + i*160 + j*90); });
      o += '</g>';
    });
    return `<svg viewBox="0 0 300 216" fill="none">${o}</svg>`;
  })(), idle(){} },
  sales: { svg: (() => {
    const { cols, rows, x0, y0, gx, gy } = SALES; let o = '', i = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = x0 + c*gx, y = y0 + r*gy;
      o += `<path class="il-hfill" data-i="${i}" style="transform-origin:${x}px ${y}px" d="${house(x, y)}"/>`;
      o += `<path class="il-line" pathLength="1" style="--d:${120 + i*70}ms" d="${house(x, y)}"/>`;
      i++;
    }
    o += `<line class="il-track" x1="58" y1="192" x2="242" y2="192" style="--d:900ms"/>`;
    o += `<line class="il-prog" x1="58" y1="192" x2="242" y2="192"/>`;
    o += `<circle class="il-dot il-end" cx="242" cy="192" r="5" style="--d:1100ms;transform-origin:242px 192px"/>`;
    return `<svg viewBox="0 0 300 210" fill="none">${o}</svg>`;
  })(), idle(svg){
    const homes = [...svg.querySelectorAll('.il-hfill')], prog = svg.querySelector('.il-prog'), n = homes.length;
    const run = () => {
      const order = homes.map((_, i) => i).sort(() => Math.random() - .5); let sold = 0;
      const sell = () => {
        homes[order[sold]].classList.add('sold'); sold++;
        prog.style.transform = `scaleX(${sold/n})`;
        if (sold < n) later(svg, sell, 380 + Math.random()*420);
        else later(svg, () => { homes.forEach((h, i) => setTimeout(() => h.classList.remove('sold'), i*40)); prog.style.transform = 'scaleX(0)'; later(svg, run, 1400); }, 1900);
      };
      sell();
    };
    later(svg, run, 900);
  }},
  // Lettings, Acquisitions and Disposals are drawn live by LIVE below (their motion is continuous, not build-then-idle).
  let: { live: true }, acq: { live: true }, dis: { live: true },
};
ILLO.dc.svg = ILLO.dc.svg; // drawn on first show via ILLO.dc.draw

// Live drawings (Luke, 7 Dec 2026; mocked in mocks/dev/illos-v3.html). Each takes an empty svg and runs until the
// page closes. With reduced motion they draw one still frame.
//   Lettings: occupancy over time. Rows are homes, time runs right to left past a "now" line; tenancies are bands
//     with short gaps (voids) before the next tenant, who arrives with a small pulse.
//   Acquisitions: homes stream down three lanes like traffic; now and then one is lifted out and carried into an
//     open 3 x 3 portfolio grid; when it's full the grid clears.
//   Disposals: the home waits on the left while offers rise in rounds; the best is chosen and the home moves to it.
const NS = 'http://www.w3.org/2000/svg', SAND = '#e3e5db', CARD = '#173833';
const HOUSE = 'M-11 10V-2L0-12L11-2V10Z';
const mk = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random()*(b - a);
let fadeN = 0;
// a soft fade at the edges of a moving area; returns the mask's url
function fadeMask(svg, x, y, w, h, vertical) {
  const id = 'il-fade-' + (++fadeN), defs = mk('defs', {}, svg);
  const g = mk('linearGradient', { id: id + 'g', x1:0, y1:0, x2: vertical ? 0 : 1, y2: vertical ? 1 : 0 }, defs);
  [[0, 0], [.14, 1], [.86, 1], [1, 0]].forEach(([o, a]) => mk('stop', { offset:o, 'stop-color':'#fff', 'stop-opacity':a }, g));
  const m = mk('mask', { id, maskUnits:'userSpaceOnUse', x, y, width:w, height:h }, defs);
  mk('rect', { x, y, width:w, height:h, fill:`url(#${id}g)` }, m);
  return `url(#${id})`;
}
function tweenP(ms, f) {
  return new Promise(res => { const t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0)/ms); f(ease(k)); if (k < 1) requestAnimationFrame(step); else res(); };
    requestAnimationFrame(step); });
}

const LIVE = {
  let(svg, still) {
    const ROWS = [44, 74, 104, 134, 164], X0 = 58, NOW = 222, PX = 14; // PX: pixels per second of time
    const mask = fadeMask(svg, X0, 20, NOW - X0 + 4, 180, false);
    ROWS.forEach(y => mk('path', { d:HOUSE, transform:`translate(32 ${y}) scale(.72)`, fill:'none', stroke:SAND, 'stroke-width':2.2, 'stroke-linejoin':'round' }, svg));
    ROWS.forEach(y => mk('line', { x1:X0, y1:y, x2:NOW, y2:y, stroke:SAND, 'stroke-opacity':.1, 'stroke-width':12, 'stroke-linecap':'round' }, svg));
    mk('line', { x1:NOW, y1:24, x2:NOW, y2:184, stroke:SAND, 'stroke-width':1.5, 'stroke-dasharray':'2 5', 'stroke-opacity':.6 }, svg);
    const layer = mk('g', { mask }, svg), pulses = mk('g', {}, svg);
    if (still) {
      ROWS.forEach((y, i) => [[X0 + 6, 120 + i*14], [132 + i*14, NOW - 6]].forEach(([a, b]) =>
        mk('line', { x1:a, x2:b, y1:y, y2:y, stroke:SAND, 'stroke-width':12, 'stroke-linecap':'round', 'stroke-opacity':.92 }, layer)));
      return;
    }
    const t0 = performance.now()/1000;
    const rows = ROWS.map((y, i) => ({ y, bands:[], next:t0 + .3 + i*.35, endAt:0 }));
    const pulse = y => {
      const c = mk('circle', { cx:NOW, cy:y, r:6, fill:SAND }, pulses);
      c.animate([{ r:6, opacity:1 }, { r:16, opacity:0 }], { duration:900, easing:'cubic-bezier(.2,.6,.3,1)' }).onfinish = () => c.remove();
    };
    const frame = () => {
      const t = performance.now()/1000;
      rows.forEach(r => {
        const cur = r.bands[r.bands.length - 1];
        if (cur && cur.end === null && t >= r.endAt) cur.end = r.endAt;      // a tenancy ends: a void opens
        if ((!cur || cur.end !== null) && t >= r.next) {                    // a new tenant moves in
          r.bands.push({ start:t, end:null, node:mk('line', { y1:r.y, y2:r.y, stroke:SAND, 'stroke-width':12, 'stroke-linecap':'round' }, layer) });
          r.endAt = t + rnd(5, 11); r.next = r.endAt + rnd(.5, 1.4);
          pulse(r.y);
        }
        r.bands.forEach(b => {
          const x1 = NOW - (t - b.start)*PX, x2 = b.end === null ? NOW : NOW - (t - b.end)*PX;
          b.node.setAttribute('x1', Math.max(x1, X0 - 20) + 6); b.node.setAttribute('x2', x2 - 6);
          b.node.setAttribute('stroke-opacity', x2 - x1 > 12 ? .92 : 0);
        });
        r.bands = r.bands.filter(b => { const gone = b.end !== null && NOW - (t - b.end)*PX < X0 - 20; if (gone) b.node.remove(); return !gone; });
      });
      requestAnimationFrame(frame);
    };
    frame();
  },

  acq(svg, still) {
    const LANES = [38, 78, 118], TOP = 14, BOT = 196, SPEED = [22, 30, 18]; // px per second per lane
    const mask = fadeMask(svg, 16, TOP, 130, BOT - TOP, true);
    mk('line', { x1:156, y1:TOP + 10, x2:156, y2:BOT - 10, stroke:SAND, 'stroke-opacity':.18, 'stroke-width':1.5 }, svg);
    const slots = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const x = 196 + c*36, y = 58 + r*40; slots.push([x, y]);
      mk('rect', { x:x - 15, y:y - 15, width:30, height:30, rx:4, fill:'none', stroke:SAND, 'stroke-opacity':.22, 'stroke-width':1.25, 'stroke-dasharray':'3 4' }, svg);
    }
    const stream = mk('g', { mask }, svg), top = mk('g', {}, svg), cars = [];
    const make = (lane, y) => {
      const g = mk('g', {}, stream);
      mk('path', { d:HOUSE, fill:SAND, 'fill-opacity':0, stroke:SAND, 'stroke-width':1.75, 'stroke-linejoin':'round' }, g);
      const c = { g, lane, x:LANES[lane], y, s:.85, held:false }; cars.push(c); return c;
    };
    const place = c => c.g.setAttribute('transform', `translate(${c.x} ${c.y}) scale(${c.s})`);
    LANES.forEach((_, l) => { let y = BOT; while (y > TOP - 30) { make(l, y); y -= rnd(34, 70); } });
    if (still) {
      cars.forEach(place);
      slots.slice(0, 4).forEach(([x, y]) => mk('path', { d:HOUSE, fill:SAND, transform:`translate(${x} ${y})` }, top));
      return;
    }
    let last = performance.now();
    const frame = now => {
      const dt = Math.min(.1, (now - last)/1000); last = now;
      LANES.forEach((_, l) => {
        const lane = cars.filter(c => c.lane === l && !c.held);
        lane.forEach(c => { c.y += SPEED[l]*dt; });
        if (Math.min(...lane.map(c => c.y), 999) > TOP - 30 + rnd(30, 60)) make(l, TOP - 30); // keep the traffic coming
      });
      cars.forEach(place);
      for (let i = cars.length - 1; i >= 0; i--) if (!cars[i].held && cars[i].y > BOT + 30) { cars[i].g.remove(); cars.splice(i, 1); }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    (async () => {
      await sleep(1200);
      for (;;) {
        for (let n = 0; n < slots.length; n++) {
          await sleep(rnd(900, 1700));
          const choice = cars.filter(c => !c.held && c.y > 60 && c.y < 150);
          if (!choice.length) { n--; continue; }
          const c = choice[Math.floor(Math.random()*choice.length)];
          c.held = true; top.appendChild(c.g);
          c.g.firstChild.setAttribute('fill-opacity', .95);                 // lifted: it fills and grows
          await tweenP(350, e => { c.s = .85 + .4*e; });
          const x0 = c.x, y0 = c.y, [tx, ty] = slots[n];                   // carried over to the next free cell
          await tweenP(1000, e => { c.x = x0 + (tx - x0)*e; c.y = y0 + (ty - y0)*e - Math.sin(e*Math.PI)*18; c.s = 1.25 - .25*e; });
        }
        await sleep(2400);
        const held = cars.filter(c => c.held);                             // the grid clears for the next round
        await tweenP(600, e => held.forEach(c => c.g.setAttribute('opacity', 1 - e)));
        held.forEach(c => { c.g.remove(); cars.splice(cars.indexOf(c), 1); });
        await sleep(600);
      }
    })();
  },

  dis(svg, still) {
    const BASE = 178, XS = [128, 164, 200, 236, 272], W = 20, H = 118, HOME = [54, BASE - 19], SCALE = 1.9;
    mk('line', { x1:20, y1:BASE, x2:280, y2:BASE, stroke:SAND, 'stroke-opacity':.4, 'stroke-width':1.5 }, svg);
    const bars = XS.map(x => mk('rect', { x:x - W/2, y:BASE - H, width:W, height:H, rx:4, class:'il-bar', fill:SAND, 'fill-opacity':.14, stroke:SAND, 'stroke-width':1.5, 'stroke-opacity':.55 }, svg));
    const home = mk('g', { class:'il-home' }, svg);
    mk('path', { d:HOUSE, fill:SAND }, home);
    mk('rect', { x:-3, y:2, width:6, height:8, fill:CARD }, home);
    const put = (x, y, s) => { home.style.transform = `translate(${x}px,${y}px) scale(${s})`; };
    const setH = (b, k) => { b.style.transform = `scaleY(${k})`; };
    put(...HOME, SCALE);
    if (still) { [.35, .6, .45, .8, .5].forEach((k, i) => setH(bars[i], k)); return; }
    (async () => {
      await sleep(600);
      for (;;) {
        let h = bars.map(() => rnd(.18, .5));                                // round one: offers come in
        for (let i = 0; i < bars.length; i++) { setH(bars[i], h[i]); await sleep(180); }
        await sleep(1400);
        h = h.map(v => Math.random() < .6 ? Math.min(.92, v + rnd(.12, .36)) : v); // round two: some raise
        bars.forEach((b, i) => setH(b, h[i]));
        await sleep(1500);
        const w = h.indexOf(Math.max(...h));                                 // the best offer is chosen
        bars.forEach((b, i) => { b.setAttribute('fill-opacity', i === w ? .95 : .05); b.setAttribute('stroke-opacity', i === w ? 0 : .22); });
        await sleep(700);
        put(XS[w], BASE - H*h[w] - 13.5, 1.05);                              // and the home moves across to it
        await sleep(2800);
        bars.forEach(b => { setH(b, 0); b.setAttribute('fill-opacity', .14); b.setAttribute('stroke-opacity', .55); });
        put(...HOME, SCALE);
        await sleep(1600);
      }
    })();
  },
};
// Start the idle loop once the build has settled.
function startIdle(el, k){
  const svg = el.querySelector('svg');
  later(svg, () => { el.classList.add('is-idle'); ILLO[k].idle(svg); }, 2300);
}

const KEY = { sales: 'sales', marketing: 'mk', 'market-intelligence': 'mi', 'development-consultancy': 'dc',
  lettings: 'let', acquisitions: 'acq', disposals: 'dis' };

function addStyles() {
  if (document.getElementById('regenta-illos')) return;
  const s = document.createElement('style');
  s.id = 'regenta-illos';
  s.textContent = CSS;
  document.head.appendChild(s);
}

export default function serviceIllos() {
  const illos = [...document.querySelectorAll('[data-illo]')];
  const funnels = [...document.querySelectorAll('[data-funnel]')];
  if (!illos.length && !funnels.length) return;
  addStyles();
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  illos.forEach((el) => {
    const k = KEY[el.getAttribute('data-illo')] || el.getAttribute('data-illo');
    if (!ILLO[k] || el.dataset.illoReady) return;
    el.dataset.illoReady = '1';
    el.dataset.k = k;
    el.classList.add('illo');
    el.innerHTML = ILLO[k].live ? '<svg viewBox="0 0 300 210" fill="none"></svg>' : ILLO[k].svg;
    if (k === 'dc') ILLO.dc.draw(el.querySelector('svg'), DC.layouts[0]);
  });

  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target;
    io.unobserve(el);
    el.classList.add('is-in');
    const k = el.dataset.k;
    if (k && LIVE[k]) LIVE[k](el.querySelector('svg'), reduce);
    else if (k && !reduce) startIdle(el, k);
  }), { threshold: 0.45 });
  illos.filter((el) => el.dataset.k).forEach((el) => io.observe(el));
  funnels.forEach((el) => io.observe(el));
}
