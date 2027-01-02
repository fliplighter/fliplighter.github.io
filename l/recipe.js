'use strict';
/* Reads the design behind the # of a shared link. Same rules as in the app:
   the code can come from anywhere, so whatever doesn't fit is left out. Nothing is sent. */
const Recipe = (() => {
  const TYPES = { klassik: 'Classic', sturm: 'Jet', plastik: 'Plastic' };
  const FINISHES = { b: 'Brushed', p: 'Polished', m: 'Matte', l: 'Gloss', k: 'Clear', g: 'Glitter' };
  const FLAMES = { natur: 'Natural', blau: 'Blue', gruen: 'Green', violett: 'Violet', rot: 'Red', weiss: 'White' };
  const STYLES = { r: 'Calm', b: 'Boiling', w: 'Wild', g: 'Sparkle' };
  const FONTS = ['s', 'b', 'e', 'c', 'm', 't'];
  const SYMBOLS = ['heart', 'star', 'bolt', 'flame', 'moon', 'crown', 'note', 'clover', 'spade', 'anchor', 'skull', 'infinity'];

  // id: [name, color, engraving color, surface, pattern]
  const METALS = {
    stahl: ['Steel', 0xd9dce1, 0x1a1b1f, 'b'], messing: ['Brass', 0xe0ad4e, 0x3a2410, 'b'],
    schwarz: ['Matte Black', 0x3b3e45, 0xd4d7dc, 'b'], kupfer: ['Copper', 0xd88058, 0x3a1508, 'b'],
    lack: ['Red Lacquer', 0xa30a14, 0xf3e3bd, 'l'], chrom: ['Chrome', 0xf2f5f8, 0x1a1b1f, 'p'],
    rost: ['Rust', 0xb9bcc2, 0x120704, 'b', 'rust'], oldtimer: ['Vintage', 0x5d7a57, 0xe2e4e8, 'm', 'green'],
    leder: ['Leather', 0x6b3a1c, 0x170a04, 'm', 'leather'], neon: ['Neon', 0x24262c, 0xff7fd0, 'm', 'neon'],
    titan: ['Titanium', 0x8a7fd0, 0x14101c, 'b', 'titanium'], retro: ['Retro', 0xe7d4af, 0x3a1c0c, 'l', 'retro'],
  };
  const SPECIAL = {
    geist: ['Ghost', 0xbfd3e0, 0xf4f8ff, 'l', 'ghost'], drache: ['Dragon', 0xf0b63c, 0x3a1f06, 'l', 'dragon'],
    meteor: ['Meteorite', 0x2a2826, 0xff7a30, 'm', 'meteor'], falter: ['Butterfly', 0xf4e9e2, 0x8a5426, 'l', 'butterfly'],
  };
  const LIGHT = 0xf4f4f0;
  const PLASTICS = {
    rot: ['Red', 0xf0141c, LIGHT, 'k'], orange: ['Orange', 0xff6a00, LIGHT, 'k'], gelb: ['Yellow', 0xffd000, LIGHT, 'k'],
    gruen: ['Green', 0x12b83c, LIGHT, 'k'], tuerkis: ['Turquoise', 0x00c2c4, LIGHT, 'k'], blau: ['Blue', 0x1450f0, LIGHT, 'k'],
    pink: ['Pink', 0xff3aa0, LIGHT, 'k'], lila: ['Purple', 0x8a2cf0, LIGHT, 'k'], klar: ['Clear', 0xdcecf0, 0x23262c, 'k'],
    rauch: ['Smoke', 0x55595f, LIGHT, 'k'], sommer: ['Summer', 0xff4a86, LIGHT, 'k', 'summer'], glitzer: ['Glitter', 0xd862ff, LIGHT, 'g'],
  };
  const own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined;
  const presets = (type) => type === 'plastik' ? PLASTICS : type === 'klassik' ? { ...METALS, ...SPECIAL } : METALS;

  const color = (s) => typeof s === 'string' && /^[0-9a-f]{6}$/i.test(s) ? parseInt(s, 16) : undefined;
  const hex = (v) => (v & 0xffffff).toString(16).padStart(6, '0');
  const letters = (s) => typeof Intl !== 'undefined' && Intl.Segmenter
    ? Array.from(new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(s), (x) => x.segment) : Array.from(s);
  const count = (s) => letters(s).length;

  /* At most 20 letters on two lines of 12, broken only at a space or a hyphen. null = doesn't fit */
  function lines(text) {
    const t = text.trim();
    if (count(t) > 20) return null;
    if (count(t) <= 12) return [t];
    let best = null;
    for (let i = 0; i < t.length; i++) {
      if (t[i] !== ' ' && t[i] !== '-') continue;
      const a = (t[i] === '-' ? t.slice(0, i + 1) : t.slice(0, i)).trim(), b = t.slice(i + 1).trim();
      const n = Math.max(count(a), count(b));
      if (!a || !b || n > 12) continue;
      if (best && Math.max(count(best[0]), count(best[1])) <= n) continue;
      best = [a, b];
    }
    return best;
  }
  function allowed(t) {
    if (count(t) > 20 || new TextEncoder().encode(t).length > 120) return false;
    if (/[\p{Emoji_Presentation}\uFE0F\p{Cc}]/u.test(t)) return false;
    return lines(t.endsWith('-') ? t + 'x' : t) !== null;
  }

  function parse(code) {
    if (new TextEncoder().encode(code).length > 480) return null;
    const v = new Map();
    for (const part of code.split('&')) {
      const p = part.replace(/^=+/, ''), i = p.indexOf('=');
      if (i < 1 || i === p.length - 1) continue;
      try { v.set(p.slice(0, i), decodeURIComponent(p.slice(i + 1))); } catch { v.delete(p.slice(0, i)); }
    }
    const type = v.get('a');
    if (v.get('v') !== '1' || !own(TYPES, type)) return null;
    const r = { type, preset: null, color: 0x1f5bff, finish: type === 'plastik' ? 'k' : 'l', flame: null, tip: null, style: null, text: '', font: 's', symbol: null };
    if (v.has('g')) {
      if (!own(presets(type), v.get('g'))) return null;
      r.preset = v.get('g');
    } else {
      const c = color(v.get('c'));
      if (c === undefined) return null;
      r.color = c;
    }
    const finishes = type === 'plastik' ? ['k', 'g'] : ['b', 'p', 'm', 'l'];
    if (finishes.includes(v.get('s'))) r.finish = v.get('s');
    const f = v.get('f');
    if (own(FLAMES, f)) r.flame = f; else if (color(f) !== undefined) r.flame = '#' + hex(color(f));
    if (color(v.get('m')) !== undefined) r.tip = color(v.get('m'));
    if (own(STYLES, v.get('k'))) r.style = v.get('k');
    const t = (v.get('t') || '').trim();
    if (t && allowed(t)) r.text = t;
    if (FONTS.includes(v.get('n'))) r.font = v.get('n');
    if (SYMBOLS.includes(v.get('y'))) r.symbol = v.get('y');
    return r;
  }

  /* The link into the app is written anew from the checked values, never copied from the address. */
  function write(r) {
    const c = ['v=1', 'a=' + r.type];
    if (r.preset) c.push('g=' + r.preset); else c.push('c=' + hex(r.color), 's=' + r.finish);
    if (r.flame) c.push('f=' + r.flame.replace('#', ''));
    if (r.tip !== null) c.push('m=' + hex(r.tip));
    if (r.style) c.push('k=' + r.style);
    if (r.text) c.push('t=' + encodeURIComponent(r.text).replace(/[-_.!~*'()]/g, (x) => '%' + x.charCodeAt(0).toString(16).toUpperCase()));
    if (r.font !== 's') c.push('n=' + r.font);
    if (r.symbol) c.push('y=' + r.symbol);
    return c.join('&');
  }

  const rgb = (v) => [v >> 16 & 255, v >> 8 & 255, v & 255];
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return x.reduce((s, n, i) => s << 8 | Math.max(0, Math.min(255, Math.round(n + (y[i] - n) * t))), 0); };
  function brightness(v) {
    const l = rgb(v).map((n) => { const c = n / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2];
  }

  /* Color, engraving and surface as the app works them out, so that every name stays readable. */
  function look(r) {
    if (r.preset) {
      const [name, base, groove, surface, pattern] = presets(r.type)[r.preset];
      return { name, base, groove, surface, pattern: pattern || null };
    }
    const h = brightness(r.color), name = FINISHES[r.finish];
    if (r.type === 'plastik') return { name, base: r.color, groove: h > 0.42 ? 0x23262c : LIGHT, surface: r.finish, pattern: null };
    const bare = r.finish === 'b' || r.finish === 'p';
    return {
      name, surface: r.finish, pattern: null, framed: true, inlaid: !bare && h <= 0.34,
      base: bare ? mix(r.color, 0x6a6d74, 0.45 * Math.max(0, 1 - h / 0.06)) : r.color,
      groove: bare ? (h > 0.09 ? mix(r.color, 0x050506, 0.86) : 0xd4d7dc) : (h > 0.34 ? 0x17181b : 0xf3c766),
    };
  }

  // outer, middle, inner, core, glow, foot
  const FIRE = {
    natur: [[1, .478, .094], [1, .635, .18], [1, .788, .369], [1, .941, .769], [1, .46, .12], [.2, .35, 1]],
    blau: [[.06, .26, 1], [.12, .48, 1], [.38, .74, 1], [.88, .97, 1], [.1, .34, 1], [.3, .2, 1]],
    gruen: [[.05, .72, .22], [.16, .88, .32], [.52, .98, .52], [.92, 1, .86], [.12, .85, .28], [.1, .45, 1]],
    violett: [[.5, .12, .98], [.66, .28, 1], [.83, .56, 1], [.98, .91, 1], [.56, .18, 1], [.2, .25, 1]],
    rot: [[.92, .05, .05], [1, .17, .11], [1, .46, .32], [1, .87, .78], [1, .12, .08], [.45, .12, .9]],
    weiss: [[.66, .78, 1], [.8, .88, 1], [.93, .96, 1], [1, 1, 1], [.6, .7, .95], [.25, .4, 1]],
    duese: [[.1, .24, 1], [.16, .44, 1], [.42, .78, 1], [.9, .98, 1], [.16, .3, 1], [.55, .25, .9]],
  };
  const NATURE = { geist: 'weiss', drache: 'gruen', meteor: 'rot', falter: '#ff5c9a' };
  function fire(r) {
    const id = r.flame || NATURE[r.preset] || (r.type === 'sturm' ? 'duese' : 'natur');
    let f = FIRE[id];
    if (!f) {
      let c = rgb(parseInt(id.slice(1), 16)).map((n) => n / 255);
      const m = Math.max(...c);
      c = m < 0.02 ? [1, 1, 1] : c.map((n) => n / m);
      const to = (t) => c.map((n) => n + (1 - n) * t);
      f = [c.map((n) => n * .94), to(.14), to(.46), to(.88), c, c.map((n, i) => n * .3 + [.15, .2, .7][i])];
    }
    const [outer, middle, inner, core, glow, foot] = f.map((c) => `rgb(${c.map((n) => Math.round(Math.min(1, n) * 255)).join(' ')})`);
    return { outer, middle, inner, core, glow, foot, tip: r.tip === null ? outer : '#' + hex(r.tip) };
  }
  /* What the flame is called in words. null = just as this lighter burns by itself */
  const flameName = (r) => {
    const base = !r.flame ? null : own(FLAMES, r.flame) || 'Custom', style = r.type === 'sturm' ? null : own(STYLES, r.style);
    const name = r.tip === null ? base : base && base !== 'Custom' ? base + ' mix' : 'Color mix';
    return style ? style + (name ? ', ' + name.toLowerCase() : '') : name;
  };

  return { parse, write, look, fire, flameName, lines, hex, TYPES };
})();
