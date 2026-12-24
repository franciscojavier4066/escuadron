import { PGOLD, PMET, PMETS, PSK, PSKS, PWOOD, PWOODS, PXK, pCanvas, pD, pOut, pP, pR, pxGrid } from './pixel.js';
import { cx } from '../partida/lienzo.js';

const HSPEC = {
  luchador: { c: '#b91c1c', cs: '#7f1d1d', hair: '#6b3f1d', head: 'beard', w: 'axe', armor: '#9ca3af' },
  kael: { c: '#1f2937', cs: '#111827', hair: '#dc2626', head: 'spiky', w: 'sword', arm: '#f1c27d', cape: '#7f1d1d' },
  tanque: {
    c: '#2563eb',
    cs: '#1e3a8a',
    hair: '#000',
    head: 'helm',
    helm: '#cbd5e1',
    helms: '#64748b',
    w: 'shield',
    sh: '#e2e8f0',
    shs: '#94a3b8',
    armor: '#cbd5e1',
    arm: '#94a3b8',
  },
  gorrak: {
    c: '#57534e',
    cs: '#3f3a36',
    hair: '#000',
    head: 'horns',
    helm: '#78716c',
    helms: '#44403c',
    w: 'rock',
    armor: '#a8a29e',
    arm: '#a8a29e',
  },
  soporte: { c: '#f8fafc', cs: '#cbd5e1', hair: '#fde68a', head: 'long', w: 'staff', robe: 1, belt: '#16a34a' },
  tempo: { c: '#6d28d9', cs: '#4c1d95', hair: '#000', head: 'hood', hood: '#4c1d95', w: 'clock', robe: 1, belt: '#ffd166' },
  tirador: { c: '#15803d', cs: '#14532d', hair: '#facc15', head: 'pony', w: 'rifle', pants: '#44403c' },
  sable: { c: '#3f3f46', cs: '#27272a', hair: '#111827', head: 'hat', w: 'sniper', cape: '#57534e', pants: '#292524' },
  mago: {
    c: '#c2410c',
    cs: '#7c2d12',
    hair: '#fef3c7',
    head: 'wizard',
    hat: '#9a3412',
    hats: '#7c2d12',
    w: 'fstaff',
    robe: 1,
    belt: '#facc15',
  },
  voltra: {
    c: '#1e3a8a',
    cs: '#172554',
    hair: '#e0f2fe',
    head: 'storm',
    w: 'bolt',
    pants: '#1e293b',
    boots: '#0f172a',
    cape: '#38bdf8',
    belt: '#facc15',
  },
};
function pHero(h, f) {
  const g = pxGrid(28),
    legs = [
      [10, 18, 12, 22],
      [14, 18, 16, 22],
    ],
    feet = [
      [10, 23, 12, 23],
      [14, 23, 16, 23],
    ];
  if (f.leg === 1) {
    legs[0] = [10, 17, 12, 21];
    feet[0] = [10, 22, 12, 22];
  }
  if (f.leg === 2) {
    legs[1] = [14, 17, 16, 21];
    feet[1] = [14, 22, 16, 22];
  }
  if (!h.robe) {
    legs.forEach((l) => pR(g, ...l, h.pants || '#3b3355'));
    feet.forEach((q) => pR(g, ...q, h.boots || '#2a1d14'));
  } else {
    pR(g, 10, 23, 12, 23, '#2a1d14');
    pR(g, 14, 23, 16, 23, '#2a1d14');
  }
  pR(g, 9, 9, 17, 17, h.c);
  pR(g, 17, 9, 17, 17, h.cs);
  if (h.robe) {
    pR(g, 9, 17, 17, 22 + (f.leg ? 0 : 0), h.c);
    pR(g, 17, 17, 17, 22, h.cs);
    pR(g, 13, 10, 13, 22, h.cs);
    if (f.leg === 1) pP(g, 9, 22, null);
    if (f.leg === 2) pP(g, 17, 22, null);
  }
  if (h.armor) {
    pR(g, 9, 9, 17, 10, h.armor);
    pP(g, 9, 11, h.armor);
    pP(g, 17, 11, h.armor);
  }
  pR(g, 9, 15, 17, 15, h.belt || '#5c3a1a');
  pP(g, 13, 15, PGOLD);
  const ac = h.arm || h.c;
  pR(g, 8, 10, 8, 15, ac);
  pR(g, 18, 10, 18, 15, ac);
  pP(g, 8, 16, PSK);
  pP(g, 18, 16, PSK);
  pR(g, 10, 2, 16, 8, h.hair);
  pR(g, 11, 4, 15, 8, PSK);
  pR(g, 15, 4, 15, 8, PSKS);
  pP(g, 12, 6, PXK);
  pP(g, 14, 6, PXK);
  const hd = h.head;
  if (hd === 'beard') {
    pR(g, 11, 7, 15, 8, h.hair);
    pP(g, 13, 7, PSKS);
  }
  if (hd === 'spiky') {
    for (let x = 10; x <= 16; x += 2) pP(g, x, 1, h.hair);
    pP(g, 12, 6, '#b91c1c');
  }
  if (hd === 'helm' || hd === 'horns') {
    pR(g, 10, 2, 16, 8, h.helm);
    pR(g, 11, 6, 15, 6, PXK);
    pR(g, 16, 2, 16, 8, h.helms);
    pR(g, 13, 2, 13, 4, h.helms);
    if (hd === 'horns') {
      pP(g, 9, 3, PMET);
      pP(g, 9, 2, PMET);
      pP(g, 8, 1, PMET);
      pP(g, 17, 3, PMET);
      pP(g, 17, 2, PMET);
      pP(g, 18, 1, PMET);
    }
  }
  if (hd === 'long') {
    pR(g, 10, 4, 10, 10, h.hair);
    pR(g, 16, 4, 16, 10, h.hair);
    pR(g, 11, 4, 15, 4, h.hair);
  }
  if (hd === 'hood') {
    pR(g, 9, 2, 17, 9, h.hood);
    pR(g, 11, 4, 15, 8, PSKS);
    pR(g, 11, 4, 15, 4, '#1e1030');
    pP(g, 12, 6, '#a78bfa');
    pP(g, 14, 6, '#a78bfa');
  }
  if (hd === 'pony') {
    pR(g, 17, 4, 17, 8, h.hair);
    pR(g, 10, 4, 16, 4, '#ef4444');
  }
  if (hd === 'hat') {
    pR(g, 8, 4, 18, 4, '#2b2118');
    pR(g, 10, 1, 16, 3, '#2b2118');
    pR(g, 10, 3, 16, 3, '#b91c1c');
    pR(g, 11, 8, 15, 8, '#6b7280');
  }
  if (hd === 'wizard') {
    pR(g, 11, 7, 15, 8, h.hair);
    pP(g, 13, 8, PSKS);
    pR(g, 7, 3, 19, 3, h.hat);
    pR(g, 9, 2, 17, 2, h.hat);
    pR(g, 10, 1, 16, 1, h.hat);
    pR(g, 11, 0, 15, 0, h.hat);
    pR(g, 17, 2, 17, 2, h.hats);
    pR(g, 16, 1, 16, 1, h.hats);
    pR(g, 9, 2, 17, 2, '#facc15');
    pP(g, 13, 0, '#ffd166');
    pP(g, 12, 0, '#ff7a1a');
    pP(g, 14, 0, '#ff7a1a');
  }
  if (hd === 'storm') {
    for (let x = 10; x <= 16; x += 2) {
      pP(g, x, 1, h.hair);
      pP(g, x + 1, 0, h.hair);
    }
    pR(g, 10, 2, 16, 3, h.hair);
    pR(g, 11, 5, 15, 5, '#facc15');
    pP(g, 12, 5, '#38bdf8');
    pP(g, 14, 5, '#38bdf8');
    pP(g, 13, 8, PSKS);
  }
  if (h.cape) {
    for (let y = 9; y < 23; y++) pP(g, 8 - (y > 11 ? 1 : 0), y, h.cape);
    pR(g, 7, 11, 7, 22, h.cape);
  }
  if (!f.noW) {
    const hx = 18 + (f.dx || 0),
      hy = 16 + (f.dy || 0),
      L = 12,
      w = h.w;
    if (w === 'axe') {
      pR(g, hx + 1, hy - L, hx + 1, hy + 1, PWOOD);
      pR(g, hx + 2, hy - L, hx + 4, hy - L + 3, PMET);
      pR(g, hx + 4, hy - L, hx + 4, hy - L + 3, PMETS);
      pP(g, hx + 2, hy - L + 4, PMETS);
    }
    if (w === 'sword') {
      for (let i = 0; i <= L; i++) pP(g, hx + 1 + (i >> 1), hy - 1 - i, i % 3 ? PMET : PMETS);
      pR(g, hx, hy - 1, hx + 2, hy - 1, PGOLD);
    }
    if (w === 'shield') {
      pR(g, hx, hy - L + 3, hx + 4, hy + 1, h.sh);
      pR(g, hx + 4, hy - L + 3, hx + 4, hy + 1, h.shs);
      pR(g, hx + 1, hy + 2, hx + 3, hy + 2, h.sh);
      pP(g, hx + 2, hy + 3, h.sh);
      pR(g, hx + 2, hy - L + 5, hx + 2, hy, '#38bdf8');
    }
    if (w === 'rock') {
      const r = 4,
        cx2 = hx + r,
        cy2 = hy - 2;
      for (let y = -r; y <= r; y++)
        for (let x = -r; x <= r; x++)
          if (x * x + y * y <= r * r + 1) pP(g, cx2 + x, cy2 + y, (x + y) % 3 ? '#8d8a85' : '#6b6863');
      pP(g, cx2, cy2, '#4ade80');
    }
    if (w === 'staff' || w === 'clock') {
      pR(g, hx + 1, hy - L, hx + 1, hy + 3, PWOOD);
      if (w === 'staff') {
        pR(g, hx, hy - L - 2, hx + 2, hy - L, '#4ade80');
        pP(g, hx + 1, hy - L - 3, '#bbf7d0');
      } else {
        [
          [0, -3],
          [1, -3],
          [2, -3],
          [-1, -2],
          [3, -2],
          [-1, -1],
          [3, -1],
          [0, 0],
          [1, 0],
          [2, 0],
        ].forEach(([x, y]) => pP(g, hx + x, hy - L + y - 1, PGOLD));
        pP(g, hx + 1, hy - L - 3, '#1e1030');
        pP(g, hx + 1, hy - L - 2, '#1e1030');
      }
      if (f.atk) pD(g, hx + 1, hy - L - 2, 2, w === 'staff' ? '#bbf7d0' : '#fde68a');
    }
    if (w === 'fstaff') {
      pR(g, hx + 1, hy - L, hx + 1, hy + 3, PWOODS);
      pR(g, hx, hy - L, hx + 2, hy - L, PGOLD);
      pD(g, hx + 1, hy - L - 2, 1, '#ff7a1a', '#c2410c');
      pP(g, hx + 1, hy - L - 3, '#ffd166');
      pP(g, hx + 1, hy - L - 4, '#fff3b0');
      pP(g, hx, hy - L - 3, '#ef4444');
      pP(g, hx + 2, hy - L - 3, '#ef4444');
      if (f.atk) pD(g, hx + 1, hy - L - 3, 2, '#ffd166', '#ff7a1a');
    }
    if (w === 'bolt') {
      pR(g, hx + 1, hy - L + 2, hx + 1, hy + 3, PMETS);
      pR(g, hx, hy - L + 2, hx + 2, hy - L + 2, PGOLD);
      [
        [1, 1],
        [2, 0],
        [1, -1],
        [0, -2],
        [1, -3],
        [2, -4],
      ].forEach(([x, y]) => pP(g, hx + x, hy - L + y, '#facc15'));
      pP(g, hx + 2, hy - L - 5, '#fff7c2');
      pP(g, hx, hy - L, '#7dd3fc');
      if (f.atk) {
        pD(g, hx + 1, hy - L - 3, 2, '#e0f2fe', '#7dd3fc');
      }
    }
    if (w === 'rifle' || w === 'sniper') {
      const y = hy - 2,
        n = w === 'rifle' ? 11 : 15;
      pR(g, hx - 1, y, hx + n, y, PMET);
      pR(g, hx - 1, y + 1, hx + 2, y + 1, PWOODS);
      pP(g, hx - 2, y + 1, PWOOD);
      pP(g, hx - 2, y, PWOOD);
      if (w === 'sniper') {
        pR(g, hx + 2, y - 1, hx + 5, y - 1, '#111827');
        pP(g, hx + 5, y - 1, '#38bdf8');
      } else pP(g, hx + n, y - 1, PMETS);
      if (f.atk) {
        pP(g, hx + n + 1, y, '#ffd166');
        pP(g, hx + n + 2, y, '#fff7c2');
        pP(g, hx + n + 1, y - 1, '#ff9f43');
        pP(g, hx + n + 1, y + 1, '#ff9f43');
      }
    }
  }
  return pOut(g);
}
const HSPR = {},
  HURL = {};
