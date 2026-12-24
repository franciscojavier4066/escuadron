import { pCanvas, pOut, pP, pxGrid } from './pixel.js';

const RICO = {
  b0: '<path d="M5 19L17 7"/><path d="M14 4h6v6"/><path d="M4 14l6 6"/>',
  b1: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',
  b2: '<path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>',
  b3: '<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h16a3 3 0 1 1-3 3"/><path d="M3 16h7"/>',
  triada: '<path d="M4 20L12 4"/><path d="M9 20L17 4"/><path d="M14 20L22 4"/>',
  sed: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/><path d="M9 14a3 3 0 0 0 3 3"/>',
  agudo: '<path d="M12 2l3 9h-6z"/><path d="M12 11v11"/><path d="M8 15h8"/>',
  remate: '<path d="M4 20l9-9"/><path d="M13 11l4-7 3 3-7 4"/><path d="M15 17h6"/>',
  primer: '<path d="M4 20L20 4"/><path d="M15 4h5v5"/><circle cx="7" cy="7" r="2"/>',
  frenesi: '<path d="M13 2L5 14h6l-1 8 9-12h-6z"/>',
  verdugo: '<path d="M5 21L15 11"/><path d="M12 8c2-4 6-5 9-4-1 3-1 7-5 9z"/>',
  festin: '<path d="M12 20s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/><path d="M12 9v6M9 12h6"/>',
  brutal: '<path d="M6 14l-2 6h16l-2-6"/><rect x="7" y="4" width="10" height="10" rx="2"/>',
  piedra: '<path d="M12 20s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/><path d="M8 10l3 2 2-3 3 2"/>',
  gruesa: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16M4 14h16"/>',
  velo: '<path d="M4 6c4 3 12 3 16 0v10c-4 3-12 3-16 0z"/><path d="M12 9v4"/>',
  muro: '<path d="M3 20h18V8H3z"/><path d="M3 14h18M9 8v6M15 14v6M12 4v4"/>',
  raices: '<path d="M12 3v9"/><path d="M12 12c-4 2-5 5-6 9M12 12c4 2 5 5 6 9M12 12v9"/>',
  vital: '<path d="M12 20s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>',
  coraza: '<path d="M6 4h12l2 5-3 11H7L4 9z"/><path d="M12 4v16"/>',
  aliento: '<path d="M4 12a8 8 0 1 0 3-6"/><path d="M4 3v5h5"/><path d="M12 8v4l3 2"/>',
  ultimo: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M12 8v5M12 16v.5"/>',
  eco: '<circle cx="12" cy="12" r="2"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="10"/>',
  fluido: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2"/><path d="M9 2h6"/>',
  poder: '<path d="M12 2l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',
  sifon: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/><path d="M9 13l2 2 4-4"/>',
  sabio: '<path d="M4 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4z"/><path d="M20 5h-5a2 2 0 0 0-2 2"/><path d="M20 5v13h-5"/>',
  lejano: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  cercano: '<path d="M4 12h6M14 12h6"/><path d="M10 8l-3 4 3 4M14 8l3 4-3 4"/>',
  salto: '<path d="M4 18c4-10 12-10 16 0"/><path d="M17 15l3 3 1-4"/>',
  ultimate: '<path d="M12 2l2 6h6l-5 4 2 7-5-4-5 4 2-7-5-4h6z"/><path d="M12 9v5"/>',
  rafaga: '<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h16a3 3 0 1 1-3 3"/><path d="M15 3l2 2"/>',
  agil: '<path d="M5 20l4-6-3-3 4-5 4 3h4"/><circle cx="15" cy="4" r="1.5"/><path d="M9 14l4 2v4"/>',
  ritmo: '<path d="M2 12h4l2-6 4 12 3-9 2 3h5"/>',
  aura: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  oro: '<circle cx="12" cy="12" r="8"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5 1 2.5 2.2-1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6.5v11"/>',
  esquiva: '<path d="M4 12h5"/><path d="M14 5c3 2 5 4 5 7s-2 5-5 7"/><path d="M11 8c2 1 3 2.5 3 4s-1 3-3 4"/>',
  salvador: '<circle cx="12" cy="7" r="3"/><path d="M5 21c0-5 3-8 7-8s7 3 7 8"/><path d="M12 15v4M10 17h4"/>',
  cofre:
    '<rect x="3" y="9" width="18" height="11" rx="1.5"/><path d="M3 13h18"/><path d="M5 9c0-3 3-5 7-5s7 2 7 5"/><path d="M11 12h2v3h-2z"/>',
  brisa: '<path d="M3 9h9a3 3 0 1 0-3-3"/><path d="M3 15h13a3 3 0 1 1-3 3"/>',
  fza: '<path d="M6 10V7a2 2 0 0 1 4 0v3M10 9V5a2 2 0 0 1 4 0v4M14 9V6a2 2 0 0 1 4 0v8a7 7 0 0 1-7 7c-3 0-5-2-6-5l-2-4a2 2 0 0 1 3-2l2 2"/>',
  vel: '<path d="M13 2L5 14h6l-1 8 9-12h-6z"/>',
  ata: '<path d="M4 20L16 8"/><path d="M14 4l6 6"/><path d="M12 6l6 6"/>',
  vida: '<path d="M12 4v16M4 12h16"/>',
};
function runeGlyph(id) {
  const N = 14,
    c = document.createElement('canvas');
  c.width = c.height = N;
  const q = c.getContext('2d');
  q.scale(N / 24, N / 24);
  q.lineWidth = 2.9;
  q.lineCap = 'round';
  q.lineJoin = 'round';
  q.strokeStyle = '#fff';
  const src = RICO[id] || '<circle cx="12" cy="12" r="6"/>';
  for (const m of src.matchAll(/<(path|circle|rect)([^>]*)>/g)) {
    const at = (k) => {
      const r = m[2].match(new RegExp(' ' + k + '="([^"]*)"'));
      return r ? +r[1] || r[1] : 0;
    };
    if (m[1] === 'path') q.stroke(new Path2D(at('d')));
    else if (m[1] === 'circle') {
      q.beginPath();
      q.arc(at('cx'), at('cy'), at('r'), 0, 7);
      q.stroke();
    } else {
      q.strokeRect(at('x'), at('y'), at('width'), at('height'));
    }
  }
  const d = q.getImageData(0, 0, N, N).data,
    out = [];
  for (let y = 0; y < N; y++) {
    out.push([]);
    for (let x = 0; x < N; x++) out[y].push(d[(y * N + x) * 4 + 3] > 95);
  }
  return out;
}
const RPX = {};
function runePx(id, col) {
  const key = id + col;
  if (RPX[key]) return RPX[key];
  const g = pxGrid(20),
    sh = (h, f) => {
      const n = parseInt(h.slice(1), 16),
        r = n >> 16,
        gg = (n >> 8) & 255,
        b = n & 255,
        m = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
      return '#' + [m(r), m(gg), m(b)].map((v) => v.toString(16).padStart(2, '0')).join('');
    };
  const base = sh(col, 0.32),
    hi = sh(col, 0.5),
    lo = sh(col, 0.2);
  for (let y = 1; y < 19; y++)
    for (let x = 1; x < 19; x++) {
      const cut = (y < 3 || y > 16) && (x < 3 || x > 16);
      if (cut && !((y === 2 || y === 17) && (x === 2 || x === 17))) continue;
      if ((y === 1 || y === 18) && (x < 3 || x > 16)) continue;
      pP(g, x, y, y < 4 || x < 4 ? hi : y > 15 || x > 15 ? lo : base);
    }
  const gl = runeGlyph(id);
  for (let y = 0; y < 14; y++)
    for (let x = 0; x < 14; x++)
      if (gl[y][x]) {
        pP(g, x + 4, y + 4, sh(col, 0.45));
        pP(g, x + 3, y + 3, col);
      }
  for (let y = 0; y < 14; y++)
    for (let x = 0; x < 14; x++) if (gl[y][x] && !gl[y - 1]?.[x] && !gl[y]?.[x - 1]) pP(g, x + 3, y + 3, sh(col, 1.35));
  return (RPX[key] = pCanvas(pOut(g)).toDataURL());
}
export const runeSvg = (id, col, sz = 22) => {
  try {
    return `<img src="${runePx(id, col)}" width="${Math.round(sz * 1.25)}" height="${Math.round(sz * 1.25)}" alt="" style="image-rendering:pixelated;flex:none">`;
  } catch (e) {
    return runeSvg0(id, col, sz);
  }
};
const runeSvg0 = (id, col, sz = 22) =>
  `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" aria-hidden="true" fill="none" stroke="${col}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" style="flex:none">${RICO[id] || '<circle cx="12" cy="12" r="6"/>'}</svg>`;
