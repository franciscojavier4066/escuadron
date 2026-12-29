import { WW } from '../../dominio/comun/constantes.js';
import { CURM, WH } from '../../dominio/mundos/mapa.js';
import { AMBIENTES, PALETAS_DECO } from '../graficos/ambientes.js';
import { cx } from '../partida/lienzo.js';

export const ENVC = {};
function srand(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const envKey = () => (CURM.drag ? 'cata' : CURM.lay || 'valle');
const HELADOS = ['hielo', 'cristal', 'caverna', 'puente', 'camara'];
const ENVP = {
  valle: { b: ['#171a2e', '#1b1f36', '#14172a'], sp: ['#262b4a', '#2e3456'], dk: '#0d0f1e', em: '#9a3412' },
  pasillo: { b: ['#191b2c', '#1d2033', '#16182a'], sp: ['#272b44', '#2e3350'], dk: '#0c0d1a', em: '#9a3412', slab: 1 },
  laberinto: { b: ['#1a1430', '#1e1736', '#16112a'], sp: ['#2c2148', '#372a58'], dk: '#0d0a1a', em: '#7c3aed' },
  islas: { b: ['#141b2c', '#172034', '#121828'], sp: ['#203046', '#26384f'], dk: '#0b101c', em: '#0e7490', pud: 1 },
  hielo: { b: ['#13243c', '#172b46', '#112036'], sp: ['#2b4c72', '#3a6390'], dk: '#0a1626', em: '#e0f2fe', frost: 1 },
  cristal: { b: ['#1a3450', '#1e3b5a', '#173049'], sp: ['#34597f', '#447099'], dk: '#0e2033', em: '#e0f2fe', frost: 1 },
  caverna: { b: ['#161d3a', '#1a2244', '#131a33'], sp: ['#2c3a6b', '#3a4b85'], dk: '#0b1024', em: '#a5b4fc', frost: 1 },
  puente: { b: ['#10283a', '#133044', '#0e2333'], sp: ['#25506a', '#326684'], dk: '#081823', em: '#e0f2fe', frost: 1 },
  camara: { b: ['#122747', '#162e54', '#10223f'], sp: ['#28508a', '#3767a8'], dk: '#0a162b', em: '#7dd3fc', frost: 1, slab: 1 },
  arena: { b: ['#1f1a10', '#241e12', '#1a160d'], sp: ['#3a301a', '#463a20'], dk: '#0f0c06', em: '#ca8a04' },
  torre: { b: ['#1c0b16', '#220d1b', '#180912'], sp: ['#3b1230', '#4a1739'], dk: '#0d0409', em: '#e11d48', slab: 1 },
  cata: { b: ['#241012', '#2a1214', '#1f0d0f'], sp: ['#3a1618', '#451a1a'], dk: '#120506', em: '#f97316', brick: 1 },
};
function groundTileL(k) {
  if (ENVC['l' + k]) return ENVC['l' + k];
  const P = AMBIENTES[k]?.suelo || ENVP[k] || ENVP.valle,
    N = 32,
    c = document.createElement('canvas');
  c.width = c.height = N;
  const q = c.getContext('2d'),
    R = srand(k.length * 977 + k.charCodeAt(0) * 31);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      q.fillStyle = P.b[Math.floor(R() * 3)];
      q.fillRect(x, y, 1, 1);
    }
  if (P.slab || P.brick) {
    const h = P.brick ? 8 : 16;
    q.fillStyle = P.dk;
    for (let y = 0; y < N; y += h) {
      q.fillRect(0, y, N, 1);
      const off = P.brick && (y / h) % 2 ? 8 : 0;
      for (let x = off; x < N; x += 16) q.fillRect(x, y, 1, h);
    }
    q.fillStyle = P.sp[1];
    for (let y = 1; y < N; y += h) for (let x = P.brick && ((y - 1) / h) % 2 ? 9 : 1; x < N; x += 16) q.fillRect(x, y, 14, 1);
  }
  for (let i = 0; i < 16; i++) {
    const x = Math.floor(R() * N),
      y = Math.floor(R() * N);
    q.fillStyle = P.sp[i % 2];
    q.fillRect(x, y, R() < 0.4 ? 2 : 1, 1);
  }
  for (let i = 0; i < 3; i++) {
    let x = Math.floor(R() * N),
      y = Math.floor(R() * N);
    q.fillStyle = P.dk;
    for (let s = 0; s < 6; s++) {
      q.fillRect(x, y, 1, 1);
      x = (x + (R() < 0.5 ? 1 : -1) + N) % N;
      y = (y + 1) % N;
    }
  }
  if (P.pud) {
    q.fillStyle = '#173350';
    q.fillRect(20, 6, 6, 3);
    q.fillRect(19, 7, 8, 1);
    q.fillStyle = '#2f6488';
    q.fillRect(21, 6, 2, 1);
  }
  for (let i = 0; i < (P.brick ? 5 : 2); i++) {
    q.fillStyle = P.em;
    q.globalAlpha = P.brick ? 0.9 : 0.6;
    q.fillRect(Math.floor(R() * N), Math.floor(R() * N), 1, 1);
  }
  q.globalAlpha = 1;
  if (P.frost) {
    q.fillStyle = '#cfe8ff';
    q.globalAlpha = 0.35;
    for (let i = 0; i < 5; i++) {
      const x = Math.floor(R() * N),
        y = Math.floor(R() * N);
      q.fillRect(x, y, 3, 1);
      q.fillRect(x + 1, y - 1, 1, 3);
    }
    q.globalAlpha = 1;
  }
  if (P.brick) {
    q.fillStyle = '#c2410c';
    q.globalAlpha = 0.75;
    q.fillRect(4, 17, 1, 6);
    q.fillRect(5, 20, 3, 1);
    q.fillRect(23, 3, 4, 1);
    q.globalAlpha = 1;
  }
  return (ENVC['l' + k] = c);
}
export function groundPat() {
  const k = envKey();
  if (!ENVC['g' + k]) {
    const c = groundTileL(k),
      S = 4,
      b = document.createElement('canvas');
    b.width = b.height = 32 * S;
    const bq = b.getContext('2d');
    bq.imageSmoothingEnabled = false;
    bq.drawImage(c, 0, 0, 32 * S, 32 * S);
    ENVC['g' + k] = cx.createPattern(b, 'repeat');
  }
  return ENVC['g' + k];
}
const DSPR = {
  peb: ['..........', '...aa.....', '..abba....', '..abcba.aa', '...aaa.abb', '........aa'],
  bone: ['.a......a.', 'aba....aba', '.abbbbbba.', 'aba....aba', '.a......a.'],
  skull: ['..aaaa..', '.abbbba.', 'abcbbcba', 'abbbbbba', '.abbbba.', '..a..a..'],
  cry: ['....a...', '...aca..', '..abcb.a', '..abbbac', '.aabbbab', 'abbbbbba'],
  tuft: ['..........', '.a..a..a..', '.a.a.a.a..', '..aaaaa...'],
};
const DPAL = {
  peb: { a: '#0c0e1c', b: '#30365a', c: '#4a5383' },
  bone: { a: '#15110d', b: '#a8a08a' },
  skull: { a: '#15110d', b: '#c9b79c', c: '#2a0a0a' },
  cry: { a: '#160c2e', b: '#7c3aed', c: '#ddd6fe' },
  cryt: { a: '#06202a', b: '#0e7490', c: '#a5f3fc' },
  tuft: { a: '#3f4a3a' },
  pebc: { a: '#140506', b: '#4a1c1a', c: '#6e2a20' },
  pebi: { a: '#0a1626', b: '#3a6390', c: '#9cc8ee' },
  cryi: { a: '#0a1626', b: '#7dd3fc', c: '#ffffff' },
  snow: { a: '#dbeafe' },
};
const DSET_ENV = {
  valle: [
    ['peb', 'peb'],
    ['bone', 'bone'],
    ['tuft', 'tuft'],
  ],
  pasillo: [
    ['peb', 'peb'],
    ['bone', 'bone'],
  ],
  laberinto: [
    ['cry', 'cry'],
    ['peb', 'peb'],
    ['bone', 'bone'],
  ],
  islas: [
    ['peb', 'peb'],
    ['cry', 'cryt'],
    ['tuft', 'tuft'],
  ],
  cata: [
    ['skull', 'skull'],
    ['bone', 'bone'],
    ['peb', 'pebc'],
  ],
  hielo: [
    ['cry', 'cryi'],
    ['peb', 'pebi'],
    ['cry', 'cryi'],
    ['tuft', 'snow'],
  ],
};
function dImg(t, p) {
  const k = 'd' + t + p;
  if (ENVC[k]) return ENVC[k];
  const g = DSPR[t],
    P = DPAL[p] || PALETAS_DECO[p],
    c = document.createElement('canvas');
  c.width = g[0].length;
  c.height = g.length;
  const q = c.getContext('2d');
  g.forEach((r, y) =>
    [...r].forEach((ch, x) => {
      if (P[ch]) {
        q.fillStyle = P[ch];
        q.fillRect(x, y, 1, 1);
      }
    }),
  );
  return (ENVC[k] = c);
}
export function envDeco() {
  const k = envKey() + WH;
  if (ENVC.dk === k) return ENVC.dl;
  const R = srand(WH * 7 + k.length * 131),
    L0 = AMBIENTES[envKey()]?.deco || DSET_ENV[HELADOS.includes(envKey()) ? 'hielo' : envKey()] || DSET_ENV.valle,
    n = Math.round((WW * WH) / 52000),
    a = [];
  for (let i = 0; i < n; i++) {
    const [t, p] = L0[Math.floor(R() * L0.length)];
    a.push({ x: R() * WW, y: R() * WH, im: dImg(t, p), f: R() < 0.5 });
  }
  ENVC.dk = k;
  ENVC.dl = a;
  return a;
}
function rockImg(o) {
  const k = envKey();
  if (o._im && o._k === k) return o._im;
  const S = 4,
    cata = k === 'cata',
    C = AMBIENTES[k]
      ? AMBIENTES[k].roca
      : cata
        ? ['#140506', '#3a1416', '#5a1d1a', '#7a2a1e', '#a0482a']
        : HELADOS.includes(k)
          ? ['#0a1626', '#2a5478', '#4a86b8', '#86c0e8', '#e6f4ff']
          : k === 'laberinto'
            ? ['#0d0a1a', '#2a2048', '#3a2d62', '#4f3f82', '#6c5aa8']
            : ['#0b0e20', '#262c4c', '#353d68', '#4a5488', '#6873b0'];
  const R0 = o.r * 1.16,
    n = Math.ceil((R0 * 2) / S) + 2,
    c = document.createElement('canvas');
  c.width = c.height = n;
  const q = c.getContext('2d'),
    rr = srand(Math.round(o.x * 7 + o.y * 13)),
    L = o.v.length,
    TW = 2 * Math.PI;
  const ins = (px, py) => {
    if (px < 0 || py < 0 || px >= n || py >= n) return false;
    const dx = (px + 0.5) * S - (n * S) / 2,
      dy = (py + 0.5) * S - (n * S) / 2,
      d = Math.hypot(dx, dy);
    let a = Math.atan2(dy, dx) - o.rot;
    a = ((a % TW) + TW) % TW;
    const f = (a / TW) * L,
      i0 = Math.floor(f) % L,
      i1 = (i0 + 1) % L,
      t = f - Math.floor(f);
    return d <= o.r * (o.v[i0] * (1 - t) + o.v[i1] * t);
  };
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      if (!ins(x, y)) continue;
      let col;
      if (!ins(x - 1, y) || !ins(x + 1, y) || !ins(x, y - 1) || !ins(x, y + 1)) col = C[0];
      else {
        const dx = (x - n / 2) / (n / 2),
          dy = (y - n / 2) / (n / 2);
        let v = 0.5 - 0.45 * (dx + dy) * 0.7 + (rr() - 0.5) * 0.22;
        if (!ins(x, y + 2)) v -= 0.25;
        col = C[v < 0.28 ? 1 : v < 0.52 ? 2 : v < 0.76 ? 3 : 4];
      }
      q.fillStyle = col;
      q.fillRect(x, y, 1, 1);
    }
  const nc = Math.max(1, Math.round(n / 9));
  for (let i = 0; i < nc; i++) {
    let x = Math.floor(n * 0.3 + rr() * n * 0.4),
      y = Math.floor(n * 0.3 + rr() * n * 0.4);
    for (let s = 0; s < 4 + rr() * 5; s++) {
      if (ins(x, y)) {
        q.fillStyle = cata && s % 2 ? '#f97316' : C[0];
        q.fillRect(x, y, 1, 1);
      }
      x += rr() < 0.5 ? 1 : -1;
      y += rr() < 0.6 ? 1 : 0;
    }
  }
  if (k === 'islas') {
    q.fillStyle = '#2f5d3a';
    for (let i = 0; i < n; i++) {
      const x = Math.floor(rr() * n),
        y = Math.floor(rr() * n * 0.45);
      if (ins(x, y) && ins(x, y + 1)) q.fillRect(x, y, 1, 1);
    }
  }
  o._k = k;
  o._n = n * S;
  return (o._im = c);
}
export function drawRockPx(o) {
  const im = rockImg(o),
    w = o._n;
  cx.fillStyle = '#00000059';
  cx.beginPath();
  cx.ellipse(o.x + 6, o.y + o.r * 0.55, o.r * 0.95, o.r * 0.35, 0, 0, 7);
  cx.fill();
  cx.imageSmoothingEnabled = false;
  cx.drawImage(im, Math.round(o.x - w / 2), Math.round(o.y - w / 2), w, w);
}
export function lavaImg() {
  if (ENVC.lava) return ENVC.lava;
  const w = 36,
    h = 13,
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const q = c.getContext('2d'),
    R = srand(91);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const e = ((x - w / 2 + 0.5) / (w / 2)) ** 2 + ((y - h / 2 + 0.5) / (h / 2)) ** 2;
      if (e > 1) continue;
      q.fillStyle =
        e > 0.78
          ? '#3a0d08'
          : e > 0.5
            ? '#9a2a0a'
            : e > 0.22
              ? R() < 0.2
                ? '#fbbf24'
                : '#ea580c'
              : R() < 0.35
                ? '#fff1a8'
                : '#fbbf24';
      q.fillRect(x, y, 1, 1);
    }
  return (ENVC.lava = c);
}
const MTH = {};
export function mapThumb(lay, boss, cata, wide) {
  const k = lay + boss + (cata ? 1 : 0) + (wide ? 'w' : '');
  if (MTH[k]) return MTH[k];
  const tk = cata ? 'cata' : lay,
    w = wide ? 100 : 48,
    h = wide ? 15 : 20,
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const q = c.getContext('2d'),
    R = srand(k.length * 53 + lay.charCodeAt(0));
  for (let gx = 0; gx < w; gx += 32) q.drawImage(groundTileL(tk), gx, 0);
  const rc = AMBIENTES[tk]
    ? [0, 2, 4].map((i) => AMBIENTES[tk].roca[i])
    : tk === 'cata'
      ? ['#140506', '#5a1d1a', '#a0482a']
      : HELADOS.includes(tk)
        ? ['#0a1626', '#4a86b8', '#e6f4ff']
        : tk === 'laberinto'
          ? ['#0d0a1a', '#3a2d62', '#6c5aa8']
          : ['#0b0e20', '#3a4370', '#6873b0'];
  const rock = (x, y, r) => {
    for (let yy = -r; yy <= r; yy++)
      for (let xx = -r; xx <= r; xx++) {
        const d = Math.hypot(xx, yy * 1.2);
        if (d > r + 0.3) continue;
        q.fillStyle = d > r - 0.8 ? rc[0] : xx + yy < 0 ? rc[2] : rc[1];
        q.fillRect(Math.round(x + xx), Math.round(y + yy), 1, 1);
      }
  };
  if (lay === 'hielo') {
    for (let i = 0; i < 5; i++) rock(4 + i * 10 + R() * 3, R() < 0.5 ? 2 + R() * 2 : h - 4, 1.6);
  } else if (lay === 'pasillo') {
    for (let x = 2; x < w; x += 6) {
      rock(x, 2, 2);
      rock(x + 3, h - 3, 2);
    }
  } else if (lay === 'laberinto') {
    for (let x = 4; x < w; x += 9) for (let y = 4; y < h; y += 7) if (R() < 0.7) rock(x + R() * 2, y, 2);
  } else if (lay === 'islas') {
    for (let i = 0; i < 4; i++) {
      const cx0 = 6 + i * 12,
        cy0 = 4 + R() * 12;
      for (let j = 0; j < 3; j++) rock(cx0 + R() * 5, cy0 + R() * 4, 1.5);
    }
  } else {
    for (let i = 0; i < 7; i++) rock(3 + R() * (w - 6), 3 + R() * (h - 6), 1.5 + R() * 1.5);
  }
  if (lay === 'cristal')
    for (const [x, y] of [
      [w * 0.25, h * 0.6],
      [w * 0.62, h * 0.35],
      [w * 0.85, h * 0.7],
    ]) {
      q.fillStyle = '#4f9ac9';
      q.fillRect(Math.round(x - 6), Math.round(y - 2), 12, 4);
      q.fillStyle = '#e0f2fe';
      q.fillRect(Math.round(x - 4), Math.round(y - 1), 5, 1);
    }
  if (lay === 'caverna') {
    q.fillStyle = '#e0f2fe';
    for (let i = 0; i < 9; i++) q.fillRect(Math.round(R() * w), Math.round(R() * h), 5, 1);
    q.fillStyle = '#f97316';
    q.fillRect(w >> 1, h >> 1, 2, 3);
  }
  if (lay === 'sineco')
    for (let x = 0; x < w; x += 5) {
      q.fillStyle = x % 15 === 5 ? '#05020d' : '#8d86b5';
      q.fillRect(x, (h >> 1) - 2, 4, 4);
    }
  if (lay === 'borde' || lay === 'nucleo')
    for (const x0 of [w * 0.15, w * 0.6])
      for (let i = 0; i < 14; i++) {
        q.fillStyle = '#f0abfc';
        q.fillRect(Math.round(x0 + i), Math.round(h * 0.5 + Math.sin(i * 1.1) * 2), 1, 2);
      }
  if (lay === 'astral')
    for (const x of [w * 0.25, w * 0.72]) {
      q.strokeStyle = '#f0abfc';
      q.beginPath();
      q.arc(Math.round(x), h >> 1, 5, 0, 7);
      q.stroke();
      q.fillStyle = '#fdf4ff';
      q.fillRect(Math.round(x), (h >> 1) - 2, 1, 5);
    }
  if (lay === 'puente')
    for (let x = 0; x < w; x += 5) {
      q.fillStyle = x % 15 === 5 ? '#163e6e' : '#7fa9c9';
      q.fillRect(x, (h >> 1) - 2, 4, 4);
    }
  if (lay === 'charcas' || lay === 'larva')
    for (const [x, y, r] of [
      [w * 0.3, h * 0.4, 4],
      [w * 0.6, h * 0.7, 5],
      [w * 0.85, h * 0.35, 3],
    ]) {
      q.fillStyle = '#a3e635';
      q.fillRect(Math.round(x - r), Math.round(y - r / 2), r * 2, r);
      q.fillStyle = '#4d7c0f';
      q.fillRect(Math.round(x - r + 1), Math.round(y - r / 2 + 1), r * 2 - 2, r - 2);
    }
  if (lay === 'cresta' || lay === 'pinaculo')
    for (const x of [w * 0.25, w * 0.7]) {
      q.strokeStyle = '#fde047';
      q.beginPath();
      q.arc(Math.round(x), h >> 1, 5, 0, 7);
      q.stroke();
      q.fillStyle = '#cbd5e1';
      q.fillRect(Math.round(x), (h >> 1) - 3, 1, 6);
    }
  if (lay === 'descarga' || lay === 'ciclon') {
    q.fillStyle = '#fde047';
    for (const x of [w * 0.3, w * 0.55, w * 0.8])
      [0, 1, 1, 0, -1, 0, 1].forEach((d, y) => q.fillRect(Math.round(x + d - y / 3), 3 + y, 1, 1));
  }
  if (lay === 'canon') {
    q.fillStyle = '#fdba74';
    for (let i = 0; i < 9; i++) q.fillRect(Math.round(R() * w), Math.round(R() * h), 7, 1);
  }
  if (lay === 'esporas') {
    q.fillStyle = '#a8bf6acc';
    for (const [x, y] of [
      [8, 4],
      [26, 9],
      [38, 3],
    ]) {
      q.fillRect(x, y, 9, 5);
      q.fillRect(x + 2, y - 1, 5, 7);
    }
  }
  if (lay === 'perimetro' || lay === 'muralla' || lay === 'cataclismo') {
    // El campamento al centro y sus torres alrededor.
    q.fillStyle = '#fbbf24';
    q.fillRect((w >> 1) - 3, (h >> 1) - 2, 6, 5);
    q.fillStyle = '#c2410c';
    q.fillRect((w >> 1) - 1, (h >> 1) - 4, 2, 2);
    q.fillStyle = '#e2e8f0';
    const n = { perimetro: 4, muralla: 5, cataclismo: 6 }[lay];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + 0.6;
      q.fillRect(Math.round(w / 2 + Math.cos(a) * w * 0.2), Math.round(h / 2 + Math.sin(a) * h * 0.36) - 1, 2, 3);
    }
  }
  if (lay === 'raices') {
    q.strokeStyle = '#fde047';
    q.beginPath();
    q.arc(w / 2, h / 2, 6, 0, 7);
    q.stroke();
    q.fillStyle = '#4ade80';
    q.fillRect((w >> 1) - 1, (h >> 1) - 2, 2, 4);
  }
  if (lay === 'camara' || lay === 'nido' || lay === 'ciclon' || lay === 'anillo') {
    q.strokeStyle = '#ff4d2e';
    q.beginPath();
    q.ellipse(w / 2, h / 2, w * 0.28, h * 0.42, 0, 0, 7);
    q.stroke();
  }
  if (cata) {
    const L = lavaImg();
    q.drawImage(L, 8, 9, 12, 4);
    q.drawImage(L, 30, 4, 12, 4);
  }
  if (lay === 'hielo') {
    for (const ry of [h * 0.3, h * 0.72])
      for (let x = 0; x < w; x++) {
        const yc = Math.round(ry + Math.sin(x / 6) * 1.2);
        q.fillStyle = '#cfeaff';
        q.fillRect(x, yc - 2, 1, 1);
        q.fillStyle = '#2f6fa8';
        q.fillRect(x, yc - 1, 1, 3);
        q.fillStyle = x % 5 === 0 ? '#9cd8ff' : '#1e4f7a';
        q.fillRect(x, yc, 1, 1);
        q.fillStyle = '#cfeaff';
        q.fillRect(x, yc + 2, 1, 1);
      }
  }
  if (boss || cata) {
    q.fillStyle = cata ? '#ef4444' : lay === 'hielo' ? '#e0f2fe' : '#ffd166';
    const bx = w - 8,
      byy = 3;
    [
      [1, 0],
      [0, 1],
      [1, 1],
      [2, 1],
      [1, 2],
      [0, 3],
      [2, 3],
    ].forEach(([a, b]) => q.fillRect(bx + a, byy + b, 1, 1));
  }
  const S = 3,
    b = document.createElement('canvas');
  b.width = w * S;
  b.height = h * S;
  const bq = b.getContext('2d');
  bq.imageSmoothingEnabled = false;
  bq.drawImage(c, 0, 0, w * S, h * S);
  return (MTH[k] = b.toDataURL());
}
