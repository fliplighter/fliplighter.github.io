'use strict';
(() => {
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = $('lighter'), lidButton = $('lid'), body = document.body;
  let move = 0, timer = 0, open = false, set = () => {};

  function lid(to, quick) {
    open = to;
    cancelAnimationFrame(move);
    clearTimeout(timer);
    body.classList.remove('burning');
    lidButton.textContent = to ? 'Close the lid' : 'Open the lid';
    const light = () => { if (to) timer = setTimeout(() => body.classList.add('burning'), quick || calm.matches ? 0 : 160); };
    if (quick || calm.matches) { set(to ? 1 : 0); light(); return; }
    const begin = performance.now(), long = to ? 420 : 260;
    const step = (now) => {
      const t = Math.min(1, Math.max(0, (now - begin) / long));
      // opens with a small bounce at the stop, falls shut without one
      const e = to ? 1 + 1.9 * (t - 1) ** 3 + .9 * (t - 1) ** 2 : 1 - t * t;
      set(e);
      if (t < 1) move = requestAnimationFrame(step); else light();
    };
    move = requestAnimationFrame(step);
  }

  function show() {
    // The browser hands over everything behind the #. It never goes to a server.
    const code = location.hash.replace(/^#/, ''), r = code ? Recipe.parse(code) : null;
    body.dataset.state = r ? 'gift' : code ? 'broken' : 'empty';
    const d = Draw.into(stage, r || Recipe.parse('v=1&a=klassik&g=stahl'), '../bilder/');
    set = d.set;
    body.style.setProperty('--glow', d.glow);
    if (!r) {
      $('title').textContent = code ? 'This link doesn’t work' : 'No lighter in this link';
      $('lead').textContent = code ? 'It may be damaged or made with a newer version of the app. Ask for a new one.' : 'A shared link carries the whole lighter behind the # sign. That part is missing here, so ask for the link again.';
      $('engraved').hidden = true;
      open = false;
      cancelAnimationFrame(move);
      clearTimeout(timer);
      body.classList.remove('burning');
      return;
    }
    const special = { geist: 'You earn it by playing', meteor: 'You earn it by playing' }[r.preset];
    $('title').textContent = r.preset ? 'Someone got you a lighter' : 'Someone made you a lighter';
    $('lead').textContent = special
      ? `${d.look.name} is one of the special lighters. ${special}. Once it’s yours, open this link again to keep this one.`
      : 'Open it in Flip Lighter to light it yourself. If you like it, keep it.';
    $('type').textContent = Recipe.TYPES[r.type];
    $('finish').textContent = d.look.name;
    $('swatch').hidden = Boolean(r.preset);
    if (!r.preset) $('swatch').style.backgroundColor = '#' + Recipe.hex(r.color);
    $('flame').textContent = Recipe.flameName(r) || (r.type === 'sturm' && !r.preset ? 'Jet blue' : 'As it comes');
    $('engraved').hidden = !r.text;
    $('name').textContent = r.text;
    $('symbolrow').hidden = !r.symbol;
    $('symbol').textContent = r.symbol || '';
    $('open').href = 'fliplighter://open#' + Recipe.write(r);
    stage.setAttribute('aria-label', `${Recipe.TYPES[r.type]} lighter, ${d.look.name}${r.text ? ', engraved ' + r.text : ''}${r.symbol ? ', with a ' + r.symbol : ''}`);
    set(0);
    open = false;
    clearTimeout(timer);
    if (calm.matches) lid(true, true); else timer = setTimeout(() => lid(true), 500);
  }

  lidButton.addEventListener('click', () => lid(!open));
  addEventListener('hashchange', show);
  show();
})();
