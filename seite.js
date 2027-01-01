'use strict';
/* The fold opens the lighter, the films play while you see them, your name goes on. Nothing is sent or stored. */
{
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');
  const play = (v, on) => { if (on && !calm) { v.muted = true; const p = v.play(); if (p) p.catch(() => {}); } else v.pause(); };

  // iPhone Duo: drag it, tap it or use the slider
  const fold = $('#duo'), stage = $('#stage'), dial = $('#angle'), deg = $('#deg'), burn = $('.base video', fold);
  let p = 0, lit = false, glide = 0, touched = false;
  const set = (n) => {
    p = Math.min(1, Math.max(0, n));
    fold.style.setProperty('--p', p.toFixed(4));
    fold.style.setProperty('--mid', Math.sin(p * Math.PI).toFixed(4));
    dial.value = Math.round(p * 180); deg.textContent = dial.value + '°';
    dial.setAttribute('aria-valuetext', dial.value + ' degrees, ' + (p > 0.86 ? 'burning' : p > 0.05 ? 'opening' : 'shut'));
    const on = p > 0.86;
    if (on !== lit) { lit = on; fold.style.setProperty('--fire', on ? 1 : 0); play(burn, on); }
  };
  const to = (goal, ms = 900) => {
    cancelAnimationFrame(glide);
    if (calm) return set(goal);
    const from = p, start = performance.now();
    const step = (t) => { const k = Math.min(1, (t - start) / ms), e = k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2; set(from + (goal - from) * e); if (k < 1) glide = requestAnimationFrame(step); };
    glide = requestAnimationFrame(step);
  };
  dial.addEventListener('input', () => { touched = true; cancelAnimationFrame(glide); set(dial.value / 180); });
  let grab = null;
  stage.addEventListener('pointerdown', (e) => { touched = true; cancelAnimationFrame(glide); grab = { x: e.clientX, p, far: 0, v: 0, last: e.clientX }; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', (e) => { if (!grab) return; const d = grab.x - e.clientX; grab.v = grab.last - e.clientX; grab.last = e.clientX; grab.far = Math.max(grab.far, Math.abs(d)); if (grab.far > 5) set(grab.p + d / (stage.clientWidth * 0.62)); });
  const drop = (e) => { if (!grab) return; const g = grab; grab = null; if (e.type === 'pointerup' && g.far <= 5) return to(p > 0.5 ? 0 : 1); to(Math.abs(g.v) > 3 ? (g.v > 0 ? 1 : 0) : Math.round(p), 420); };
  stage.addEventListener('pointerup', drop); stage.addEventListener('pointercancel', drop);
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); setTimeout(() => { if (!touched) to(1, 1700); }, 350); } }, { threshold: 0.75 }).observe(stage);
  set(0);

  // Films run only while they are on screen
  const cards = $('#cards'), figs = $$('figure', cards), dots = $$('.dots i');
  const seen = new IntersectionObserver((es) => es.forEach((e) => play(e.target, e.isIntersecting && (e.target !== burn || lit))), { threshold: 0.2 });
  $$('video.film').filter((v) => !cards.contains(v)).forEach((v) => seen.observe(v));
  let at = -1, near = false;
  const pick = () => {
    const mid = cards.scrollLeft + cards.clientWidth / 2;
    let best = 0, gap = 1e9;
    figs.forEach((f, i) => { const d = Math.abs(f.offsetLeft - cards.offsetLeft + f.offsetWidth / 2 - mid); if (d < gap) { gap = d; best = i; } });
    if (best !== at) { at = best; figs.forEach((f, i) => f.classList.toggle('now', i === at)); dots.forEach((d, i) => d.classList.toggle('now', i === at)); run(); }
  };
  const run = () => figs.forEach((f, i) => play($('video', f), near && i === at));
  let tick = false;
  cards.addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; pick(); }); } }, { passive: true });
  const bring = (i) => { const f = figs[Math.max(0, Math.min(figs.length - 1, i))]; cards.scrollTo({ left: f.offsetLeft - cards.offsetLeft - (cards.clientWidth - f.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); };
  figs.forEach((f, i) => f.addEventListener('click', () => bring(i)));
  cards.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); bring(at + d); } });
  new IntersectionObserver(([e]) => { near = e.isIntersecting; run(); }, { threshold: 0.25 }).observe(cards);
  pick();

  // Embers over the crowd
  const cv = $('.embers'), g = cv.getContext('2d');
  if (!calm && g) {
    let w, h, bits = [], on = false, id = 0;
    const size = () => { const d = Math.min(2, devicePixelRatio); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); };
    const born = (b = {}) => Object.assign(b, { x: Math.random() * w, y: h * (0.55 + Math.random() * 0.5), r: 0.6 + Math.random() * 1.7, v: 0.25 + Math.random() * 0.8, s: Math.random() * 7, a: 0 });
    const go = (t) => {
      g.clearRect(0, 0, w, h);
      bits.forEach((b) => { b.y -= b.v; b.x += Math.sin(t / 900 + b.s) * 0.35; b.a = Math.min(1, b.a + 0.01); if (b.y < h * 0.05) born(b); g.globalAlpha = b.a * Math.min(1, b.y / (h * 0.5)) * (0.55 + 0.45 * Math.sin(t / 160 + b.s)); g.fillStyle = '#ff8a3c'; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); });
      if (on) id = requestAnimationFrame(go);
    };
    size(); bits = Array.from({ length: 34 }, () => born());
    addEventListener('resize', size);
    new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(id); if (on) id = requestAnimationFrame(go); }).observe(cv);
  }

  // Headlines and tiles come in softly
  if (!calm) { const up = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); up.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('main h2, .tile').forEach((x) => { x.classList.add('rise'); up.observe(x); }); }

  // Your name on it
  const own = $('#own'), input = $('#name'), text = $('#engraved'), art = $('.lighter', own), send = $('#send');
  const code = { steel: 'g=stahl', rainbow: 'g=titan', chrome: 'g=chrom', 'green-case': 'c=0f6b52&s=p', 'lacquer-case': 'g=lack' };
  const fit = () => {
    const w = art.clientWidth, most = w * 0.115;
    text.style.fontSize = most + 'px';
    const wide = text.scrollWidth;
    if (wide > w * 0.40) text.style.fontSize = (most * w * 0.40 / wide) + 'px';
  };
  const show = () => {
    const name = input.value.trim(), look = own.dataset.look, b = $(`.looks [data-look="${look}"]`);
    text.textContent = name;
    send.href = 'l/#v=1&a=klassik&' + code[look] + (b.dataset.flame === 'natur' ? '' : '&f=' + b.dataset.flame) + (name ? '&t=' + encodeURIComponent(name) : '');
    fit();
  };
  input.addEventListener('input', show);
  $$('.looks button').forEach((b) => b.addEventListener('click', () => {
    own.dataset.look = b.dataset.look;
    $$('.looks button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    $$('.look', own).forEach((l) => l.classList.toggle('now', l.dataset.look === b.dataset.look));
    show();
  }));
  new ResizeObserver(fit).observe(art);
  show();

  // Worlds: they change on their own until someone picks one
  const views = $$('.views img'), places = $$('.places button'), worlds = $('#worlds');
  let room = 0, timer = 0, picked = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = (n) => {
    room = n;
    views.forEach((v, i) => v.classList.toggle('now', i === n));
    places.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
    const row = places[0].parentNode, b = places[n];
    row.scrollTo({ left: b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
  };
  places.forEach((b, i) => b.addEventListener('click', () => { picked = true; clearInterval(timer); go(i); }));
  new IntersectionObserver(([e]) => {
    clearInterval(timer);
    if (e.isIntersecting && !picked) timer = setInterval(() => go((room + 1) % views.length), 3200);
  }, { threshold: 0.4 }).observe(worlds);
}
