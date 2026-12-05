// Builds the Sidekick logo SVGs into public/brand/.  Run: node scripts/build-logo.mjs
// The wordmark is converted to outlines, so the files don't depend on an installed font.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import opentype from 'opentype.js';

const C = { zesty: '#D8E42B', inky: '#102B84', tango: '#E63E18', bonbon: '#F9B0D8', cream: '#FCF7EC' };

const fontFile = new URL('../node_modules/@fontsource/fredoka/files/fredoka-latin-700-normal.woff', import.meta.url);
const buf = readFileSync(fontFile);
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));

// ---------- emblem (320 x 320) ----------
// A friendly "S" sidekick holding a file card, with a spark and two motion marks.
function emblem({ body, face, card, cardLine, spark, marks }) {
  return `
  <g stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="M238 40 L250 12" stroke="${marks}" stroke-width="15"/>
    <path d="M260 64 L286 48" stroke="${marks}" stroke-width="15"/>
    <path d="M236 112 C230 72 194 50 152 50 C104 50 74 80 76 114 C78 148 112 158 160 164 C212 170 244 194 240 232 C236 268 200 284 154 284 C126 284 106 279 94 272" stroke="${body}" stroke-width="58"/>
  </g>
  <ellipse cx="135" cy="47" rx="7.5" ry="10.5" fill="${face}"/>
  <ellipse cx="165" cy="45" rx="7.5" ry="10.5" fill="${face}"/>
  <path d="M141 63 Q151 71 160 62" stroke="${face}" stroke-width="5.5" stroke-linecap="round" fill="none"/>
  <g transform="translate(112 248) rotate(-17)">
    <rect x="-60" y="-38" width="120" height="76" rx="17" fill="${card}" stroke="${cardLine}" stroke-width="8"/>
    <path d="M-32 -9 H32 M-32 13 H16" stroke="${cardLine}" stroke-width="8.5" stroke-linecap="round"/>
  </g>
  <path d="M40 164 C44 186 50 192 72 196 C50 200 44 206 40 228 C36 206 30 200 8 196 C30 192 36 186 40 164 Z" fill="${spark}"/>`;
}

// ---------- wordmark ----------
// The dot of the second "i" gets its own colour: split that glyph into contours and recolour the top one.
function wordmark(x, baseline, size, fill, dot) {
  const text = 'Sidekick';
  const glyphs = font.stringToGlyphs(text);
  const scale = size / font.unitsPerEm;
  let cx = x;
  let main = '';
  let accent = '';
  let iSeen = 0;
  glyphs.forEach((g, n) => {
    const p = g.getPath(cx, baseline, size);
    if (text[n] === 'i' && ++iSeen === 2) {
      // contours start at each M; the dot is the contour highest up (smallest y)
      const contours = [];
      for (const cmd of p.commands) { if (cmd.type === 'M') contours.push([]); contours.at(-1).push(cmd); }
      const top = (c) => Math.min(...c.filter((k) => 'y' in k).map((k) => k.y));
      contours.sort((a, b) => top(a) - top(b));
      const toD = (cmds) => { const q = new opentype.Path(); q.commands = cmds; return q.toPathData(2); };
      const pts = contours[0].filter((k) => "x" in k);
      const [x0, x1] = [Math.min(...pts.map((k) => k.x)), Math.max(...pts.map((k) => k.x))];
      const [y0, y1] = [Math.min(...pts.map((k) => k.y)), Math.max(...pts.map((k) => k.y))];
      const r = Math.max(x1 - x0, y1 - y0) / 2 + 2;
      accent += `M${((x0 + x1) / 2 - r).toFixed(2)} ${((y0 + y1) / 2).toFixed(2)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
      main += toD(contours.slice(1).flat());
    } else {
      main += p.toPathData(2);
    }
    const next = glyphs[n + 1];
    cx += g.advanceWidth * scale + (next ? font.getKerningValue(g, next) * scale : 0);
  });
  return { svg: `<path d="${main}" fill="${fill}"/><path d="${accent}" fill="${dot}"/>`, width: cx - x };
}

// Layout: emblem 320 tall; wordmark cap height about 52% of the emblem, centred on it.
const SIZE = 236;
const GAP = 34;
const PAD = 48;

function logo(theme, withBg) {
  const dark = theme === 'dark';
  const em = emblem(dark
    ? { body: C.cream, face: C.inky, card: C.bonbon, cardLine: C.inky, spark: C.tango, marks: C.zesty }
    : { body: C.inky, face: C.cream, card: C.bonbon, cardLine: C.inky, spark: C.tango, marks: C.tango });
  const wm = wordmark(320 + GAP, 236, SIZE, dark ? C.cream : C.inky, dark ? C.zesty : C.tango);
  const w = Math.ceil(320 + GAP + wm.width + PAD * 2);
  const h = 320 + PAD * 2;
  const bg = withBg ? `<rect width="${w}" height="${h}" fill="${dark ? C.inky : '#FFFFFF'}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Sidekick">${bg}<g transform="translate(${PAD} ${PAD})">${em}${wm.svg}</g></svg>\n`;
}

function icon(theme) {
  const dark = theme === 'dark';
  const em = emblem(dark
    ? { body: C.cream, face: C.inky, card: C.bonbon, cardLine: C.inky, spark: C.tango, marks: C.zesty }
    : { body: C.inky, face: C.cream, card: C.bonbon, cardLine: C.inky, spark: C.tango, marks: C.tango });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img" aria-label="Sidekick"><rect width="400" height="400" rx="96" fill="${dark ? C.inky : '#FFFFFF'}"/><g transform="translate(46 42) scale(0.97)">${em}</g></svg>\n`;
}

const out = new URL('../public/brand/', import.meta.url);
mkdirSync(out, { recursive: true });
const files = {
  'sidekick-logo-dark.svg': logo('dark', false),
  'sidekick-logo-dark-bg.svg': logo('dark', true),
  'sidekick-logo-light.svg': logo('light', false),
  'sidekick-logo-light-bg.svg': logo('light', true),
  'sidekick-icon.svg': icon('dark'),
  'sidekick-icon-light.svg': icon('light'),
};
for (const [name, svg] of Object.entries(files)) writeFileSync(new URL(name, out), svg);
console.log('Wrote', Object.keys(files).join(', '));
