'use strict';
/* Scroll opens the lighter, the name goes on it, the world behind it changes. Nothing is sent or stored. */
{
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];

  // Flip, flick, fire
  const flip = $('#flip'), frames = $$('.frame', flip), steps = $$('li', flip);
  const layers = { sparks: $('.sparks', flip), lit: $('.glow', flip), flame: $('.flame', flip) };
  let last = '';
  const draw = () => {
    const box = flip.getBoundingClientRect(), way = box.height - innerHeight;
    const p = Math.min(1, Math.max(0, -box.top / way));
    const lid = Math.min(frames.length - 1, Math.floor(Math.max(0, p - 0.05) / 0.36 * frames.length));
    const spark = p > 0.52 && p < 0.60, burns = p >= 0.60, step = p < 0.43 ? 0 : burns ? 2 : 1;
    flip.style.setProperty('--warm', Math.min(1, Math.max(0, (p - 0.58) / 0.08)).toFixed(2));
    const now = [lid, spark, burns, step].join();
    if (now === last) return;
    last = now;
    frames.forEach((f, i) => f.classList.toggle('now', i === lid && !burns));
    layers.sparks.classList.toggle('now', spark);
    layers.lit.classList.toggle('now', burns);
    layers.flame.classList.toggle('now', burns);
    steps.forEach((s, i) => s.classList.toggle('on', i === step));
    flip.classList.toggle('hot', burns);
  };
  let waiting = false;
  const soon = () => { if (!waiting) { waiting = true; requestAnimationFrame(() => { waiting = false; draw(); }); } };
  addEventListener('scroll', soon, { passive: true });
  addEventListener('resize', soon);
  draw();

  // Your name on it
  const own = $('#own'), input = $('#name'), text = $('#engraved'), stage = $('.lighter', own), send = $('#send');
  const code = { steel: 'g=stahl', rainbow: 'g=titan', chrome: 'g=chrom', 'green-case': 'c=0f6b52&s=p', 'lacquer-case': 'g=lack' };
  const fit = () => {
    const w = stage.clientWidth, most = w * 0.115;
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
  new ResizeObserver(fit).observe(stage);
  show();

  // Worlds: they change on their own until someone picks one
  const views = $$('.views img'), places = $$('.places button'), worlds = $('#worlds');
  let at = 0, timer = 0, picked = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = (n) => {
    at = n;
    views.forEach((v, i) => v.classList.toggle('now', i === n));
    places.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
    const row = places[0].parentNode, b = places[n];
    row.scrollTo({ left: b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
  };
  places.forEach((b, i) => b.addEventListener('click', () => { picked = true; clearInterval(timer); go(i); }));
  new IntersectionObserver(([e]) => {
    clearInterval(timer);
    if (e.isIntersecting && !picked) timer = setInterval(() => go((at + 1) % views.length), 3200);
  }, { threshold: 0.4 }).observe(worlds);
}
