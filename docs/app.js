import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const P = window.PROFILE;
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const desktop = matchMedia('(min-width: 901px)').matches;

/* ============================================================ RENDER CONTENT */
function render() {
  $('#intro').textContent = P.intro;
  $('#edu').textContent = P.edu;
  const fc = ['#38BDF8', '#A78BFA', '#FFB52E'];
  P.focus.forEach((f, i) => { const s = el('span', '', esc(f)); s.style.setProperty('--c', fc[i % 3]); $('#focus').append(s); });
  $('#mailto').href = 'mailto:' + P.email;

  // at a glance (all facts from the real profile data)
  const learning = (P.stages.find(s => s.s === 'L') || { items: [] }).items;
  const core = P.stages.find(s => s.s === 'U')?.items || [];
  [
    ['ROLE', '#FF9D00', 'Fresher AI/ML Engineer', 'Open to AI/ML Engineer, Data Scientist and ML / GenAI internship roles.'],
    ['EDUCATION', '#A78BFA', 'B.Tech ECE · 2022–2026', 'Guru Nanak Dev University · CGPA 8.26 / 10'],
    ['CAN DO TODAY', '#38BDF8', 'End-to-end ML pipelines', 'Data → SQL/PostgreSQL → EDA & features → scikit-learn / XGBoost → cross-validated results → REST API.'],
    ['CORE STACK', '#34D399', core.join(' · '), 'Used in real projects, not just courses.'],
    ['LEARNING NOW', '#FFB52E', learning.join(' · '), 'Going deep on generative and agentic AI, with projects on the roadmap.'],
    ['HOW I WORK', '#FF4D6D', 'Measure, then claim', 'Every model is checked against a baseline; every number on this site is verifiable.'],
  ].forEach(([k, c, t, d]) => {
    const e = el('div', 'card g reveal'); e.style.setProperty('--c', c);
    e.innerHTML = `<span class="k mono">${k}</span><h3>${esc(t)}</h3><p>${esc(d)}</p>`;
    $('#glanceGrid').append(e);
  });
  [['64', '%', 'directional accuracy', 'ARGUS vs 50% coin-flip', '#A78BFA'], ['18', '%', 'lower MAE', 'ARGUS vs naive baseline', '#38BDF8'],
   ...P.achieve.map(x => { const m = String(x.v).match(/^(\d+)(.*)$/); return [m ? m[1] : x.v, m ? m[2] : '', x.t, x.s, x.c]; })]
    .forEach(([v, suf, t, s, c]) => {
      const e = el('div', 'pf reveal'); e.style.setProperty('--c', c);
      e.innerHTML = `<b class="count" data-to="${v}" data-suffix="${esc(suf)}">0</b><span>${esc(t)}</span><small>${esc(s)}</small>`;
      $('#proof').append(e);
    });

  // arsenal
  const chip = (t, s, c) => `<span class="chip ${s === 'U' ? '' : s.toLowerCase()}" style="--c:${c}">${esc(t)}</span>`;
  P.arsenal.forEach(p => {
    const d = el('div', 'card panel reveal'); d.style.setProperty('--c', p.color);
    d.innerHTML = `<div class="ph"><b>${esc(p.name.toUpperCase())}</b><span>${p.jp}</span></div><div class="chips">${p.items.map(i => chip(i.t, i.s, p.color)).join('')}</div>`;
    $('#arsenalGrid').append(d);
  });

  // argus
  $('#argusSub').textContent = P.argus.sub;
  $('#argusProblem').textContent = P.argus.problem;
  $('#argusPoints').innerHTML = P.argus.points.map(p => `<li>${esc(p)}</li>`).join('');
  $('#pipeline').innerHTML = P.argus.flow.map((f, i) => `<div class="node" style="--c:${f.c}"><i>${String(i + 1).padStart(2, '0')}</i><b>${esc(f.t)}</b><span>${esc(f.s)}</span></div>`).join('');
  $('#argusStack').innerHTML = P.argus.stack.map(s => chip(s, 'U', '#38BDF8')).join('');
  $('#argusLink').href = P.links.argus;

  // work
  $('#challanSub').textContent = P.challan.sub;
  $('#mods').innerHTML = ['auth', 'challan', 'payment', 'refund', 'notify', 'user', 'admin'].map(m => `<span>${m}</span>`).join('');
  $('#challanPoints').innerHTML = P.challan.points.map(p => `<li>${esc(p)}</li>`).join('');
  $('#challanStack').innerHTML = P.challan.stack.map(s => chip(s, 'U', '#FF4D6D')).join('');
  const cppLinks = { 'Trading Engine': P.links.trading, 'IntelliProfiler': P.links.profiler };
  P.cpp.forEach(c => {
    const d = el('article', 'card cpp tilt reveal');
    d.innerHTML = `<div class="tag">C++ · ${esc(c.s)}</div><h3>${esc(c.t)}</h3><p>${esc(c.d)}</p>${cppLinks[c.t] ? `<a href="${cppLinks[c.t]}" target="_blank" rel="noopener">View repository →</a>` : ''}`;
    $('#cpp').append(d);
  });

  // roadmap
  P.roadmap.forEach((r, i) => {
    const d = el('article', 'card road tilt reveal'); d.style.setProperty('--c', r.c);
    d.innerHTML = `<div class="top"><i>P-${String(i + 1).padStart(2, '0')}</i><span>PLANNED</span></div><h3>${esc(r.t)}</h3><p>${esc(r.d)}</p>
      <div class="chips">${r.stack.map(s => chip(s, 'P', r.c)).join('')}</div><div class="proves">◆ ${esc(r.proves)}</div>`;
    $('#roadGrid').append(d);
  });

  // telemetry (real data snapshot from the last build)
  const S = P.stats;
  $('#telSub').textContent = `Real GitHub data · snapshot ${S.synced} · the README version refreshes daily`;
  [[S.total, 'CONTRIBUTIONS', 'last 12 months', '#FF9D00'], [S.active, 'ACTIVE DAYS', 'with ≥1 contribution', '#A78BFA'],
   [S.best_streak, 'LONGEST STREAK', 'consecutive days', '#38BDF8', 'd'], [S.repos, 'PUBLIC REPOS', 'owned, non-fork', '#34D399']]
    .forEach(([v, l, s, c, suf]) => {
      const d = el('div', 'card tile reveal'); d.style.setProperty('--c', c);
      d.innerHTML = `<span>${l}</span><b class="count" data-to="${v}" data-suffix="${suf || ''}">0</b><small>${s}</small>`;
      $('#tiles').append(d);
    });
  S.days.forEach(([dt, lvl, c]) => { const i = el('i', lvl ? 'l' + lvl : ''); i.title = `${c} on ${dt}`; $('#heat').append(i); });
  lineChart(S.monthly);
  const code = (S.code || []).filter(c => c[0] !== 'Jupyter Notebook');
  const tot = code.reduce((a, c) => a + c[1], 0) || 1, mx = code.length ? code[0][1] : 1;
  const LC = { Python: '#38BDF8', 'C++': '#FF9D00', HTML: '#FF4D6D', CSS: '#22D3EE', JavaScript: '#FFB52E', PowerShell: '#A78BFA', Java: '#E83E5B' };
  $('#codeBars').innerHTML = code.slice(0, 7).map(([l, n]) =>
    `<div class="cb"><span>${esc(l)}</span><div class="track"><i style="--w:${(100 * n / mx).toFixed(1)}%;--c:${LC[l] || '#94A3B8'}"></i></div><b>${Math.round(100 * n / tot)}%</b></div>`).join('');

  // lab
  P.method.forEach(m => { const d = el('div', 'card m reveal'); d.style.setProperty('--c', m.c); d.innerHTML = `<b>${m.n}</b><h5>${esc(m.t)}</h5><p>${esc(m.d)}</p>`; $('#method').append(d); });
  P.stages.forEach(s => {
    const d = el('div', 'card stage reveal' + (s.s === 'L' ? ' now' : '')); d.style.setProperty('--c', s.c);
    d.innerHTML = `<div class="w">${esc(s.when)}</div><h4 class="mono">${esc(s.name)} · ${s.jp}</h4><div class="chips">${s.items.map(t => chip(t, s.s, s.c)).join('')}</div>`;
    $('#stages').append(d);
  });

  // record
  P.achieve.forEach(a => {
    const m = String(a.v).match(/^(\d+)(.*)$/);
    const d = el('div', 'card reveal'); d.style.setProperty('--c', a.c);
    d.innerHTML = `<b ${m ? `class="count" data-to="${m[1]}" data-suffix="${esc(m[2])}"` : ''}>${m ? 0 : esc(a.v)}</b><h5>${esc(a.t)}</h5><p>${esc(a.s)}</p>`;
    $('#ach').append(d);
  });

  // contact
  $('#emailBig').textContent = P.email; $('#emailBig').href = 'mailto:' + P.email;
  $('#links').innerHTML = [['GitHub', P.links.github], ['LinkedIn', P.links.linkedin], ['Kaggle', P.links.kaggle], ['Email', 'mailto:' + P.email]]
    .map(([n, u]) => `<a class="magnetic" href="${u}" target="_blank" rel="noopener">${n} →</a>`).join('');
}

