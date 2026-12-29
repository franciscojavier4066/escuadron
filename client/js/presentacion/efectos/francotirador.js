import { FRANCO, varianteDe } from '../../dominio/mundos/francotiradores.js';
import { CURM } from '../../dominio/mundos/mapa.js';
import { MON } from '../../dominio/mundos/monstruos.js';
import { FX, L, MV, setShake } from '../partida/estado.js';
import { sfx } from '../sonido/efectos.js';
import { pxb } from './crear.js';
import { PAL } from './paletas.js';

const PUNTA = 42; // del centro del francotirador a la boca del rifle

// Cuál disparó: el que se ve más cerca de ese punto.
function quien(x, y) {
  const L = [...MV.values()].filter((v) => MON[v.t]?.franco),
    d = (v) => Math.hypot(v.x - x, v.y - y);
  return L.reduce((a, v) => (!a || d(v) < d(a) ? v : a), null)?.t || varianteDe(CURM).t;
}
// Disparo de un francotirador. `a`: ángulo ×100 · `largo`: hasta dónde llega antes de chocar.
export function eventoFranco(k, x, y, a, largo) {
  if (k !== 'rf') return;
  const c = Math.cos(a / 100),
    s = Math.sin(a / 100),
    bx = x + c * PUNTA,
    by = y + 2 + s * PUNTA,
    t = Math.max(0.03, (largo - PUNTA) / FRANCO.bala);
  FX.push({ k: 'shot', x: bx, y: by, vx: c * FRANCO.bala, vy: s * FRANCO.bala, t, m: t, c: MON[quien(x, y)].col });
  FX.push({ k: 'ring', x: bx, y: by, r: 16, c: '#ffffff', fill: 1, t: 0.1, m: 0.1 });
  pxb(bx, by, PAL.gold, 10, 220, 0.25, { dr: 3 });
  if (L && Math.hypot(L.x - x, L.y - y) > 1300) return;
  sfx('rifle');
  setShake(0.15);
}
