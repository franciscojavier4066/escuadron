import { PXK, pCanvas, pD, pOut, pP, pR, pxGrid } from './pixel.js';

function abyRe(g) {
  const P = ['#1a0510', '#4c0519', '#9f1239', '#e11d48', '#fda4af'];
  return g.map((r) =>
    r.map((v) => {
      if (!v || v === PXK) return v;
      const n = parseInt(v.slice(1, 7), 16),
        l = (((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255;
      return P[l < 0.18 ? 0 : l < 0.32 ? 1 : l < 0.5 ? 2 : l < 0.72 ? 3 : 4];
    }),
  );
}
function pObel(f) {
  const g = pxGrid(32),
    A = '#3b0764',
    B = '#6b21a8',
    C = '#a855f7',
    E = f ? '#f0abfc' : '#d946ef';
  pR(g, 10, 27, 21, 30, '#1f1029');
  pR(g, 12, 6, 19, 27, B);
  pR(g, 12, 6, 13, 27, A);
  pR(g, 18, 6, 19, 27, '#4c1d95');
  pR(g, 13, 2, 18, 6, C);
  pP(g, 15, 1, C);
  pP(g, 16, 1, C);
  pR(g, 15, 10, 16, 22, E);
  pP(g, 14, 14, E);
  pP(g, 17, 18, E);
  pP(g, 14, 20, E);
  for (const [x, y] of [
    [8, 8],
    [23, 12],
    [7, 20],
    [24, 22],
  ])
    pP(g, x, y + (f ? -1 : 0), E);
  return pOut(g);
}
function pSeal(f) {
  const g = pxGrid(32),
    R0 = '#701a75',
    R1 = '#a21caf',
    R2 = f ? '#fdf4ff' : '#f0abfc';
  pD(g, 16, 17, 11, '#2e1065', '#1e0b3a');
  pD(g, 16, 17, 9, R0);
  pD(g, 16, 17, 7, '#3b0764');
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * 6.283 + (f ? 0.2 : 0);
    pP(g, 16 + Math.round(Math.cos(a) * 8), 17 + Math.round(Math.sin(a) * 8), R2);
  }
  pR(g, 15, 11, 16, 23, R1);
  pR(g, 10, 16, 21, 17, R1);
  pD(g, 16, 17, 2, R2);
  return pOut(g);
}
export function iceRe(g) {
  const P = ['#0b2340', '#1e4f7a', '#3b82c4', '#7dd3fc', '#e0f2fe'];
  return g.map((r) =>
    r.map((v) => {
      if (!v || v === PXK) return v;
      const n = parseInt(v.slice(1, 7), 16),
        l = (((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255;
      return P[l < 0.18 ? 0 : l < 0.32 ? 1 : l < 0.5 ? 2 : l < 0.72 ? 3 : 4];
    }),
  );
}
function pMon(t, f) {
  let g;
  if (t === 'Y') {
    g = pxGrid(48);
    const SK = '#7fa8c9',
      SD = '#4d7396',
      SL = '#a9cbe4',
      FU = '#eef6ff',
      FD = '#b9d3ea',
      TU = '#fff4d6',
      CL = '#5b3a24',
      IC = '#7dd3fc',
      IL = '#e0f2fe',
      ID = '#2f6fa8',
      EY = '#22d3ee';
    const up = f === 1 ? -1 : 0,
      sw = f === 2;
    // piernas
    for (const s2 of [-1, 1]) {
      pR(g, 24 + s2 * 6 - 3, 38, 24 + s2 * 6 + 3, 44, SD);
      pR(g, 24 + s2 * 6 - 3, 38, 24 + s2 * 6 + (s2 < 0 ? 1 : 3), 42, SK);
      pR(g, 24 + s2 * 6 - 4, 44, 24 + s2 * 6 + 4, 45, SD);
      for (const k of [-3, 0, 3]) pP(g, 24 + s2 * 6 + k, 46, TU);
    }
    // taparrabo
    pR(g, 17, 34, 31, 38, CL);
    pR(g, 19, 38, 22, 40, CL);
    pR(g, 26, 38, 29, 40, CL);
    pR(g, 17, 34, 31, 34, '#3b2416');
    // torso encorvado
    pD(g, 24, 26 + up, 11, SK, SD);
    pR(g, 18, 22 + up, 30, 32 + up, SK);
    pD(g, 21, 24 + up, 4, SL);
    pR(g, 20, 30 + up, 28, 33 + up, SL);
    // melena de pelo blanco sobre hombros
    for (let k = -13; k <= 13; k++) {
      const y = 16 + up + Math.round(Math.abs(k) * 0.35);
      pR(g, 24 + k, y, 24 + k, y + 4 + (k & 1 ? 1 : 0), Math.abs(k) > 9 ? FD : FU);
    }
    // brazo izquierdo (colgando, garra)
    pR(g, 9, 19 + up, 13, 33 + up, SK);
    pR(g, 9, 19 + up, 10, 33 + up, SD);
    pD(g, 11, 35 + up, 3, SK, SD);
    for (const k of [-2, 0, 2]) pP(g, 11 + k, 38 + up, TU);
    // brazo derecho con garrote
    if (sw) {
      pR(g, 34, 20, 39, 28, SK);
      pR(g, 38, 20, 39, 28, SD);
      pD(g, 40, 29, 3, SK, SD);
      for (let k = 0; k < 16; k++) {
        const x = 40 + Math.round(k * 0.15),
          y = 30 + k;
        pR(g, x - 2, y, x + 2, y, k % 3 ? IC : IL);
        pP(g, x + 2, y, ID);
      }
      pD(g, 42, 44, 4, IC, ID);
      pP(g, 40, 42, IL);
      pP(g, 45, 41, IL);
      pP(g, 38, 46, IL);
    } else {
      pR(g, 35, 19 + up, 39, 31 + up, SK);
      pR(g, 38, 19 + up, 39, 31 + up, SD);
      pD(g, 37, 33 + up, 3, SK, SD);
      for (let k = 0; k < 20; k++) {
        const x = 37 + Math.round(k * 0.35),
          y = 33 + up - k;
        pR(g, x - 1, y, x + 2, y, k % 3 ? IC : IL);
        pP(g, x + 2, y, ID);
      }
      const tx = 44,
        ty = 12 + up;
      pD(g, tx, ty, 4, IC, ID);
      pP(g, tx - 1, ty - 2, IL);
      pP(g, tx, ty - 5, IL);
      pP(g, tx + 3, ty - 4, '#ffffff');
      pP(g, tx - 4, ty - 3, '#ffffff');
      pP(g, tx + 5, ty, '#ffffff');
    }
    // cabeza baja, hacia adelante
    pD(g, 24, 15 + up, 6, SK, SD);
    pR(g, 19, 17 + up, 29, 20 + up, SK);
    pR(g, 20, 20 + up, 28, 21 + up, SD);
    // cejas, ojos
    pR(g, 20, 12 + up, 23, 12 + up, SD);
    pR(g, 25, 12 + up, 28, 12 + up, SD);
    pP(g, 21, 13 + up, EY);
    pP(g, 22, 13 + up, EY);
    pP(g, 26, 13 + up, EY);
    pP(g, 27, 13 + up, EY);
    // nariz y boca con colmillos de abajo
    pR(g, 23, 15 + up, 25, 16 + up, SD);
    pR(g, 21, 19 + up, 27, 19 + up, PXK);
    if (sw) pR(g, 22, 19, 26, 21, '#0b2340');
    pR(g, 20, 17 + up, 20, 19 + up, TU);
    pR(g, 28, 17 + up, 28, 19 + up, TU);
    pP(g, 20, 16 + up, TU);
    pP(g, 28, 16 + up, TU);
    // corona de carámbanos y orejas
    for (const [x, h2] of [
      [20, 3],
      [22, 4],
      [24, 5],
      [26, 4],
      [28, 3],
    ]) {
      pR(g, x, 9 + up - h2, x, 9 + up, x === 24 ? IL : IC);
      pP(g, x, 9 + up - h2, '#ffffff');
    }
    pR(g, 19, 9 + up, 29, 9 + up, ID);
    pR(g, 16, 13 + up, 17, 15 + up, SK);
    pR(g, 31, 13 + up, 32, 15 + up, SK);
    pP(g, 15, 13 + up, SK);
    pP(g, 33, 13 + up, SK);
    // escarcha en hombros
    for (const [x, y] of [
      [13, 17],
      [35, 17],
      [16, 15],
      [32, 15],
      [11, 20],
      [37, 20],
    ])
      pP(g, x, y + up, '#ffffff');
  }
  if (t === 'Y') return pOut(g);
  if (t === 'i') return iceRe(pMon('h', f));
  if (t === 'm') return abyRe(pMon('z', f));
  if (t === 'k') return abyRe(pMon('b', f));
  if (t === 'A') return abyRe(pMon('J', f ? 2 : 0));
  if (t === 'O') return pObel(f);
  if (t === 'Q') return pSeal(f);
  if (t === 'f') return iceRe(pMon('r', f));
  if (t === 'r') {
    g = pxGrid(18);
    const lg = f ? 1 : -1;
    for (const s of [-1, 1])
      for (let k = 0; k < 3; k++) {
        const y = 7 + k * 2 + (k === 1 ? lg : 0);
        pR(g, s < 0 ? 2 : 13, y, s < 0 ? 4 : 15, y, '#7f1d1d');
      }
    pD(g, 9, 9, 5, '#dc2626', '#991b1b');
    pR(g, 6, 6, 12, 6, '#ef4444');
    pP(g, 7, 8, '#fff');
    pP(g, 11, 8, '#fff');
    pP(g, 7, 9, PXK);
    pP(g, 11, 9, PXK);
    pP(g, 8, 15, '#fca5a5');
    pP(g, 10, 15, '#fca5a5');
  }
  if (t === 'e') {
    g = pxGrid(18);
    pD(g, 9, 11, 5, '#9333ea', '#6b21a8');
    pD(g, 9, 6, 3, '#a855f7');
    pR(g, 8, 4, 10, 4, '#3b0764');
    pP(g, 7, 10, '#fff');
    pP(g, 11, 10, '#fff');
    pP(g, 7, 10, PXK);
    pR(g, 4, 15, 14, 16, '#7e22ce');
    if (f) pP(g, 9, 2, '#4ade80');
    else pP(g, 10, 1, '#4ade80');
  }
  if (t === 'b') {
    g = pxGrid(26);
    pR(g, 7, 8, 18, 20, '#ea580c');
    pR(g, 15, 8, 18, 20, '#9a3412');
    pR(g, 9, 3, 16, 8, '#f97316');
    pR(g, 10, 5, 11, 5, '#fde047');
    pR(g, 14, 5, 15, 5, '#fde047');
    pR(g, 11, 7, 14, 7, '#7c2d12');
    pD(g, f ? 4 : 5, 14, 3, '#c2410c');
    pD(g, f ? 21 : 20, 14, 3, '#c2410c');
    pR(g, 8, 21, 11, 23, '#7c2d12');
    pR(g, 14, 21, 17, 23, '#7c2d12');
    pP(g, 10, 12, '#7c2d12');
    pP(g, 11, 13, '#7c2d12');
    pP(g, 13, 16, '#7c2d12');
  }
  if (t === 'h') {
    g = pxGrid(22);
    for (let y = 3; y <= 14; y++) {
      const w = Math.round((y - 3) * 0.55) + 1;
      pR(g, 11 - w, y, 11 + w, y, y < 6 ? '#0ea5e9' : '#0369a1');
    }
    pR(g, 8, 10, 14, 11, '#020617');
    pP(g, 9, 10, '#67e8f9');
    pP(g, 13, 10, '#67e8f9');
    for (let k = 0; k < 4; k++) {
      const x = 6 + k * 3,
        o = (k + (f ? 1 : 0)) % 2;
      pR(g, x, 15, x, 18 + o, '#0284c7');
      pP(g, x + (o ? 1 : -1), 19 + o, '#0284c7');
    }
    pD(g, 11, 1 + (f ? 0 : 1), 1, '#a5f3fc');
  }
  if (t === 'z') {
    g = pxGrid(16);
    const wy = f ? 2 : 4;
    pR(g, 1, wy, 6, wy + 2, '#f1f5f9cc');
    pR(g, 9, wy, 14, wy + 2, '#f1f5f9cc');
    pD(g, 8, 9, 3, '#facc15');
    pR(g, 5, 8, 11, 8, PXK);
    pR(g, 5, 10, 11, 10, PXK);
    pD(g, 8, 5, 2, '#a16207');
    pP(g, 7, 5, '#fff');
    pP(g, 9, 5, '#fff');
    pP(g, 8, 13, '#78350f');
    pP(g, 8, 14, '#78350f');
  }
  if (t === 'S') {
    g = pxGrid(34);
    for (const s of [-1, 1])
      for (let k = 0; k < 3; k++) {
        const y = 14 + k * 4 + ((k + (f ? 1 : 0)) % 2 ? 1 : -1),
          x0 = s < 0 ? 3 : 26;
        pR(g, x0, y, x0 + 5, y, '#9d174d');
        pP(g, s < 0 ? 2 : 31, y + 1, '#9d174d');
      }
    pD(g, 17, 17, 9, '#be185d', '#831843');
    pR(g, 10, 13, 24, 13, '#f472b6');
    pR(g, 16, 10, 18, 25, '#831843');
    for (const s of [-1, 1]) {
      pD(g, 17 + s * 13, 7, 4, '#db2777', '#9d174d');
      pR(g, 17 + s * 13 - (s < 0 ? 0 : 3), 4, 17 + s * 13 + (s < 0 ? 3 : 0), 5, null);
      pR(g, 17 + s * 9, 9, 17 + s * 10, 12, '#be185d');
    }
    pR(g, 14, 7, 14, 10, '#f9a8d4');
    pR(g, 20, 7, 20, 10, '#f9a8d4');
    pP(g, 14, 6, '#a3e635');
    pP(g, 20, 6, '#a3e635');
  }
  if (t === 'J') {
    g = pxGrid(42);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * 6.283 + (f ? 0.13 : 0);
      for (let d = 14; d < 20; d++)
        pP(g, Math.round(21 + Math.cos(a) * d), Math.round(21 + Math.sin(a) * d), d > 17 ? '#f97316' : '#c2410c');
    }
    pD(g, 21, 21, 15, '#2a1a24', '#1c1018');
    pD(g, 21, 21, 8, '#e8ecff', '#cbd5e1');
    pD(g, 21, 21, 4, f === 2 ? '#ff1f3d' : '#ff7a1a');
    pD(g, 21, 21, 1, '#060918');
    pR(g, 9, 9, 11, 11, '#44203a');
    pR(g, 31, 9, 33, 11, '#44203a');
    pP(g, 8, 7, '#e8ecff');
    pP(g, 34, 7, '#e8ecff');
  }
  if (t === 'P') {
    g = pxGrid(22);
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k - 2) * 0.5 + (f ? 0.06 : 0);
      for (let d = 2; d < 9; d++)
        pP(g, Math.round(11 + Math.cos(a) * d), Math.round(14 + Math.sin(a) * d), d > 5 ? '#22c55e' : '#15803d');
    }
    pR(g, 10, 14, 12, 20, '#166534');
    pR(g, 6, 20, 16, 20, '#3f2a14');
    pD(g, 11, 9, 3, '#f472b6', '#db2777');
    pD(g, 11, 9, 1, '#fde68a');
  }
  if (t === 'D') {
    g = pxGrid(48);
    const wu = f === 1 ? -4 : f === 2 ? 2 : 0,
      RD = '#b91c1c',
      RL = '#ef4444',
      RK = '#7f1d1d',
      BL = '#fca5a5';
    for (const s2 of [-1, 1]) {
      for (let k = 0; k < 14; k++) {
        const x0 = 24 + s2 * (8 + k),
          yt = 16 - Math.round(k * 0.55) + wu * (k / 14),
          yb = 24 + Math.round(k * 0.25);
        for (let y = yt; y <= yb; y++) pP(g, x0, y, y === yt ? RL : y > yb - 2 ? RK : '#991b1b');
      }
      for (const k of [4, 8, 12])
        pR(g, 24 + s2 * (8 + k), 24 + Math.round(k * 0.25) - 2, 24 + s2 * (8 + k), 26 + Math.round(k * 0.25), '#450a0a');
    }
    pD(g, 24, 26, 9, RD, RK);
    pR(g, 21, 22, 27, 33, BL);
    for (let y = 22; y < 34; y += 2) pR(g, 21, y, 27, y, '#f87171');
    for (let k = 0; k < 8; k++) pD(g, 24 + Math.round(Math.sin(k * 0.7) * 2), 35 + k, Math.max(1, 4 - k / 2), RD);
    pP(g, 24, 44, RL);
    pP(g, 23, 45, RL);
    pP(g, 25, 45, RL);
    pD(g, 24, 13, 6, RD, RK);
    pR(g, 21, 6, 27, 10, RD);
    pR(g, 22, 4, 26, 6, RL);
    pP(g, 20, 5, '#fde68a');
    pP(g, 19, 4, '#fde68a');
    pP(g, 28, 5, '#fde68a');
    pP(g, 29, 4, '#fde68a');
    pR(g, 21, 11, 22, 12, '#facc15');
    pR(g, 26, 11, 27, 12, '#facc15');
    pP(g, 22, 12, PXK);
    pP(g, 26, 12, PXK);
    pR(g, 23, 16, 25, 17, '#450a0a');
    if (f === 2) {
      pR(g, 22, 18, 26, 20, '#fde047');
      pP(g, 24, 21, '#f97316');
    }
    for (const s2 of [-1, 1]) {
      pR(g, 24 + s2 * 7 - 1, 30, 24 + s2 * 7 + 1, 34, RK);
      pP(g, 24 + s2 * 8, 35, '#fde68a');
    }
  }
  if (t === 'w') {
    g = pxGrid(20);
    const wu = f ? -2 : 0;
    for (const s2 of [-1, 1])
      for (let k = 0; k < 5; k++) pR(g, 10 + s2 * (3 + k), 6 + wu + Math.round(k * 0.4), 10 + s2 * (3 + k), 10, '#fb923c');
    pD(g, 10, 11, 4, '#f97316', '#c2410c');
    pR(g, 8, 9, 12, 14, '#fed7aa');
    pD(g, 10, 5, 3, '#f97316', '#c2410c');
    pP(g, 9, 5, '#fde047');
    pP(g, 11, 5, '#fde047');
    pP(g, 9, 2, '#fde68a');
    pP(g, 11, 2, '#fde68a');
    pR(g, 10, 15, 10, 18, '#c2410c');
    pP(g, 11, 18, '#c2410c');
  }
  return g ? pOut(g) : null;
}
export const MSPR = {};
export function buildMonSprites() {
  for (const t of ['r', 'e', 'b', 'h', 'z', 'S', 'J', 'P', 'D', 'w', 'Y', 'i', 'f', 'm', 'k', 'O', 'Q', 'A']) {
    MSPR[t] =
      t === 'D' || t === 'Y'
        ? [pCanvas(pMon(t, 0)), pCanvas(pMon(t, 1)), pCanvas(pMon(t, 2))]
        : [pCanvas(pMon(t, 0)), pCanvas(pMon(t, 1))];
    if (t === 'J') MSPR.J2 = [pCanvas(pMon(t, 2)), pCanvas(pMon(t, 2))];
  }
}
const MIMG = {};
export function monImg(t) {
  if (MIMG[t] != null) return MIMG[t];
  try {
    const c = MSPR[t] && MSPR[t][0];
    MIMG[t] = c && c.toDataURL ? c.toDataURL() : '';
  } catch (e) {
    MIMG[t] = '';
  }
  return MIMG[t];
}