function lineChart(monthly) {
  const svg = $('#lineChart'), ks = Object.keys(monthly), vs = Object.values(monthly);
  const W = 560, H = 220, l = 34, r = 10, t = 20, b = 30, mx = Math.max(5, Math.ceil(Math.max(...vs) / 5) * 5);
  const X = i => l + i * (W - l - r) / (vs.length - 1), Y = v => t + (H - t - b) * (1 - v / mx);
  const M = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
  let g = '';
  for (let v = 0; v <= mx; v += 5) g += `<line x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#2A3550" stroke-dasharray="2 5"/><text x="${l - 8}" y="${Y(v) + 4}" fill="#94A3B8" font-size="11" text-anchor="end" font-family="JetBrains Mono">${v}</text>`;
  const pts = vs.map((v, i) => `${X(i)},${Y(v)}`).join(' ');
  g += `<defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF9D00" stop-opacity=".4"/><stop offset="1" stop-color="#8B5CF6" stop-opacity="0"/></linearGradient>
        <linearGradient id="lg" x1="0" x2="1"><stop offset="0" stop-color="#A78BFA"/><stop offset="1" stop-color="#FFB52E"/></linearGradient></defs>
        <polygon class="area" points="${X(0)},${Y(0)} ${pts} ${X(vs.length - 1)},${Y(0)}" fill="url(#ag)"/>
        <polyline class="line" points="${pts}" fill="none" stroke="url(#lg)" stroke-width="3" stroke-linejoin="round"/>`;
  vs.forEach((v, i) => {
    g += `<circle class="dot" cx="${X(i)}" cy="${Y(v)}" r="${v ? 4.5 : 3}" fill="#080B14" stroke="${v ? '#FFB52E' : '#2A3550'}" stroke-width="2"><title>${v} in ${ks[i]}</title></circle>`;
    if (i % 2 === (vs.length - 1) % 2) g += `<text x="${X(i)}" y="${H - 8}" fill="#94A3B8" font-size="11" text-anchor="middle" font-family="JetBrains Mono">${M[+ks[i].slice(5) - 1]}</text>`;
  });
  svg.innerHTML = g;
}

