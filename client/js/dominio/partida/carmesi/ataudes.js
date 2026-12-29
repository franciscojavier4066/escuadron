import { CURM, ZN } from '../../mundos/mapa.js';
import { svEvt } from '../pasivas.js';
import { llamarEn, repartirFijos } from '../terreno/estructuras.js';

// Emboscadas del Claustro: un ataúd se abre cuando un héroe se acerca. Si lo rompen de lejos, no sale nadie.
export const ATAUD = { cerca: 210, aviso: 0.9, vampiros: 2, radio: 100 };
const SEPARADOS = 520;

function repartir(h) {
  if (!CURM.ataudes) return;
  const z = Math.min(h.gz || 0, ZN - 1);
  h.ataudes = h.ataudes || [];
  h.ataudes[z] = h.ataudes[z] || repartirFijos(h, 'Xc', z, CURM.ataudes, SEPARADOS);
}
export function pasoAtaudes(h, live, dt) {
  repartir(h);
  h.emboscadas = h.emboscadas || [];
  for (const m of h.mons) {
    if (m.t !== 'Xc' || m.hp <= 0 || !live.some((P) => !P.bd && Math.hypot(P.x - m.x, P.y - m.y) < ATAUD.cerca)) continue;
    m.hp = 0; // se abre: no cuenta como roto por un héroe
    h.emboscadas.push({ x: m.x, y: m.y, t: ATAUD.aviso });
    svEvt('ce', m.x, m.y, ATAUD.radio);
  }
  const n = h.pl.filter((P) => !P.left).length;
  for (const e of h.emboscadas) {
    e.t -= dt;
    if (e.t <= 0) llamarEn(h, 'Xv', ATAUD.vampiros + n, e.x, e.y, ATAUD.radio);
  }
  h.emboscadas = h.emboscadas.filter((e) => e.t > 0);
}
