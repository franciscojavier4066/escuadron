import { pD, pP, pR } from '../../pixel.js';

const MADERA = '#7c4a21';

// Cada arma se dibuja desde la mano (hx, hy) hacia arriba. `borde` es el color de su calidad.
// Espada: [filo claro, filo oscuro, guarda, puño]. `muesca` marca los dientes; `ancha` dobla la hoja.
const espada =
  (largo, [claro, oscuro, guarda, puno], { ancha, dientes, gotas } = {}) =>
  (g, { hx, hy, ataca, borde }) => {
    for (let i = 0; i <= largo; i++) {
      const x = hx + 1 + (i >> 1),
        y = hy - 1 - i;
      pP(g, x, y, i % 3 ? claro : oscuro);
      if (ancha && i < largo) pP(g, x + 1, y, oscuro);
      if (dientes && i % 3 === 1) pP(g, x + 1, y, claro);
    }
    pR(g, hx - 1, hy - 1, hx + 3, hy - 1, borde ?? guarda);
    pR(g, hx, hy, hx, hy + 1, puno);
    if (gotas) for (const i of [3, 7]) pP(g, hx + 3 + (i >> 1), hy - i + 1, gotas);
    if (ataca) pP(g, hx + 2 + (largo >> 1), hy - 2 - largo, '#ffffff');
  };
// Bastón: [vara, aro, gema, luz].
const baculo =
  (largo, [vara, aro, gema, luz], { puntas } = {}) =>
  (g, { hx, hy, ataca, borde }) => {
    const y = hy - largo;
    pR(g, hx + 1, y, hx + 1, hy + 3, vara);
    pR(g, hx, y, hx + 2, y, borde ?? aro);
    pD(g, hx + 1, y - 2, ataca ? 2 : 1, gema);
    pP(g, hx + 1, y - 2, luz);
    if (puntas) for (const dx of [0, 2]) pP(g, hx + dx, y - 4, puntas);
    if (ataca) pP(g, hx + 1, y - 4, luz);
  };
// Ballesta: [cureña, arco, cuerda, punta].
const ballesta =
  ([curena, arco, cuerda, punta]) =>
  (g, { hx, hy, ataca, borde }) => {
    const y = hy - 2;
    pR(g, hx - 2, y, hx + 5, y, curena);
    pR(g, hx - 2, y + 1, hx, y + 1, curena);
    for (let d = -4; d <= 4; d++) pP(g, hx + 5 - Math.floor(Math.abs(d) / 2), y + d, arco);
    pR(g, hx + 2, y - 3, hx + 2, y + 3, cuerda);
    pP(g, hx + 1, y - 1, borde ?? cuerda);
    if (!ataca) pR(g, hx + 5, y, hx + 7, y, punta);
    else pR(g, hx + 7, y, hx + 9, y, punta);
  };
// Maza: [mango, cabeza, sombra, picos].
const maza =
  ([mango, cabeza, sombra, picos]) =>
  (g, { hx, hy, borde }) => {
    pR(g, hx + 1, hy - 8, hx + 1, hy + 1, mango);
    pD(g, hx + 2, hy - 10, 2, cabeza, sombra);
    for (const [dx, dy] of [
      [2, -13],
      [-1, -10],
      [5, -10],
    ])
      pP(g, hx + dx, hy + dy, picos);
    pP(g, hx + 2, hy - 10, borde ?? picos);
  };
function hacha(g, { hx, hy, borde }) {
  pR(g, hx + 1, hy - 12, hx + 1, hy + 1, MADERA);
  pR(g, hx + 2, hy - 12, hx + 5, hy - 7, '#cbd5e1');
  pR(g, hx + 5, hy - 13, hx + 5, hy - 6, '#f8fafc');
  pR(g, hx + 2, hy - 7, hx + 4, hy - 7, '#64748b');
  pR(g, hx + 2, hy - 10, hx + 2, hy - 9, borde ?? '#ef4444');
}
function lanza(g, { hx, hy, borde }) {
  pR(g, hx + 1, hy - 11, hx + 1, hy + 5, MADERA);
  pR(g, hx, hy - 12, hx + 2, hy - 12, borde ?? '#ef4444');
  pR(g, hx, hy - 14, hx + 2, hy - 13, '#e2e8f0');
  pP(g, hx + 1, hy - 15, '#ffffff');
  pP(g, hx + 2, hy - 11, '#ef4444');
}
export const ARMAS = {
  filo: espada(10, ['#ff8a8a', '#dc2626', '#fde68a', '#78350f']),
  daga: espada(6, ['#c7d2fe', '#6366f1', '#e0e7ff', '#312e81']),
  serrada: espada(11, ['#e5e7eb', '#9ca3af', '#f3f4f6', '#374151'], { dientes: 1 }),
  espadon: espada(12, ['#9ca3af', '#4b5563', '#b91c1c', '#1f2937'], { ancha: 1 }),
  eclipse: espada(12, ['#fde047', '#b45309', '#1f1430', '#78350f'], { ancha: 1 }),
  despada: espada(12, ['#f87171', '#b91c1c', '#fbbf24', '#7f1d1d'], { ancha: 1 }),
  hespada: espada(12, ['#e0f2fe', '#38bdf8', '#f0f9ff', '#1e4e79'], { ancha: 1 }),
  filop: espada(11, ['#a3e635', '#4d7c0f', '#7e22ce', '#3b0764'], { gotas: '#bef264' }),
  hacha,
  lanza,
  varita: baculo(6, ['#0891b2', '#e0f2fe', '#22d3ee', '#ecfeff']),
  cetro: baculo(9, ['#7c3aed', '#ede9fe', '#a78bfa', '#f5f3ff']),
  baston: baculo(10, ['#a16207', '#fef9c3', '#facc15', '#fffbeb']),
  dbaculo: baculo(10, ['#7c2d12', '#fbbf24', '#f97316', '#fde68a'], { puntas: '#ef4444' }),
  hbaculo: baculo(10, ['#1e4e79', '#f0f9ff', '#38bdf8', '#f0f9ff'], { puntas: '#e0f2fe' }),
  dballesta: ballesta(['#7c2d12', '#dc2626', '#fde68a', '#fca5a5']),
  hballesta: ballesta(['#1e4e79', '#38bdf8', '#f0f9ff', '#e0f2fe']),
  dmaza: maza(['#7f1d1d', '#ef4444', '#991b1b', '#fde68a']),
  hmaza: maza(['#1e4e79', '#60a5fa', '#1d4ed8', '#f0f9ff']),
};
// Cómo se mueve al atacar: 'golpe' (se blande), 'magia' (se alza) o 'disparo' (retrocede).
export const POSE_ARMA = Object.fromEntries(
  Object.keys(ARMAS).map((id) => [
    id,
    /ballesta/.test(id) ? 'disparo' : ['varita', 'cetro', 'baston', 'dbaculo', 'hbaculo'].includes(id) ? 'magia' : 'golpe',
  ]),
);