/* ============================================================ THREE.JS NEURAL CORE */
function neural() {
  if (reduce) return;
  const canvas = $('#gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(55, 1, 0.1, 100); cam.position.z = 9;
  const N = desktop ? 1800 : 900;
  const sphere = new Float32Array(N * 3), galaxy = new Float32Array(N * 3), pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  const cA = new THREE.Color('#FF9D00'), cB = new THREE.Color('#8B5CF6'), cC = new THREE.Color('#38BDF8'), tmp = new THREE.Color();
  for (let i = 0; i < N; i++) {
    // fibonacci sphere with jitter = "neural core"
    const y = 1 - (i / (N - 1)) * 2, rr = Math.sqrt(1 - y * y), th = i * 2.399963;
    const R = 3.2 + (Math.random() - .5) * .35;
    sphere.set([Math.cos(th) * rr * R, y * R, Math.sin(th) * rr * R], i * 3);
    // spiral galaxy = "embedding space"
    const arm = i % 3, d = Math.pow(Math.random(), .6) * 7, a = d * .9 + arm * 2.094 + (Math.random() - .5) * .5;
    galaxy.set([Math.cos(a) * d, (Math.random() - .5) * .6 * (1 - d / 8), Math.sin(a) * d], i * 3);
    const t = (y + 1) / 2;
    tmp.copy(t < .5 ? cC : cB).lerp(t < .5 ? cB : cA, t < .5 ? t * 2 : (t - .5) * 2);
    col.set([tmp.r, tmp.g, tmp.b], i * 3);
  }
  pos.set(sphere);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const sprite = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: .09, map: sprite, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .9 }));
  // synapses: connect each node to nearest neighbours on the sphere
  const L = [], lc = [];
  for (let i = 0; i < N; i += 3) for (let j = i + 1; j < Math.min(N, i + 40); j++) {
    const dx = sphere[i * 3] - sphere[j * 3], dy = sphere[i * 3 + 1] - sphere[j * 3 + 1], dz = sphere[i * 3 + 2] - sphere[j * 3 + 2];
    if (dx * dx + dy * dy + dz * dz < .28) { L.push(i, j); lc.push(...col.slice(i * 3, i * 3 + 3), ...col.slice(j * 3, j * 3 + 3)); }
  }
  const lgeo = new THREE.BufferGeometry();
  const lpos = new Float32Array(L.length * 3);
  lgeo.setAttribute('position', new THREE.BufferAttribute(lpos, 3));
  lgeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(lc), 3));
  const lines = new THREE.LineSegments(lgeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false }));
  const group = new THREE.Group(); group.add(pts, lines); scene.add(group);

  const resize = () => { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    group.position.x = desktop ? 3.2 : 0; group.position.y = desktop ? 0 : 1.5; };
  resize(); addEventListener('resize', resize);
  const mouse = { x: 0, y: 0 };
  addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; });
  const state = { morph: 0, spread: 1 };
  if (window.gsap) {
    gsap.to(state, { morph: 1, ease: 'none', scrollTrigger: { trigger: '#glance', start: 'top bottom', end: '#telemetry top', scrub: 1.2 } });
    gsap.to(group.position, { x: 0, ease: 'none', scrollTrigger: { trigger: '#glance', start: 'top bottom', end: 'top top', scrub: 1 } });
  }
  const clock = new THREE.Clock();
  (function tick() {
    const t = clock.getElapsedTime(), m = state.morph, k = m * m * (3 - 2 * m);
    for (let i = 0; i < N * 3; i++) pos[i] = sphere[i] * (1 - k) + galaxy[i] * k;
    // gentle breathing
    const br = 1 + Math.sin(t * 1.3) * .015;
    group.scale.setScalar(br);
    geo.attributes.position.needsUpdate = true;
    for (let s = 0; s < L.length; s++) { const v = L[s]; lpos[s * 3] = pos[v * 3]; lpos[s * 3 + 1] = pos[v * 3 + 1]; lpos[s * 3 + 2] = pos[v * 3 + 2]; }
    lgeo.attributes.position.needsUpdate = true;
    lines.material.opacity = .22 * (1 - k);
    group.rotation.y = t * .08 + mouse.x * .5;
    group.rotation.x = .35 * k + mouse.y * .3;
    renderer.render(scene, cam);
    requestAnimationFrame(tick);
  })();
}

