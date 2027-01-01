import { MON } from '../../mundos/monstruos.js';
import { CURM } from '../../mundos/mapa.js';
import { BOMBAS, GUSANOS, SORPRESAS } from '../../mundos/sorpresas.js';
import { cuantosEnjambre } from '../enjambre.js';
import { hayHordas } from '../hordas.js';
import { enemigosConPacto } from '../pacto.js';
import { salenBombas, turnoBomba } from './bombas.js';
import { brotanGusanos, turnoGusano } from './gusanos.js';

// Cuándo salen las bombas y los gusanos. Van donde hay hordas y en el Bastión de la Vigilia, desde Difícil; con el jefe
// vencido, las hordas ya se los llevan.
export const haySorpresas = (h) => (hayHordas(h) || !!CURM.vigilia) && (h.df | 0) >= SORPRESAS.desde;
const caben = (h) => Math.max(0, SORPRESAS.limite - cuantosEnjambre(h));
const hayJefe = (h) => h.mons.some((m) => m.hp > 0 && MON[m.t].boss);

function pasoBombas(h, A, a, dt) {
  A.bombas -= dt;
  if (A.bombas > 0) return;
  A.bombas = BOMBAS.cada[h.df | 0];
  const n = BOMBAS.porHeroe[h.df | 0] * enemigosConPacto(h) * (h.vg || hayJefe(h) ? BOMBAS.ocupados : 1);
  for (const P of a) salenBombas(h, P, Math.min(Math.round(n), caben(h)));
}
function pasoGusanos(h, A, a, live, dt) {
  A.gusanos -= dt;
  if (A.gusanos > 0) return;
  A.brotes = (A.brotes || GUSANOS.brotes) - 1;
  A.gusanos = A.brotes ? GUSANOS.entre : GUSANOS.cada[h.df | 0];
  const n = h.vg ? 1 : 1 + Math.round(GUSANOS.junto[h.df | 0] * enemigosConPacto(h));
  for (const P of a) brotanGusanos(h, P, n, caben(h), live);
}
export function pasoSorpresas(h, live, dt) {
  if (!haySorpresas(h) || h.ex) return;
  const A = (h.sorpresas ??= { bombas: BOMBAS.primera, gusanos: GUSANOS.primera, brotes: 0 }),
    visibles = live.filter((P) => !P.bd);
  // Esperan mientras todos están ocultos, en la emboscada del mapa y en el descanso entre oleadas.
  if (!visibles.length || h.hd === 1 || (h.vg && h.vg.fase !== 'pelea')) return;
  pasoBombas(h, A, visibles, dt);
  pasoGusanos(h, A, visibles, live, dt);
}

const TURNO = { [BOMBAS.t]: turnoBomba, [GUSANOS.t]: turnoGusano };
// Devuelve true si el monstruo es uno de estos y ya gastó su turno.
export function turnoSorpresa(h, m, live, dt) {
  TURNO[m.t]?.(h, m, live, dt);
  return !!TURNO[m.t];
}
