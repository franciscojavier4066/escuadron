import { WW } from '../comun/constantes.js';
import { clamp, rnd } from '../comun/util.js';
import { WH, gateY } from '../mundos/mapa.js';
import { spawnMon } from './grupos.js';

// Ataques de los enemigos especiales de los meteoritos. Todos avisan en el suelo o se ven venir.
const area = (h, m, x, y, r, t, dano, mas) => h.aw.push({ x, y, r, t, m: t, dmg: m.dmg * dano, el: 0, ...mas });
const bala = (h, m, a, v, dano, mas) =>
  h.ep.push({ x: m.x, y: m.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 2.6, dmg: m.dmg * dano, el: 0, ...mas });

// Golpe alrededor suyo.
const pisoton = (mas) => (h, m) => area(h, m, m.x, m.y, 170, 0.95, 1, mas);
// Una zona sobre cada héroe.
const lluvia = (r, mas) => (h, m, T, live) => {
  for (const P of live) area(h, m, P.x + rnd(-40, 40), P.y + rnd(-40, 40), r, 1.15, 0.8, mas);
};
const abanico = (n, mas) => (h, m, T) => {
  const a0 = Math.atan2(T.y - m.y, T.x - m.x);
  for (let k = 0; k < n; k++) bala(h, m, a0 + (k - (n - 1) / 2) * 0.2, 280, 0.45, mas);
};
const anillo = (n, mas) => (h, m) => {
  for (let k = 0; k < n; k++) bala(h, m, h.t + (k / n) * 6.283, 220, 0.4, mas);
};
// Llama a unos pocos monstruos, si no tiene ya bastantes.
const crias = (t, n) => (h, m) => {
  if (h.mons.filter((q) => q.hof === m.id && q.hp > 0).length >= n * 2) return;
  for (let k = 0; k < n; k++) {
    spawnMon(t);
    const q = h.mons[h.mons.length - 1],
      a = (k / n) * 6.283;
    q.x = clamp(m.x + Math.cos(a) * 80, 30, WW - 30);
    q.y = clamp(m.y + Math.sin(a) * 80, Math.max(30, gateY(h.gz) + 30), WH - 30);
    q.hof = m.id;
  }
};
// Marca el suelo y un momento después aparece ahí.
const relampago = (h, m, T) => {
  const x = clamp(T.x, m.r, WW - m.r),
    y = clamp(T.y, Math.max(m.r, gateY(h.gz) + m.r), WH - m.r);
  area(h, m, x, y, 130, 0.9, 0.9);
  m.ir = { x, y, t: 0.9 };
};

// Cada guardián alterna sus dos ataques; `cada` son los segundos entre uno y otro.
const ATAQUES = {
  Gb: { cada: 3, lista: [pisoton({ fire: 1 }), lluvia(95, { fire: 1 })] },
  Ge: { cada: 2.9, lista: [abanico(5, { sl: 1 }), pisoton({ sl: 1 })] },
  Gp: { cada: 3.1, lista: [abanico(5, { ps: 1, el: 1 }), crias('z', 3)] },
  Gt: { cada: 2.6, lista: [relampago, lluvia(80)] },
  Gv: { cada: 3, lista: [anillo(12, { tr: 1 }), lluvia(100)] },
};
export function ataquesGuardian(h, m, T, live, dt) {
  if (m.ir) {
    m.ir.t -= dt;
    if (m.ir.t <= 0) {
      m.x = m.ir.x;
      m.y = m.ir.y;
      m.ir = null;
    }
  }
  const A = ATAQUES[m.t];
  // Por debajo de media vida se enfurece y ataca más seguido.
  if (m.hp < m.mh * 0.5) m.ph2 = 1;
  m.at = (m.at ?? 1.5) - dt;
  if (m.at > 0 || Math.hypot(T.x - m.x, T.y - m.y) > 620) return;
  m.at = A.cada * (m.ph2 ? 0.8 : 1);
  m.na = (m.na || 0) + 1;
  A.lista[m.na % A.lista.length](h, m, T, live);
}