/* ============================================================ GSAP MOTION */
function motion() {
  const g = window.gsap;
  if (!g || reduce) { $('#typed').textContent = P.role; $('#loader')?.remove(); return; }
  g.registerPlugin(ScrollTrigger);

  // split hero name into letters
  document.querySelectorAll('[data-split]').forEach(n => { n.innerHTML = [...n.textContent].map(c => `<span class="ch">${c}</span>`).join(''); });

  // boot loader → hero intro
  const tl = g.timeline();
  tl.to('.loader-bar span', { width: '100%', duration: 1.1, ease: 'power2.inOut' })
    .to('#loader', { yPercent: -100, duration: .9, ease: 'expo.inOut' }, '+=.1')
    .set('#loader', { display: 'none' })
    .from('.name .ch', { yPercent: 120, rotateX: -80, opacity: 0, stagger: .045, duration: 1, ease: 'expo.out' }, '-=.4')
    .from('.hero .kicker', { x: -30, opacity: 0, duration: .6 }, '<')
    .add(type, '-=.3')
    .from(['#intro', '#edu', '#focus span', '.ctas .btn'], { y: 24, opacity: 0, stagger: .07, duration: .7, ease: 'power3.out' }, '<')
    .from('.photo-frame', { scale: .7, rotateY: -35, opacity: 0, duration: 1.3, ease: 'expo.out' }, '<-.6')
    .from('.ring', { scale: .4, opacity: 0, stagger: .12, duration: 1.2, ease: 'expo.out' }, '<')
    .from('.status', { y: 20, opacity: 0, duration: .6 }, '-=.6')
    .add(() => ScrollTrigger.refresh());

  function type() {
    const target = $('#typed'), txt = P.role, o = { n: 0 };
    return g.to(o, { n: txt.length, duration: txt.length * .045, ease: 'none', onUpdate: () => target.textContent = txt.slice(0, Math.round(o.n)), onComplete: () => ScrollTrigger.refresh() });
  }

  // scroll progress + nav hide on scroll down
  g.to('.progress span', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });
  let last = 0;
  ScrollTrigger.create({ onUpdate: s => { const y = s.scroll(); g.to('.nav', { yPercent: y > last && y > 200 ? -100 : 0, duration: .35, overwrite: true }); last = y; } });

  // section headers: number slides, title reveals
  document.querySelectorAll('.sec-head').forEach(h => {
    g.timeline({ scrollTrigger: { trigger: h, start: 'top 85%' } })
      .from(h.querySelector('.num'), { xPercent: -60, opacity: 0, duration: .9, ease: 'expo.out' })
      .from(h.querySelectorAll('h2,p'), { y: 30, opacity: 0, stagger: .08, duration: .7, ease: 'power3.out' }, '<.1')
      .from(h.querySelector('.sec-jp'), { opacity: 0, letterSpacing: '1em', duration: 1 }, '<');
  });

  // generic reveals
  ScrollTrigger.batch('.reveal', { start: 'top 88%', onEnter: b => g.from(b, { y: 50, opacity: 0, rotateX: 8, stagger: .08, duration: .9, ease: 'power3.out', overwrite: true }) });
  // chips cascade inside each panel
  g.utils.toArray('.panel, .stage, .road').forEach(p => g.from(p.querySelectorAll('.chip'), { scale: .6, opacity: 0, stagger: .035, duration: .45, ease: 'back.out(2)', scrollTrigger: { trigger: p, start: 'top 85%' } }));

  // ARGUS: title, pipeline, bars, counters
  g.from('.argus-title', { backgroundPosition: '200% 0', letterSpacing: '.4em', opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.argus-title', start: 'top 85%' } });
  g.from('.node', { y: 40, opacity: 0, scale: .85, stagger: .12, duration: .7, ease: 'back.out(1.6)', scrollTrigger: { trigger: '#pipeline', start: 'top 85%' } });
  g.utils.toArray('.track i').forEach(b => g.from(b, { scaleX: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: b, start: 'top 92%' } }));
  g.utils.toArray('.count').forEach(c => {
    const to = +c.dataset.to, suf = c.dataset.suffix || '', o = { v: 0 };
    g.to(o, { v: to, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: c, start: 'top 90%' }, onUpdate: () => c.textContent = Math.round(o.v) + suf });
  });
  g.from('.argus-art', { clipPath: 'inset(0 100% 0 0)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: '.argus-art', start: 'top 80%' } });
  g.to('.argus-art', { backgroundPosition: '50% 80%', ease: 'none', scrollTrigger: { trigger: '#argus', scrub: true } });

  // telemetry: heatmap wave + line draw
  g.from('#heat i', { scale: 0, opacity: 0, duration: .4, ease: 'back.out(3)', stagger: { each: .0025, from: 'start' }, scrollTrigger: { trigger: '#heat', start: 'top 85%' } });
  const line = $('#lineChart .line'); if (line) { const len = line.getTotalLength(); g.fromTo(line, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 2, ease: 'power2.inOut', scrollTrigger: { trigger: '#lineChart', start: 'top 85%' } }); }
  g.from('#lineChart .dot', { scale: 0, transformOrigin: 'center', stagger: .06, duration: .4, scrollTrigger: { trigger: '#lineChart', start: 'top 80%' } });
  g.from('#lineChart .area', { opacity: 0, duration: 1.5, delay: .8, scrollTrigger: { trigger: '#lineChart', start: 'top 85%' } });

  // parallax art
  g.utils.toArray('.hero-art,.lab-art,.roadmap .sec-bg').forEach(a => g.to(a, { backgroundPosition: '50% 100%', ease: 'none', scrollTrigger: { trigger: a.closest('section'), scrub: true } }));
  g.from('.big', { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '#contact', start: 'top bottom' } });
  g.from('#links a', { y: 30, opacity: 0, stagger: .08, duration: .7, scrollTrigger: { trigger: '#links', start: 'top bottom' } });

  // layout shifts after webfonts/images load: recompute trigger positions
  const refresh = () => ScrollTrigger.refresh();
  document.fonts?.ready.then(refresh);
  addEventListener('load', refresh);
  document.querySelectorAll('img').forEach(i => i.complete || i.addEventListener('load', refresh, { once: true }));
  let rt, lastH = 0;
  new ResizeObserver(() => { const h = document.body.scrollHeight; if (Math.abs(h - lastH) < 2) return; lastH = h; clearTimeout(rt); rt = setTimeout(refresh, 150); }).observe(document.querySelector('main'));
}

/* ============================================================ MICRO-INTERACTIONS */
function interactions() {
  if (reduce || !matchMedia('(hover: hover)').matches) return;
  const glow = $('.cursor-glow');
  addEventListener('pointermove', e => { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; });
  // 3D tilt
  document.querySelectorAll('.tilt').forEach(c => {
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateZ(0)`; });
    c.addEventListener('pointerleave', () => c.style.transform = '');
  });
  // magnetic buttons
  document.querySelectorAll('.magnetic').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; });
    b.addEventListener('pointerleave', () => b.style.transform = '');
  });
}

render();
neural();
motion();
interactions();
