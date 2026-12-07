// Service illustrations (Luke, 4 Dec 2026). Drawn from the Regenta mark (the nine-dot diamond) and the big
// translucent circle in the service photos; sand on green. Mocked in mocks/service-brochure.html.
// [data-illo="<service slug>"]: the service's drawing, built when it scrolls into view, then a slow idle loop
//   (Market Intelligence: new data sets; Development Consultancy: the plan re-plans; Brand: ripples and turning
//   rings; New Homes Sales: homes selling while absorption fills).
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
  .il-seek circle, .il-pick circle { transform-origin:0 0; }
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

// Illustrations: one language for all four, built from the Regenta mark (the nine-dot diamond)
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
const LET = { cols:5, rows:5, x0:90, y0:48, gx:30, gy:26 };
const ACQ = [[52,140],[100,140],[148,140],[196,140],[244,140],[76,64],[124,64],[172,64],[220,64]];
const DIS = { plot:'M108 70L188 62L198 140L120 154Z', buyers:[-150,-95,-35,20,75,140,200] };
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
  // Lettings: a block of flats; windows light as homes are let, the odd one empties and is re-let (occupancy).
  let: { svg: (() => {
    const { cols, rows, x0, y0, gx, gy } = LET; let o = '', i = 0;
    o += `<path class="il-line" pathLength="1" style="--d:100ms" d="M${x0-22} 196V${y0-26}H${x0+(cols-1)*gx+22}V196"/>`;
    o += `<path class="il-line il-faint" pathLength="1" style="--d:300ms" d="M40 196H260"/>`;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = x0 + c*gx, y = y0 + r*gy;
      o += `<rect class="il-hfill" data-i="${i}" x="${x-9}" y="${y-8}" width="18" height="16" rx="2" style="transform-origin:${x}px ${y}px"/>`;
      o += `<rect class="il-line" pathLength="1" x="${x-9}" y="${y-8}" width="18" height="16" rx="2" style="--d:${400 + i*45}ms"/>`;
      i++;
    }
    o += `<path class="il-line" pathLength="1" style="--d:1300ms" d="M${150-12} 196V176H${150+12}V196"/>`;
    return `<svg viewBox="0 0 300 210" fill="none">${o}</svg>`;
  })(), idle(svg){
    const wins = [...svg.querySelectorAll('.il-hfill')], n = wins.length;
    const pick = (on) => { const f = wins.filter(w => w.classList.contains('sold') === on); return f[Math.floor(Math.random()*f.length)]; };
    const fill = () => {
      const w = pick(false); if (w) w.classList.add('sold');
      if (wins.filter(x => x.classList.contains('sold')).length < n - 2) later(svg, fill, 220 + Math.random()*260);
      else later(svg, churn, 1600);
    };
    // once nearly full: a home empties, then is re-let a moment later
    const churn = () => {
      const w = pick(true); if (w) { w.classList.remove('sold'); later(svg, () => { const v = pick(false); if (v) v.classList.add('sold'); }, 1400); }
      later(svg, churn, 2600);
    };
    later(svg, fill, 700);
  }},
  // Acquisitions: a street of homes; a search ring moves between them and each one it settles on is secured.
  acq: { svg: (() => {
    let o = `<path class="il-line il-faint" pathLength="1" style="--d:100ms" d="M24 150H276"/>`;
    o += `<path class="il-line il-faint" pathLength="1" style="--d:250ms" d="M24 74H276"/>`;
    ACQ.forEach(([x, y], i) => {
      o += `<path class="il-hfill" data-i="${i}" style="transform-origin:${x}px ${y}px" d="${house(x, y)}"/>`;
      o += `<path class="il-line" pathLength="1" style="--d:${350 + i*80}ms" d="${house(x, y)}"/>`;
    });
    o += `<g class="il-seek" style="transform:translate(${ACQ[0][0]}px,${ACQ[0][1]}px);transition:transform 1.1s cubic-bezier(.65,0,.35,1)">${dot(0, 0, 24, 'il-ring il-dashed', 1300)}${dot(0, 0, 24, 'il-disc', 1300)}</g>`;
    return `<svg viewBox="0 0 300 210" fill="none">${o}</svg>`;
  })(), idle(svg){
    const homes = [...svg.querySelectorAll('.il-hfill')], seek = svg.querySelector('.il-seek');
    const run = () => {
      const order = homes.map((_, i) => i).sort(() => Math.random() - .5).slice(0, 4); let k = 0;
      const step = () => {
        const i = order[k], [x, y] = ACQ[i];
        seek.style.transform = `translate(${x}px,${y}px)`;
        later(svg, () => homes[i].classList.add('sold'), 1000);
        k++;
        if (k < order.length) later(svg, step, 2000);
        else later(svg, () => { homes.forEach(h => h.classList.remove('sold')); later(svg, run, 1200); }, 2600);
      };
      step();
    };
    later(svg, run, 600);
  }},
  // Disposals: a land plot; interest ripples out to purchasers around it, and one is chosen.
  dis: { svg: (() => {
    const cx = 150, cy = 108; let o = '';
    o += pulse(cx, cy, 34, 0, 'il-ripple') + pulse(cx, cy, 34, 1500, 'il-ripple') + pulse(cx, cy, 34, 3000, 'il-ripple');
    o += `<path class="il-fill" style="--d:900ms" d="${DIS.plot}"/>`;
    o += `<path class="il-line" pathLength="1" style="--d:150ms" d="${DIS.plot}"/>`;
    [[-1,0],[0,-1],[0,0],[1,0],[0,1]].forEach(([p, q], i) => o += dot(cx + p*13, cy + q*13, 4.5, 'il-dot', 500 + i*70));
    o += dot(cx, cy, 92, 'il-ring', 1000);
    DIS.buyers.forEach((deg, i) => { const t = deg*Math.PI/180; o += dot(cx + 92*Math.cos(t), cy + 92*Math.sin(t), 6, 'il-dot il-buyer', 1300 + i*110, `data-i="${i}"`); });
    o += `<g class="il-pick" style="opacity:0;transition:opacity .6s ease,transform 1s cubic-bezier(.65,0,.35,1)">${dot(0, 0, 13, 'il-ring', 0)}</g>`;
    return `<svg viewBox="0 0 300 216" fill="none">${o}</svg>`;
  })(), idle(svg){
    const cx = 150, cy = 108, pick = svg.querySelector('.il-pick'); let last = -1;
    const next = () => {
      let i; do { i = Math.floor(Math.random()*DIS.buyers.length); } while (i === last); last = i;
      const t = DIS.buyers[i]*Math.PI/180;
      pick.style.transform = `translate(${cx + 92*Math.cos(t)}px,${cy + 92*Math.sin(t)}px)`;
      pick.style.opacity = '1';
      later(svg, next, 3600);
    };
    later(svg, next, 1500);
  }}
};
ILLO.dc.svg = ILLO.dc.svg; // drawn on first show via ILLO.dc.draw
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
    el.innerHTML = ILLO[k].svg;
    if (k === 'dc') ILLO.dc.draw(el.querySelector('svg'), DC.layouts[0]);
  });

  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target;
    io.unobserve(el);
    el.classList.add('is-in');
    if (el.dataset.k && !reduce) startIdle(el, el.dataset.k);
  }), { threshold: 0.45 });
  illos.filter((el) => el.dataset.k).forEach((el) => io.observe(el));
  funnels.forEach((el) => io.observe(el));
}
