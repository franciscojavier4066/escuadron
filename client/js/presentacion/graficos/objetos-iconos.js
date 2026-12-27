import { ITEMS } from '../../dominio/objetos/catalogo.js';
import { iceRe } from './monstruos-sprites.js';
import { ICONOS_DE_MUNDO } from './objetos-mundos-iconos.js';
import { ICONOS_DE_PAREJA } from './parejas/iconos.js';
import { PXK, pCanvas, pD, pOut, pP, pR, pxGrid, tintG } from './pixel.js';

const ICO = {
  botas: '<path d="M8 3v11l-4 3v3h15v-3l-6-3V3z"/><path d="M2 8h4M1 11h5"/>',
  filo: '<path d="M21 3l-2 6-9 9-3-3 9-9z"/><path d="M5 14l5 5M3 21l3-3"/>',
  coraza: '<path d="M6 4l3 2h6l3-2 3 4-3 3v9H6v-9L3 8z"/><path d="M12 6v14M9 12h6"/>',
  capa: '<path d="M8 3h8l1 3-1 2 5 13H3L8 8 7 6z"/><path d="M12 8v13"/>',
  ojo: '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  vamp: '<path d="M3 5h18"/><path d="M6 5l2.5 13L11 5M13 5l2.5 13L18 5"/>',
  nucleo: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><circle cx="12" cy="12" r="3"/>',
  amuleto: '<path d="M7 2l5 7 5-7"/><path d="M12 9l5 6-5 7-5-7z"/>',
  corazon: '<path d="M12 20s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/><path d="M8 11h3l1-2 1 4 1-2h2"/>',
  corona: '<path d="M3 19h18"/><path d="M4 16L3 7l5 4 4-7 4 7 5-4-1 9z"/>',
};
const itemSvg0 = (it) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="${it.col}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${ICO[it.id] || '<circle cx="12" cy="12" r="6"/>'}</svg>`;
// monstruos
// iconos de variantes: forma base recoloreada + insignia de su estadística
const VPAL = {
  steel: ['#1e293b', '#475569', '#94a3b8', '#cbd5e1', '#f8fafc'],
  violet: ['#2e1065', '#5b21b6', '#8b5cf6', '#c4b5fd', '#f5f3ff'],
  teal: ['#042f2e', '#0f766e', '#14b8a6', '#5eead4', '#f0fdfa'],
  lime: ['#1a2e05', '#3f6212', '#84cc16', '#d9f99d', '#f7fee7'],
  orange: ['#431407', '#9a3412', '#f97316', '#fdba74', '#fff7ed'],
  cyan: ['#083344', '#0e7490', '#06b6d4', '#a5f3fc', '#ecfeff'],
  indigo: ['#1e1b4b', '#3730a3', '#6366f1', '#a5b4fc', '#eef2ff'],
  amber: ['#451a03', '#92400e', '#f59e0b', '#fcd34d', '#fffbeb'],
  rose: ['#4c0519', '#9f1239', '#e11d48', '#fda4af', '#fff1f2'],
  stone: ['#1c1917', '#44403c', '#78716c', '#d6d3d1', '#fafaf9'],
  sand: ['#2a1d0e', '#6b4f2a', '#b08b57', '#e7cfa3', '#fdf8ee'],
  gold: ['#422006', '#a16207', '#eab308', '#fde047', '#fefce8'],
  blue: ['#172554', '#1d4ed8', '#3b82f6', '#93c5fd', '#eff6ff'],
  dark: ['#0c0a09', '#292524', '#57534e', '#a8a29e', '#f5f5f4'],
  red: ['#2a0505', '#7f1d1d', '#b91c1c', '#f87171', '#fee2e2'],
};
function pShape(k) {
  const g = pxGrid(16);
  if (k === 'book') {
    pR(g, 3, 2, 12, 13, '#7c3aed');
    pR(g, 11, 2, 12, 13, '#4c1d95');
    pR(g, 3, 2, 3, 13, '#4c1d95');
    pR(g, 4, 12, 11, 13, '#f5f3ff');
    pR(g, 6, 5, 9, 8, '#facc15');
    pP(g, 7, 6, '#fff7c2');
    pP(g, 8, 7, '#a16207');
  }
  if (k === 'glove') {
    pR(g, 4, 6, 11, 12, '#d97706');
    pR(g, 10, 6, 11, 12, '#92400e');
    for (let x = 4; x <= 10; x += 2) pR(g, x, 2, x + 1, 5, '#f59e0b');
    pR(g, 2, 7, 3, 10, '#f59e0b');
    pR(g, 4, 12, 11, 14, '#78350f');
    pR(g, 5, 9, 10, 9, '#fcd34d');
  }
  if (k === 'axe') {
    pR(g, 4, 3, 5, 14, '#8b5a2b');
    pR(g, 5, 3, 5, 14, '#5c3a1a');
    pR(g, 6, 2, 10, 8, '#cbd5e1');
    pR(g, 9, 2, 11, 8, '#94a3b8');
    pR(g, 11, 1, 12, 9, '#e2e8f0');
    pP(g, 6, 5, '#f8fafc');
  }
  if (k === 'feather') {
    for (let i = 0; i < 11; i++) {
      pP(g, 3 + i, 13 - i, '#5c3a1a');
      const w = i > 2 && i < 10 ? 2 : 1;
      pR(g, 4 + i - w, 12 - i - w, 4 + i, 12 - i, '#6ee7b7');
      pP(g, 5 + i, 13 - i, '#34d399');
    }
    pP(g, 13, 2, '#ecfdf5');
  }
  if (k === 'ring') {
    pD(g, 8, 9, 4, '#facc15', '#a16207');
    pD(g, 8, 9, 2, null);
    pR(g, 6, 9, 10, 9, null);
    pD(g, 8, 4, 2, '#60a5fa', '#1d4ed8');
    pP(g, 7, 3, '#eff6ff');
  }
  if (k === 'staff') {
    pR(g, 7, 5, 8, 14, '#8b5a2b');
    pR(g, 8, 5, 8, 14, '#5c3a1a');
    pD(g, 8, 3, 2, '#38bdf8', '#0369a1');
    pP(g, 7, 2, '#e0f2fe');
    pR(g, 6, 6, 9, 6, '#fbbf24');
  }
  if (k === 'spear') {
    for (let i = 0; i < 10; i++) pP(g, 3 + i, 13 - i, i % 2 ? '#8b5a2b' : '#5c3a1a');
    pD(g, 12, 3, 1, '#e2e8f0', '#94a3b8');
    pP(g, 13, 2, '#ffffff');
    pP(g, 14, 1, '#e2e8f0');
    pR(g, 9, 6, 10, 6, '#ef4444');
  }
  if (k === 'hat') {
    pR(g, 2, 12, 13, 13, '#5b21b6');
    pR(g, 4, 9, 11, 11, '#6d28d9');
    pR(g, 5, 6, 10, 8, '#6d28d9');
    pR(g, 6, 3, 9, 5, '#7c3aed');
    pR(g, 8, 1, 10, 2, '#7c3aed');
    pP(g, 11, 1, '#7c3aed');
    pR(g, 4, 11, 11, 11, '#facc15');
    pP(g, 7, 7, '#fde68a');
    pP(g, 9, 4, '#fde68a');
  }
  if (k === 'belt') {
    pR(g, 1, 6, 14, 9, '#8b5a2b');
    pR(g, 1, 9, 14, 9, '#5c3a1a');
    pR(g, 6, 5, 9, 10, '#d7dee8');
    pR(g, 7, 6, 8, 9, '#1a1020');
    pP(g, 9, 7, '#94a3b8');
    for (const x of [2, 4, 11, 13]) pP(g, x, 7, '#5c3a1a');
  }
  if (k === 'hourglass') {
    pR(g, 3, 1, 12, 2, '#a16207');
    pR(g, 3, 13, 12, 14, '#a16207');
    for (let y = 3; y < 13; y++) {
      const w = Math.abs(y - 7.5) < 1 ? 1 : Math.round(Math.abs(y - 7.5) * 0.8) + 1;
      pR(g, 8 - w, y, 7 + w, y, '#bae6fd');
    }
    pR(g, 6, 10, 9, 12, '#fde047');
    pP(g, 7, 8, '#fde047');
    pR(g, 6, 4, 9, 4, '#fde047');
  }
  return pOut(g);
}
function badge(g, k) {
  const B = {
    sh: [
      [1, 0],
      [2, 0],
      [3, 0],
      [0, 1],
      [1, 1],
      [2, 1],
      [3, 1],
      [4, 1],
      [0, 2],
      [1, 2],
      [2, 2],
      [3, 2],
      [4, 2],
      [1, 3],
      [2, 3],
      [3, 3],
      [2, 4],
    ],
    st: [
      [2, 0],
      [1, 1],
      [2, 1],
      [3, 1],
      [0, 2],
      [1, 2],
      [2, 2],
      [3, 2],
      [4, 2],
      [1, 3],
      [2, 3],
      [3, 3],
      [2, 4],
    ],
    cd: [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
      [4, 0],
      [1, 1],
      [3, 1],
      [2, 2],
      [1, 3],
      [2, 3],
      [3, 3],
      [0, 4],
      [1, 4],
      [2, 4],
      [3, 4],
      [4, 4],
    ],
    wg: [
      [0, 1],
      [1, 0],
      [1, 1],
      [2, 1],
      [2, 2],
      [3, 1],
      [3, 2],
      [3, 3],
      [4, 2],
      [4, 3],
      [4, 4],
    ],
    bo: [
      [3, 0],
      [2, 1],
      [3, 1],
      [1, 2],
      [2, 2],
      [3, 2],
      [2, 3],
      [1, 4],
    ],
    or: [
      [1, 0],
      [2, 0],
      [3, 0],
      [0, 1],
      [1, 1],
      [2, 1],
      [3, 1],
      [4, 1],
      [0, 2],
      [1, 2],
      [2, 2],
      [3, 2],
      [4, 2],
      [0, 3],
      [1, 3],
      [2, 3],
      [3, 3],
      [4, 3],
      [1, 4],
      [2, 4],
      [3, 4],
    ],
    pn: [
      [4, 0],
      [3, 1],
      [4, 1],
      [2, 2],
      [3, 2],
      [1, 3],
      [0, 4],
    ],
    ht: [
      [0, 0],
      [1, 0],
      [3, 0],
      [4, 0],
      [0, 1],
      [1, 1],
      [2, 1],
      [3, 1],
      [4, 1],
      [1, 2],
      [2, 2],
      [3, 2],
      [2, 3],
    ],
    dr: [
      [2, 0],
      [1, 1],
      [2, 1],
      [3, 1],
      [0, 2],
      [1, 2],
      [2, 2],
      [3, 2],
      [4, 2],
      [1, 3],
      [2, 3],
      [3, 3],
    ],
  };
  const C = {
      sh: '#cbd5e1',
      st: '#e879f9',
      cd: '#5eead4',
      wg: '#ecfccb',
      bo: '#fde047',
      or: '#a78bfa',
      pn: '#f87171',
      ht: '#f43f5e',
      dr: '#e11d48',
    }[k],
    o = [11, 11];
  for (const [x, y] of B[k])
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const X = o[0] + x + dx,
        Y = o[1] + y + dy;
      if (X < 16 && Y < 16 && g[Y] && !B[k].some(([a, b]) => a === x + dx && b === y + dy)) g[Y][X] = PXK;
    }
  for (const [x, y] of B[k]) if (o[1] + y < 16 && o[0] + x < 16) g[o[1] + y][o[0] + x] = C;
  return g;
}
const VICO = {
  botasg: ['botas', 'steel', 'sh'],
  botasm: ['botas', 'violet', 'st'],
  botash: ['botas', 'teal', 'cd'],
  botasv: ['botas', 'lime', 'wg'],
  botasa: ['botas', 'orange', 'bo'],
  varita: ['#staff', 'cyan', 'or'],
  daga: ['filo', 'indigo', 'pn'],
  guantes: ['#glove', 0, 'bo'],
  malla: ['coraza', 'steel', 'ht'],
  tomo: ['#book', 0, 'or'],
  hacha: ['#axe', 0, 'pn'],
  pluma: ['#feather', 0, 'bo'],
  lente: ['ojo', 'violet', 'st'],
  capav: ['capa', 'sand', 'wg'],
  grimorio: ['#book', 'rose', 'dr'],
  anillo: ['#ring', 0, 'cd'],
  punos: ['#glove', 'gold', 'bo'],
  orbe: ['nucleo', 'violet', 'or'],
  serrada: ['filo', 'stone', 'pn'],
  egida: ['descudo', 'violet', 'st'],
  cetro: ['#staff', 'violet', 'st'],
  lanza: ['#spear', 0, 'pn'],
  talisman: ['#ring', 'lime', 'wg'],
  baston: ['#staff', 'gold', 'or'],
  espadon: ['despada', 'dark', 'pn'],
  muralla: ['coraza', 'stone', 'ht'],
  sombrero: ['#hat', 0, 'st'],
  eclipse: ['filo', 'gold', 'bo'],
  reliquia: ['#hourglass', 0, 'cd'],
  cintog: ['#belt', 0, 'pn'],
  cintoa: ['#belt', 'violet', 'or'],
  cintot: ['#belt', 'stone', 'sh'],
  anillof: ['#ring', 'red', 'pn'],
  anillos: ['#ring', 'violet', 'st'],
  anillov: ['#ring', 'lime', 'ht'],
};
function pVar(id) {
  const [b, t, bd] = VICO[id];
  let g = b[0] === '#' ? pShape(b.slice(1)) : pItem0(b);
  if (t) g = tintG(g, VPAL[t]);
  return badge(
    g.map((r) => r.slice()),
    bd,
  );
}
function pItem(id) {
  if (VICO[id]) return pVar(id);
  const dibujar = ICONOS_DE_MUNDO[id] ?? ICONOS_DE_PAREJA[id];
  if (dibujar) {
    const g = pxGrid(16);
    dibujar(g);
    return pOut(g);
  }
  return pItem0(id);
}
function pItem0(id) {
  if (/^h(casco|armadura|botas|capa|cinto|guantes|anillo|amuleto|orbe|maza|escudo|espada|baculo|ballesta)$/.test(id))
    return iceRe(pItem0('d' + id.slice(1)));
  const g = pxGrid(16);
  if (id === 'botas') {
    pR(g, 4, 3, 8, 10, '#8b6b4a');
    pR(g, 8, 3, 8, 10, '#5c4630');
    pR(g, 4, 10, 12, 12, '#8b6b4a');
    pR(g, 10, 10, 12, 12, '#5c4630');
    pR(g, 3, 13, 12, 13, '#2a1d14');
    pR(g, 4, 5, 8, 5, '#9aa3b5');
    pP(g, 13, 12, '#38bdf8');
    pP(g, 14, 11, '#7dd3fc');
    pP(g, 2, 12, '#38bdf8');
  }
  if (id === 'filo') {
    for (let i = 0; i < 9; i++) {
      pP(g, 4 + i, 11 - i, i % 2 ? '#ff8a8a' : '#ffd0d0');
      pP(g, 5 + i, 11 - i, '#ff4d4d');
    }
    pR(g, 2, 10, 6, 10, '#ffd166');
    pR(g, 4, 8, 4, 12, '#ffd166');
    pR(g, 2, 12, 3, 13, '#5c3a1a');
    pP(g, 1, 14, '#5c3a1a');
  }
  if (id === 'coraza') {
    pR(g, 3, 3, 12, 12, '#8fb3ff');
    pR(g, 10, 3, 12, 12, '#5b7bd5');
    pR(g, 2, 3, 4, 5, '#c7d7ff');
    pR(g, 11, 3, 13, 5, '#5b7bd5');
    pR(g, 6, 3, 9, 4, null);
    pR(g, 7, 6, 8, 11, '#c7d7ff');
    pR(g, 4, 13, 11, 13, '#5b7bd5');
  }
  if (id === 'capa') {
    for (let y = 2; y < 14; y++) {
      const w = 2 + ((y - 2) >> 1);
      pR(g, 8 - w, y, 7 + w, y, y < 4 ? '#ddd6fe' : '#7c3aed');
    }
    pR(g, 6, 2, 9, 3, '#ddd6fe');
    pR(g, 9, 5, 13, 13, '#4c1d95');
    pP(g, 7, 4, '#ffd166');
    for (const [x, y] of [
      [5, 8],
      [9, 10],
      [6, 12],
    ])
      pP(g, x, y, '#c4b5fd');
  }
  if (id === 'ojo') {
    pR(g, 3, 6, 12, 9, '#e8fffb');
    pR(g, 2, 7, 13, 8, '#e8fffb');
    pR(g, 6, 5, 9, 10, '#e8fffb');
    pD(g, 8, 7, 2, '#14b8a6');
    pR(g, 7, 7, 8, 8, '#062a26');
    pP(g, 9, 6, '#fff');
    pR(g, 3, 4, 6, 4, '#5eead4');
    pR(g, 9, 11, 12, 11, '#5eead4');
  }
  if (id === 'vamp') {
    for (let y = 2; y < 14; y++) {
      const w = Math.max(0, 3 - ((y - 2) >> 2));
      pR(g, 8 - w, y, 8 + w - 1, y, '#f1f5f9');
      pP(g, 8 + w - 1, y, '#cbd5e1');
    }
    pR(g, 5, 2, 10, 3, '#f43f5e');
    pP(g, 7, 13, '#f43f5e');
    pP(g, 7, 14, '#be123c');
  }
  if (id === 'nucleo') {
    pD(g, 8, 8, 5, '#0ea5e9', '#0369a1');
    pD(g, 8, 8, 3, '#38bdf8');
    pD(g, 8, 8, 1, '#e0f2fe');
    pP(g, 8, 1, '#7dd3fc');
    pP(g, 8, 14, '#7dd3fc');
    pP(g, 1, 8, '#7dd3fc');
    pP(g, 14, 8, '#7dd3fc');
  }
  if (id === 'amuleto') {
    for (let x = 3; x < 13; x++) pP(g, x, Math.round(2 + Math.abs(x - 7.5) * -0.4 + 2), '#ffd166');
    pR(g, 7, 5, 8, 6, '#ffd166');
    for (let y = 7; y < 14; y++) {
      const w = y < 10 ? y - 6 : 13 - y;
      pR(g, 8 - w, y, 7 + w, y, '#ff4fd8');
    }
    pR(g, 7, 9, 8, 10, '#ffd0f5');
    pP(g, 9, 8, '#b0128f');
  }
  if (id === 'corazon') {
    pR(g, 3, 4, 6, 9, '#ff9f43');
    pR(g, 9, 4, 12, 9, '#ff9f43');
    pR(g, 2, 5, 13, 8, '#ff9f43');
    pR(g, 4, 9, 11, 10, '#ff9f43');
    pR(g, 5, 11, 10, 11, '#ff9f43');
    pR(g, 6, 12, 9, 12, '#e8730c');
    pR(g, 7, 13, 8, 13, '#e8730c');
    pR(g, 11, 5, 13, 9, '#e8730c');
    pR(g, 4, 5, 5, 6, '#ffd3a8');
    pR(g, 7, 7, 8, 10, '#7c2d12');
    pP(g, 6, 8, '#7c2d12');
  }
  if (id === 'corona') {
    pR(g, 2, 7, 13, 12, '#ffe066');
    pR(g, 2, 12, 13, 12, '#d4a017');
    for (const x of [2, 7, 13]) {
      pR(g, x, 4, x + (x === 13 ? 0 : 1), 7, '#ffe066');
      pP(g, x, 3, '#fff7c2');
    }
    pR(g, 4, 6, 5, 7, '#ffe066');
    pR(g, 10, 6, 11, 7, '#ffe066');
    pP(g, 5, 9, '#ff4d4d');
    pP(g, 8, 9, '#38bdf8');
    pP(g, 11, 9, '#4ade80');
  }
  const RD = '#dc2626',
    RK = '#7f1d1d',
    RL = '#f87171',
    GD = '#fbbf24';
  if (id === 'dguantes') {
    pR(g, 4, 6, 11, 12, RD);
    pR(g, 10, 6, 11, 12, RK);
    for (let x = 4; x <= 10; x += 2) {
      pR(g, x, 3, x + 1, 5, RD);
      pP(g, x, 2, '#fde68a');
    }
    pR(g, 2, 7, 3, 10, RD);
    pR(g, 4, 12, 11, 14, RK);
    pR(g, 5, 9, 10, 9, GD);
  }
  if (id === 'damuleto') {
    pR(g, 7, 1, 8, 4, GD);
    pR(g, 5, 2, 6, 3, GD);
    pR(g, 9, 2, 10, 3, GD);
    pD(g, 8, 9, 4, RD, RK);
    pD(g, 8, 9, 2, '#f97316');
    pP(g, 8, 9, '#fde047');
    pP(g, 7, 8, '#fff7c2');
  }
  if (id === 'dorbe') {
    pD(g, 8, 7, 5, RK);
    pD(g, 8, 7, 4, RD, RK);
    pD(g, 8, 7, 2, '#f97316', '#c2410c');
    pP(g, 8, 7, '#fde047');
    pP(g, 6, 5, '#fee2e2');
    pR(g, 5, 12, 10, 13, GD);
    pR(g, 6, 14, 9, 14, RK);
  }
  if (id === 'dmaza') {
    pR(g, 3, 10, 4, 14, RK);
    for (let i = 0; i < 6; i++) pP(g, 4 + i, 10 - i, i % 2 ? '#7c2d12' : '#451a03');
    pD(g, 11, 4, 3, RD, RK);
    pP(g, 11, 4, GD);
    for (const [x, y] of [
      [11, 0],
      [15, 4],
      [7, 4],
      [11, 8],
    ])
      pP(g, x, y, '#fde68a');
  }
  if (id === 'dcapa') {
    for (let y = 2; y < 14; y++) {
      const w = 2 + ((y - 2) >> 1);
      pR(g, 8 - w, y, 7 + w, y, y < 4 ? RL : RD);
      pP(g, 7 + w, y, RK);
    }
    for (const x of [3, 6, 9, 12]) pR(g, x, 9, x, 13, RK);
    pR(g, 6, 2, 9, 3, GD);
    pP(g, 7, 4, '#fde047');
  }
  if (id === 'dcinto') {
    pR(g, 1, 6, 14, 9, RD);
    pR(g, 1, 9, 14, 9, RK);
    pR(g, 6, 5, 9, 10, GD);
    pR(g, 7, 6, 8, 9, '#1a0505');
    pP(g, 7, 7, '#fde047');
    for (const x of [2, 4, 11, 13]) pP(g, x, 7, RL);
  }
  if (id === 'danillo') {
    pD(g, 8, 10, 4, GD, '#a16207');
    pD(g, 8, 10, 2, null);
    pR(g, 6, 10, 10, 10, null);
    pD(g, 8, 4, 2, RD, RK);
    pP(g, 7, 3, '#fde68a');
    pP(g, 8, 4, '#fde047');
  }
  if (id === 'dcasco') {
    pR(g, 4, 4, 11, 11, RD);
    pR(g, 10, 4, 11, 11, RK);
    pR(g, 5, 3, 10, 3, RL);
    pR(g, 5, 7, 10, 8, '#1a0505');
    pP(g, 6, 7, GD);
    pP(g, 9, 7, GD);
    for (const [x, y] of [
      [3, 2],
      [2, 1],
      [12, 2],
      [13, 1],
      [4, 3],
      [11, 3],
    ])
      pP(g, x, y, '#fde68a');
    pR(g, 7, 9, 8, 12, RK);
    pR(g, 4, 12, 11, 12, RK);
  }
  if (id === 'darmadura') {
    pR(g, 3, 3, 12, 13, RD);
    pR(g, 10, 3, 12, 13, RK);
    pR(g, 2, 3, 4, 5, RL);
    pR(g, 11, 3, 13, 5, RK);
    pR(g, 6, 3, 9, 4, null);
    for (let y = 6; y < 13; y += 2) for (let x = 4 + (y % 4 ? 1 : 0); x < 11; x += 2) pP(g, x, y, RL);
    pR(g, 7, 9, 8, 10, GD);
  }
  if (id === 'dbotas') {
    pR(g, 4, 3, 8, 10, RD);
    pR(g, 8, 3, 8, 10, RK);
    pR(g, 4, 10, 12, 12, RD);
    pR(g, 10, 10, 12, 12, RK);
    pR(g, 3, 13, 12, 13, '#2a0505');
    pR(g, 4, 4, 8, 4, GD);
    pP(g, 5, 7, RL);
    pP(g, 7, 8, RL);
    pP(g, 12, 11, '#fde68a');
  }
  if (id === 'descudo') {
    for (let y = 2; y < 14; y++) {
      const w = y < 9 ? 5 : Math.max(0, 13 - y);
      pR(g, 8 - w, y, 7 + w, y, RD);
      pP(g, 7 + w, y, RK);
    }
    pR(g, 3, 2, 12, 2, GD);
    pD(g, 8, 7, 2, '#fde047', '#f97316');
    pP(g, 8, 7, '#1a0505');
    pR(g, 7, 11, 8, 12, RK);
  }
  if (id === 'despada') {
    for (let i = 0; i < 9; i++) {
      pP(g, 4 + i, 11 - i, i % 2 ? RL : '#fee2e2');
      pP(g, 5 + i, 11 - i, RD);
    }
    pR(g, 2, 10, 6, 10, GD);
    pR(g, 4, 8, 4, 12, GD);
    pR(g, 2, 12, 3, 13, RK);
    pP(g, 1, 14, RK);
    pP(g, 13, 2, '#fde68a');
  }
  if (id === 'dbaculo') {
    pR(g, 7, 5, 8, 14, '#7c2d12');
    pR(g, 8, 5, 8, 14, '#451a03');
    pD(g, 8, 3, 2, '#f97316', '#c2410c');
    pP(g, 8, 3, '#fde047');
    pP(g, 7, 2, '#fff7c2');
    pP(g, 5, 1, '#fb923c');
    pP(g, 11, 2, '#fb923c');
    pR(g, 6, 6, 9, 6, GD);
  }
  if (id === 'dballesta') {
    pR(g, 2, 8, 13, 8, '#7c2d12');
    pR(g, 2, 9, 6, 9, '#451a03');
    for (let y = 3; y < 14; y++) {
      const x = 10 + Math.round(Math.abs(y - 8) * 0.45);
      pP(g, x, y, RD);
    }
    pR(g, 9, 3, 9, 13, '#fde68a');
    pR(g, 11, 7, 14, 8, '#e5e7eb');
    pP(g, 14, 7, RL);
    pP(g, 10, 8, GD);
  }
  return pOut(g);
}
const IPX = {};
try {
  for (const it of ITEMS) IPX[it.id] = pCanvas(pItem(it.id)).toDataURL();
} catch (e) {
  console.error(e);
}
export const itemSvg = (it, sz = 28) =>
  IPX[it.id]
    ? `<img src="${IPX[it.id]}" width="${sz}" height="${sz}" alt="" style="image-rendering:pixelated;flex:none">`
    : itemSvg0(it);
export const IIMG = {};
for (const id in IPX) {
  const im = new Image();
  im.src = IPX[id];
  IIMG[id] = im;
}
