'use strict';
/* Draws a lighter as SVG, in the measurements of the 3D model in the app.
   0/0 is the middle of the seam between lid and case. Text only ever goes in as text. */
const Draw = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (name, attrs = {}, ...kids) => {
    const e = document.createElementNS(NS, name);
    for (const k in attrs) if (attrs[k] !== undefined) e.setAttribute(k, attrs[k]);
    e.append(...kids.filter(Boolean));
    return e;
  };
  const g = (attrs, ...kids) => el('g', attrs, ...kids);
  const path = (d, attrs) => el('path', { d, ...attrs });
  const rect = (x, y, width, height, attrs) => el('rect', { x, y, width, height, ...attrs });
  const stops = (list) => list.map(([offset, c, o]) => el('stop', { offset, 'stop-color': c, 'stop-opacity': o }));
  const across = (id, list, attrs = {}) => el('linearGradient', { id, ...attrs }, ...stops(list));

  const FONTS = {
    s: ["'Snell Roundhand','SnellRoundhand-Bold','Apple Chancery','Segoe Script',cursive", 700],
    b: ["'Futura-CondensedExtraBold','Futura','Arial Narrow','Roboto Condensed',sans-serif", 800],
    e: ["'Didot','Bodoni 72','Bodoni MT','Playfair Display',serif", 700],
    c: ["'Copperplate','Copperplate Gothic Bold',serif", 700],
    m: ["'Marker Felt','Comic Sans MS',cursive", 700],
    t: ["'American Typewriter','Rockwell','Courier New',monospace", 700],
  };

  const S = {
    heart: 'M50 90C22 70 6 54 6 36C6 8 40 4 50 28C60 4 94 8 94 36C94 54 78 70 50 90Z',
    star: 'M' + Array.from({ length: 10 }, (_, i) => { const w = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 20 : 48; return (50 + r * Math.cos(w)).toFixed(2) + ' ' + (53 + r * Math.sin(w)).toFixed(2); }).join('L') + 'Z',
    bolt: 'M60 2L18 56L46 56L36 98L82 38L53 38Z',
    flame: 'M54 2C56 26 84 36 84 62C84 84 69 98 50 98C31 98 16 84 16 62C16 49 24 42 30 32C31 40 34 45 39 46C48 34 42 18 54 2ZM51 52C54 60 65 64 65 74C65 84 58 90 50 90C42 90 35 84 35 74C35 65 47 62 51 52Z',
    moon: 'M64 6A46.2 46.2 0 1 0 82.2 83.1C48 78 38 32 64 6Z',
    crown: 'M10 78L4 26L30 48L50 12L70 48L96 26L90 78ZM13 83H87Q90 83 90 86V91Q90 94 87 94H13Q10 94 10 91V86Q10 83 13 83Z',
    spade: 'M50 4C40 24 8 38 8 60C8 84 38 86 46 68Q46 88 32 96L68 96Q54 88 54 68C62 86 92 84 92 60C92 38 60 24 50 4Z',
    skull: 'M50 3C76 3 91 22 91 46C91 60 84 70 74 74L72 90Q71 97 64 97L36 97Q29 97 28 90L26 74C16 70 9 60 9 46C9 22 24 3 50 3ZM20.5 48a11.5 11.5 0 1 0 23 0a11.5 11.5 0 1 0 -23 0ZM56.5 48a11.5 11.5 0 1 0 23 0a11.5 11.5 0 1 0 -23 0ZM50 58L43 71L57 71ZM38.3 82h3.4v15h-3.4ZM48.3 82h3.4v15h-3.4ZM58.3 82h3.4v15h-3.4Z',
  };
  /* The symbol in a field of 100 by 100, filled with the current color */
  function symbol(name, ink) {
    if (S[name]) return path(S[name], { fill: ink, 'fill-rule': 'evenodd' });
    const line = { fill: 'none', stroke: ink, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    if (name === 'infinity') return path('M50 50C34 22 9 24 9 50C9 76 34 78 50 50C66 22 91 24 91 50C91 76 66 78 50 50Z', { ...line, 'stroke-width': 12 });
    if (name === 'anchor') return path('M40 15a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M50 26V92M30 40H70M10 60C13 82 30 93 50 93C70 93 87 82 90 60M6 72L10 58L23 66M94 72L90 58L77 66', { ...line, 'stroke-width': 9 });
    if (name === 'note') return g({ fill: ink }, el('ellipse', { rx: 17, ry: 12, transform: 'translate(27 82) rotate(-20)' }), el('ellipse', { rx: 17, ry: 12, transform: 'translate(73 72) rotate(-20)' }), path('M36 14L90 3V72H82V27L44 35V80H36Z'));
    if (name === 'clover') return g({ fill: ink }, ...[45, 135, 225, 315].map((w) => path('M0 0C-34 -20 -22 -52 0 -34C22 -52 34 -20 0 0Z', { transform: `translate(50 44) rotate(${w}) translate(0 -2.5)` })), path('M48 52Q52 82 66 98L74 94Q58 78 53 50Z'));
    return null;
  }

  /* Shapes and places per type */
  const KIND = {
    klassik: {
      hinge: -131, wick: [-31, -76], view: [-318, -300, 476, 560], size: 1, middle: .53,
      body: 'M-127 0H127V205Q127 212 122 217L108 231Q103 236 96 236H-96Q-103 236 -108 231L-122 217Q-127 212 -127 205Z',
      lid: 'M-127 0V-101Q-127 -108 -122 -113L-108 -127Q-103 -132 -96 -132H96Q103 -132 108 -127L122 -113Q127 -108 127 -101V0Z',
      open: 'M-127 -1H127V13H-127Z', field: [-127, 0, 254, 236], cap: [-127, -132, 254, 132],
    },
    sturm: {
      hinge: -131, wick: [-31, -62], view: [-318, -300, 476, 560], size: 1 / 1.38, middle: .44,
      body: 'M-127 0H127V196Q127 222 101 222H-101Q-127 222 -127 196Z',
      lid: 'M-127 0V-92Q-127 -114 -105 -113Q-84 -112 -66 -107L33 -78Q45 -74 45 -62V0Z',
      open: 'M-127 -1H45V11H-127Z', field: [-127, 0, 254, 222], cap: [-127, -114, 172, 114],
    },
    plastik: {
      hinge: -76, wick: [-24, -47], view: [-238, -270, 396, 530], size: .8, middle: .53,
      body: 'M-70 0H70V218Q70 236 52 236H-52Q-70 236 -70 218Z',
      lid: 'M-70 0V-58Q-70 -74 -54 -74H54Q70 -74 70 -58V0Z',
      open: 'M-70 -1H70V7H-70Z', field: [-70, 0, 140, 236], cap: [-70, -74, 140, 74],
    },
  };

  function defs(k, look, fire, url) {
    const base = '#' + Recipe.hex(look.base);
    const noise = (id, freq, octaves, matrix) => el('filter', { id, x: 0, y: 0, width: '100%', height: '100%', 'color-interpolation-filters': 'sRGB' },
      el('feTurbulence', { type: 'fractalNoise', baseFrequency: freq, numOctaves: octaves, seed: 4 }), el('feColorMatrix', { values: matrix }), el('feComposite', { in2: 'SourceGraphic', operator: 'in' }));
    const d = el('defs', {},
      el('clipPath', { id: 'cb' }, path(k.body)), el('clipPath', { id: 'cl' }, path(k.lid)),
      el('filter', { id: 'soft', x: '-60%', y: '-60%', width: '220%', height: '220%' }, el('feGaussianBlur', { stdDeviation: 3.2 })),
      el('filter', { id: 'core', x: '-60%', y: '-60%', width: '220%', height: '220%' }, el('feGaussianBlur', { stdDeviation: 5 })),
      el('filter', { id: 'softer', x: '-60%', y: '-60%', width: '220%', height: '220%' }, el('feGaussianBlur', { stdDeviation: 9 })),
      el('filter', { id: 'shade', x: '-60%', y: '-200%', width: '220%', height: '500%' }, el('feGaussianBlur', { stdDeviation: 12 })),
      // brushed lines, dark and light
      noise('lines', '0.006 0.85', 3, '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.6 0 0 0 -1.05'),
      noise('shine', '0.004 0.95', 2, '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 2.4 0 0 -1.1'),
      noise('chips', '0.018 0.022', 4, '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 14 0 -5.6'),
      noise('glitter', '0.32 0.32', 1, '0 0 0 0 1  0 0 0 0 .95  0 0 0 0 .85  9 0 9 0 -11.4'),
      noise('fog', '0.012 0.02', 4, '0 0 0 0 .86  0 0 0 0 .94  0 0 0 0 1  0 2.6 0 0 -1.05'),
      across('metal', [[0, '#000', .46], [.05, '#fff', .16], [.12, '#000', .1], [.3, '#fff', .3], [.44, '#fff', .04], [.72, '#000', .2], [.93, '#000', .34], [.97, '#fff', .14], [1, '#000', .5]]),
      across('mirror', [[0, '#000', .6], [.03, '#fff', .55], [.09, '#000', .26], [.17, '#fff', .75], [.31, '#fff', .5], [.34, '#000', .16], [.62, '#000', .06], [.7, '#000', .44], [.86, '#000', .12], [.93, '#fff', .5], [.97, '#000', .2], [1, '#000', .6]]),
      across('gloss', [[0, '#000', .42], [.05, '#fff', .16], [.1, '#fff', .05], [.17, '#fff', .42], [.21, '#fff', .34], [.23, '#fff', .04], [.8, '#000', .1], [.93, '#fff', .16], [1, '#000', .42]]),
      across('matte', [[0, '#000', .4], [.12, '#fff', .06], [.4, '#fff', .1], [.8, '#000', .12], [1, '#000', .42]]),
      across('plastic', [[0, '#000', .3], [.05, '#fff', .5], [.1, '#fff', .12], [.16, '#fff', .02], [.2, '#fff', .34], [.25, '#fff', .08], [.7, '#fff', .02], [.8, '#fff', .3], [.86, '#fff', .04], [.95, '#fff', .3], [1, '#000', .3]]),
      across('steel', [[0, '#5c5a5c'], [.08, '#d9d6d4'], [.2, '#8a8788'], [.45, '#c9c6c5'], [.7, '#777476'], [.92, '#bdbab9'], [1, '#4c4a4c']]),
      across('down', [[0, '#fff', .12], [.12, '#fff', 0], [.6, '#000', 0], [1, '#000', .45]], { x2: 0, y2: 1 }),
      across('tray', [[0, '#1c1a1b'], [.42, '#2b292a'], [.46, '#e6e2df'], [.62, '#a5a1a0'], [1, '#6a6768']], { x2: 0, y2: 1 }),
      across('titanium', [[0, '#f2b844'], [.16, '#e3609a'], [.32, '#8a4fe6'], [.5, '#3f8df0'], [.66, '#45c9c0'], [.8, '#f2b844'], [.92, '#e3609a'], [1, '#8a4fe6']], { gradientUnits: 'userSpaceOnUse', x1: 110, y1: -140, x2: -90, y2: 236 }),
      across('summer', [[0, '#ffb000'], [.12, '#ffb000'], [.85, base]], { gradientUnits: 'userSpaceOnUse', x1: 0, y1: -25, x2: 0, y2: 215 }),
      el('radialGradient', { id: 'lit', gradientUnits: 'userSpaceOnUse', cx: k.wick[0], cy: -60, r: 250 }, ...stops([[0, fire.glow, .62], [.45, fire.glow, .26], [1, fire.glow, 0]])),
      el('radialGradient', { id: 'halo' }, ...stops([[0, fire.glow, .62], [.35, fire.glow, .24], [1, fire.glow, 0]])),
      across('flameFill', [[0, fire.tip], [.6, fire.middle], [1, fire.outer]], { x2: 0, y2: 1 }),
      across('flameCore', [[0, fire.inner], [.45, fire.core], [.85, fire.core], [1, fire.inner]], { x2: 0, y2: 1 }));
    const photo = { rust: 'stoff-rost', green: 'stoff-gruen', leather: 'stoff-leder', meteor: 'stoff-meteor' }[look.pattern];
    if (photo) d.append(el('pattern', { id: 'photo', patternUnits: 'userSpaceOnUse', width: 290, height: 290, x: -145, y: -140 },
      el('image', { href: `${url}${photo}.jpg`, width: 290, height: 290, preserveAspectRatio: 'none' })));
    if (look.pattern === 'meteor') d.append(el('filter', { id: 'cracks', 'color-interpolation-filters': 'sRGB' },
      el('feColorMatrix', { values: '0 0 0 0 1  2.2 0 0 0 -1.15  1.6 0 0 0 -1.35  3.4 0 0 0 -1.15' })));
    return d;
  }

  /* The skin of the case or the lid */
  function skin(part, k, look, type, url) {
    const lid = part === 'lid', shape = lid ? k.lid : k.body, [x, y, w, h] = lid ? k.cap : k.field;
    const base = '#' + Recipe.hex(look.base), pat = look.pattern, clip = { 'clip-path': `url(#${lid ? 'cl' : 'cb'})` };
    const all = (attrs) => rect(x, y, w, h, attrs);
    const out = g(clip);
    const plastic = type === 'plastik';
    if (plastic) {
      const body = pat === 'summer' ? 'url(#summer)' : base;
      out.append(all({ fill: '#15110e', opacity: lid ? .1 : .55 }), all({ fill: body, opacity: lid ? .34 : .74 }));
      if (!lid) {
        out.append(rect(-62, 74, 124, 152, { rx: 8, fill: body, opacity: .8 }), rect(-62, 74, 124, 152, { rx: 8, fill: '#fff', opacity: .07 }));
        if (look.surface === 'g') out.append(rect(-62, 76, 124, 150, { filter: 'url(#glitter)' }));
        out.append(rect(-28, 14, 7, 200, { fill: '#fff', opacity: .13 }), rect(13, 14, 2, 212, { fill: '#fff', opacity: .16 }), rect(-62, 73, 124, 2, { fill: '#fff', opacity: .6 }), rect(-70, 0, 140, 13, { fill: body, opacity: .7 }));
      }
      out.append(all({ fill: 'url(#plastic)' }), all({ fill: 'url(#down)' }));
    } else if (pat === 'ghost') {
      out.append(all({ fill: base, opacity: .16 }), all({ filter: 'url(#fog)', opacity: .5 }), all({ fill: 'url(#gloss)', opacity: .5 }),
        path(shape, { fill: 'none', stroke: '#dcebf6', 'stroke-width': 16, opacity: .2 }), path(shape, { fill: 'none', stroke: '#eef7ff', 'stroke-width': 3, opacity: .75 }));
    } else {
      out.append(all({ fill: pat === 'titanium' ? 'url(#titanium)' : pat === 'meteor' ? '#191614' : base }));
      if (pat === 'rust') out.append(all({ fill: 'url(#metal)' }), g({ filter: 'url(#chipmask)' }, all({ fill: 'url(#photo)' })));
      if (pat === 'green' || pat === 'leather') out.append(all({ fill: 'url(#photo)' }));
      if (pat === 'meteor') out.append(all({ fill: 'url(#photo)', opacity: .2 }), g({ class: 'glow', filter: 'url(#cracks)' }, all({ fill: 'url(#photo)' })));
      if (pat === 'retro' && !lid) for (const [i, c] of ['#e49c34', '#cb5b23', '#653420'].entries()) {
        let d = '';
        for (let px = -130; px <= 130; px += 10) d += (d ? 'L' : 'M') + px + ' ' + (118 - 74 * Math.tanh((px + 8) / 62) - 27 + 27 * i).toFixed(1);
        out.append(path(d, { fill: 'none', stroke: c, 'stroke-width': 22 }));
      }
      if (look.surface === 'b') out.append(all({ filter: 'url(#lines)', opacity: .3 }), all({ filter: 'url(#shine)', opacity: .22 }));
      out.append(all({ fill: `url(#${{ b: 'metal', p: 'mirror', l: 'gloss', m: 'matte' }[look.surface]})` }), all({ fill: 'url(#down)' }));
      if (pat === 'dragon') out.append(el('image', { href: `${url}stoff-drache.jpg`, x: -127, y: -132, width: 254, height: 368, preserveAspectRatio: 'none', class: 'press' }));
      if (pat === 'butterfly') out.append(el('image', { href: `${url}stoff-falter.png`, x: -127, y: -132, width: 254, height: 368, preserveAspectRatio: 'none' }));
      if (pat === 'leather') out.append(g({}, el('rect', { x: x + 13, y: y + 13, width: w - 26, height: h - 26, rx: 16, fill: 'none', stroke: '#1b0d05', 'stroke-width': 5, opacity: .45 }),
        el('rect', { x: x + 13, y: y + 13, width: w - 26, height: h - 26, rx: 16, fill: 'none', stroke: '#c9a77a', 'stroke-width': 2.4, 'stroke-dasharray': '6 4' })));
      if (pat === 'neon') {
        const c = lid ? '#35e6ff' : '#ff3fb0', tube = (attrs) => rect(x + 14, y + 14, w - 28, h - 28, { rx: 14, fill: 'none', stroke: c, ...attrs });
        out.append(tube({ 'stroke-width': 12, filter: 'url(#softer)', opacity: .8 }), tube({ 'stroke-width': 5 }), tube({ 'stroke-width': 1.8, stroke: '#fff' }));
      }
      // a lighter of your own: a pressed frame, on gloss and matte with a golden line
      if (look.framed) {
        const jet = type === 'sturm', sx = jet ? 36 : 13, low = jet && !lid ? 50 : 13;
        const frame = (i, attrs) => rect(x + sx + i, y + 13 + i, w - 2 * (sx + i), h - 13 - low - 2 * i, { rx: 22 - i * .8, fill: 'none', ...attrs });
        if (!(jet && lid)) out.append(frame(0, { stroke: '#000', 'stroke-width': 5, opacity: .5 }), frame(3.4, { stroke: '#fff', 'stroke-width': 1.5, opacity: .42 }), frame(-3, { stroke: '#fff', 'stroke-width': 1.2, opacity: .26 }),
          frame(8.5, { stroke: look.inlaid ? '#f3c766' : '#000', 'stroke-width': look.inlaid ? 1.7 : 1.3, opacity: look.inlaid ? .9 : .5 }));
      }
      if (type === 'klassik' && !look.framed && !['dragon', 'butterfly', 'leather', 'neon'].includes(pat)) {
        const from = lid ? -84 : -88, to = lid ? 78 : 88, y0 = lid ? -112 : 193, y1 = lid ? -30 : 220;
        let dark = '', light = '';
        for (let px = from; px <= to; px += 9) { dark += `M${px} ${y0}V${y1}`; light += `M${px + 3.4} ${y0}V${y1}`; }
        out.append(path(dark, { stroke: '#000', 'stroke-width': 3, opacity: .5 }), path(light, { stroke: '#fff', 'stroke-width': 1.6, opacity: .3 }));
      }
      if (type === 'sturm' && !lid) {
        for (const sx of [-1, 1]) {
          out.append(rect(sx < 0 ? -127 : 99, 0, 28, 222, { fill: '#000', opacity: .18 }));
          let dark = '', light = '';
          for (let py = 34; py < 178; py += 11) { dark += `M${sx * 127} ${py}H${sx * 101}`; light += `M${sx * 127} ${py + 5}H${sx * 101}`; }
          out.append(path(dark, { stroke: '#000', 'stroke-width': 4, opacity: .55 }), path(light, { stroke: '#fff', 'stroke-width': 3, opacity: .42 }));
        }
      }
    }
    // flame light, thin bright rim
    out.append(all({ fill: 'url(#lit)', class: 'lit' }), path(shape, { fill: 'none', stroke: '#fff', 'stroke-width': 1.6, opacity: .3 }));
    return out;
  }

  const wheel = (x, y, r) => g({ transform: `translate(${x} ${y})` },
    el('circle', { r, fill: 'url(#steel)' }), el('circle', { r: r - 1.5, fill: 'none', stroke: '#2a2829', 'stroke-width': 4, 'stroke-dasharray': '1.6 1.8' }),
    el('circle', { r: r - 6, fill: '#8f8b8a' }), el('circle', { r: r - 6, fill: 'url(#metal)' }));

  /* Everything that sits under the lid */
  function works(type) {
    if (type === 'klassik') {
      const slots = [-68, -50, -32, -14, 4].map((x) => rect(x - 3.5, -48, 7, 32, { rx: 3.5, fill: '#17110d' }));
      return g({}, rect(-3, 0, 6, 1, { opacity: 0 }), rect(-34, -78, 7, 30, { fill: '#241a14' }), rect(-83, -62, 105, 52, { rx: 4, fill: 'url(#steel)' }), rect(-83, -62, 105, 5, { rx: 2, fill: '#efe9e4', opacity: .75 }), ...slots,
        rect(-34, -46, 5, 26, { rx: 2, fill: '#c7a06a' }), rect(-83, -62, 105, 52, { rx: 4, fill: 'url(#lit)', class: 'lit' }),
        wheel(66, -46, 27), path('M44 -10L56 -44Q66 -58 76 -44L88 -10Z', { fill: 'url(#steel)' }), el('circle', { cx: 66, cy: -44, r: 5.5, fill: '#9c7136' }), path('M62.5 -42L69.5 -46', { stroke: '#2b1c0c', 'stroke-width': 1.6 }),
        rect(-124, -13, 248, 15, { rx: 2, fill: 'url(#tray)' }));
    }
    if (type === 'sturm') {
      return g({}, ...[-55, -31, -7].map((x) => g({}, rect(x - 6, -58, 12, 44, { rx: 2, fill: 'url(#steel)' }), rect(x - 6, -30, 12, 4, { fill: '#b98a3f' }), el('circle', { cx: x, cy: -46, r: 2, fill: '#17110d' }))),
        rect(-78, -16, 94, 17, { rx: 3, fill: 'url(#steel)' }), rect(72, -54, 48, 28, { rx: 6, fill: '#26262b' }), rect(76, -51, 40, 3, { rx: 1.5, fill: '#fff', opacity: .25 }),
        path('M60 2V-20Q60 -31 71 -31H116Q127 -31 127 -20V2Z', { fill: 'url(#steel)' }));
    }
    return g({}, rect(-27, -50, 6, 12, { fill: '#6d6a69' }), rect(-52, -44, 58, 45, { rx: 2, fill: 'url(#steel)' }), ...[[-36, -16], [-23, -27], [-10, -16]].map(([cx, cy]) => el('circle', { cx, cy, r: 4, fill: '#1d1715' })),
      wheel(38, -31, 19), path('M24 0L31 -30Q38 -40 45 -30L52 0Z', { fill: 'url(#steel)' }), el('circle', { cx: 38, cy: -30, r: 4, fill: '#9c7136' }));
  }

  function flame(type) {
    const tongue = (x, w, h, cls) => {
      const p = (s, t) => `M0 ${-h * t}C${w * .1 * s} ${-h * .78 * t} ${w * .5 * s} ${-h * .5 * t} ${w * .5 * s} ${-h * .24 * t}C${w * .5 * s} ${-h * .06 * t} ${w * .28 * s} 2 0 2C${-w * .28 * s} 2 ${-w * .5 * s} ${-h * .06 * t} ${-w * .5 * s} ${-h * .24 * t}C${-w * .5 * s} ${-h * .5 * t} ${-w * .1 * s} ${-h * .78 * t} 0 ${-h * t}Z`;
      return g({ transform: `translate(${x} 0)` }, g({ class: 'tongue ' + cls },
        path(p(1.12, 1.02), { fill: 'url(#flameFill)', filter: 'url(#soft)', opacity: .85 }), path(p(.94, .96), { fill: 'url(#flameFill)', filter: 'url(#soft)' }), path(p(.6, .72), { fill: 'url(#flameCore)', filter: 'url(#core)' })));
    };
    const [x, y] = KIND[type].wick;
    const parts = type === 'sturm' ? [tongue(-24, 17, 118, 'a'), tongue(24, 17, 118, 'c'), tongue(0, 19, 136, 'b')] : [tongue(0, type === 'plastik' ? 44 : 60, type === 'plastik' ? 138 : 168, 'a')];
    const f = g({ class: 'fire', transform: `translate(${x} ${y})` }, el('ellipse', { cx: 0, cy: -64, rx: 205, ry: 225, fill: 'url(#halo)' }), ...parts);
    if (type !== 'sturm') f.append(path('M-15 -14Q-12 4 0 4Q12 4 15 -14Q8 -3 0 -3Q-8 -3 -15 -14Z', { class: 'foot', filter: 'url(#soft)', opacity: .8 }));
    return f;
  }

  /* Name and symbol, laid out like in the app. Needs to be in the page already, because it measures the letters. */
  function engrave(holder, r, look, k) {
    const upright = r.type !== 'plastik' && !['drache', 'falter'].includes(r.preset), rows = r.text ? Recipe.lines(r.text) || [r.text] : [];
    if (!rows.length && !r.symbol) return;
    const H = 232, script = r.font === 's', two = rows.length > 1;
    const pic = !r.symbol ? 0 : rows.length ? 62 : 112, gap = 13;
    const center = H * (upright && r.symbol ? (rows.length ? .455 : .5) : .53), mid = center + (r.symbol && rows.length ? (pic + gap) / 2 : 0);
    let size = (two ? 52 : 88) * (script ? 1 : .74) * (!r.symbol ? 1 : two ? .84 : .9);
    const [family, weight] = FONTS[r.font];
    const probe = rows.map((t) => { const e = el('text', { 'font-family': family, 'font-weight': weight, 'font-size': size, 'text-anchor': 'middle' }); e.textContent = t; holder.append(e); return e; });
    let wide = Math.max(1, ...probe.map((e) => Math.max(e.getComputedTextLength(), e.getBBox().width)));
    probe.forEach((e) => e.remove());
    const most = look.framed ? 172 : 208;
    if (wide > most) { size *= most / wide; wide = most; }
    const cap = size * .7, step = size * (script ? .92 : 1.12), high = rows.length ? (rows.length - 1) * step + cap : 0;
    const total = high + pic + (r.symbol && rows.length ? gap : 0);
    const layer = (ink, dx, dy, attrs) => {
      const e = g({ transform: `translate(${dx} ${dy})`, fill: ink, ...attrs });
      rows.forEach((t, i) => {
        const x = el('text', { x: 0, y: (mid + (i - (rows.length - 1) / 2) * step + cap * (script ? .42 : .5)).toFixed(2), 'font-family': family, 'font-weight': weight, 'font-size': size.toFixed(2), 'text-anchor': 'middle' });
        x.textContent = t;
        e.append(x);
      });
      if (r.symbol) {
        const top = rows.length ? mid - high / 2 - gap - pic : center - pic / 2;
        e.append(g({ transform: `translate(${-pic / 2} ${top.toFixed(2)}) scale(${pic / 100})` }, symbol(r.symbol, ink)));
      }
      return e;
    };
    const scale = ['drache', 'falter'].includes(r.preset) ? 1 / Math.max(1.36, wide / 122, r.symbol ? total / 74 : 0) : k.size;
    holder.setAttribute('transform', `translate(0 ${(H * k.middle).toFixed(1)}) ${r.type === 'plastik' ? 'rotate(-90)' : ''} scale(${scale.toFixed(3)}) translate(0 ${-H * .53})`);
    const ink = '#' + Recipe.hex(look.groove), glows = look.pattern === 'neon' || look.pattern === 'meteor';
    if (glows) holder.append(layer(ink, 0, 0, { filter: 'url(#softer)', opacity: .9 }));
    else holder.append(layer(look.inlaid ? '#000' : '#fff', .8, 1.1, { opacity: r.type === 'plastik' ? .25 : .4 }));
    holder.append(layer(ink, 0, 0));
  }

  /* Puts the lighter into an element and returns a function that opens (1) or closes (0) the lid. */
  function into(host, r, url) {
    const k = KIND[r.type], look = Recipe.look(r), fire = Recipe.fire(r);
    const [vx, vy, vw, vh] = k.view, name = g({});
    const rim = path(k.open, { fill: '#3b3533' });
    const lid = g({}, rim, skin('lid', k, look, r.type, url));
    const d = defs(k, look, fire, url);
    if (look.pattern === 'rust') d.append(el('filter', { id: 'chipmask', x: 0, y: 0, width: '100%', height: '100%' },
      el('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.016 0.02', numOctaves: 4, seed: 11, result: 'n' }), el('feColorMatrix', { in: 'n', values: '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  18 0 0 0 -7.4', result: 'm' }), el('feComposite', { in: 'SourceGraphic', in2: 'm', operator: 'in' })));
    const gauge = r.type === 'sturm' && g({}, rect(-53, 185, 106, 23, { rx: 11.5, fill: 'url(#steel)' }), rect(-48, 189, 96, 15, { rx: 7.5, fill: '#17222a' }), path('M-48 197H48Q47 204 40.500 204H-40.500Q-47 204 -48 197Z', { fill: '#69b3c9' }));
    const svg = el('svg', { viewBox: `${vx} ${vy} ${vw} ${vh}`, 'aria-hidden': 'true', focusable: 'false' }, d,
      el('ellipse', { cx: 0, cy: k.field[3] + 3, rx: k.field[2] / 2 + 6, ry: 9, fill: '#000', opacity: .75, filter: 'url(#shade)' }),
      works(r.type), skin('body', k, look, r.type, url), gauge || null, name,
      el('circle', { cx: k.hinge, cy: 0, r: 6, fill: r.type === 'plastik' ? '#1c1a1c' : '#aaa5a3', stroke: '#4a4746', 'stroke-width': 1.5 }), lid, flame(r.type));
    svg.querySelector('.foot')?.setAttribute('fill', fire.foot);
    host.replaceChildren(svg);
    engrave(name, r, look, k);
    const set = (t) => {
      const x = k.hinge;
      lid.setAttribute('transform', `rotate(${(-98 * t).toFixed(2)} ${x} 0)`);
      rim.setAttribute('opacity', t > .04 ? 1 : 0);
    };
    set(0);
    return { set, glow: fire.glow, look };
  }
  return { into, symbol, el };
})();