export function buildHeroSprites() {
  for (const [id, h] of Object.entries(HSPEC)) {
    const melee = ['axe', 'sword', 'shield', 'rock'].includes(h.w),
      gun = h.w === 'rifle' || h.w === 'sniper';
    HSPR[id] = {
      idle: pCanvas(pHero(h, {})),
      a: pCanvas(pHero(h, { leg: 1 })),
      b: pCanvas(pHero(h, { leg: 2 })),
      atk: pCanvas(pHero(h, { atk: 1, dx: melee ? 2 : gun ? -1 : 1, dy: melee ? 2 : gun ? 0 : -1 })),
      wind: pCanvas(pHero(h, { dx: melee ? -1 : 0, dy: melee ? -2 : 0 })),
      noW: pCanvas(pHero(h, { noW: 1 })),
    };
    HURL[id] = HSPR[id].idle.toDataURL();
  }
}
export const heroImg = (id, s = 1.6) =>
  `<img src="${HURL[id] || HURL.luchador || ''}" width="${Math.round(28 * s)}" height="${Math.round(28 * s)}" alt="" style="image-rendering:pixelated;vertical-align:middle">`;
export function drawHeroSpr(id, o, c) {
  const S = HSPR[id] || HSPR.luchador;
  if (!S) return false;
  let fr = S.idle;
  if (o.hide) fr = S.noW;
  else if (o.atk) fr = S.atk;
  else if (o.wind) fr = S.wind;
  else if (o.sw != null) fr = o.sw > 0 ? S.a : S.b;
  const k = 4.4;
  cx.imageSmoothingEnabled = false;
  cx.drawImage(fr, -14 * k, -17 * k - (o.bob || 0), 28 * k, 28 * k);
  return true;
}
