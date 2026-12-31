import { energiaMaxima } from '../../heroes/energia.js';
import { CURM } from '../../mundos/mapa.js';
import { MON } from '../../mundos/monstruos.js';
import { heal } from '../dano.js';
import { pstats } from '../estadisticas.js';
import { REFUERZO, nivelDe, valorDe } from './catalogo.js';

// Maná Fluido, Ojo de Cazador y Pulso de Vigilia.

const presa = ({ meteo, enjambre }) => (meteo ? 'roca' : enjambre ? 'enjambre' : 'comun');
// Cada enemigo o roca que elimina el héroe. Quien paga con vida se cura, salvo con las hordas: serían curación sin fin.
export function manaAlEliminar(P, m) {
  if (!P || P.dead || !nivelDe(P, 'mana')) return;
  const cual = presa(MON[m.t]),
    parte = valorDe(P, 'mana', cual),
    maxima = energiaMaxima(P);
  if (maxima > 0) P.en = Math.min(maxima, (P.en || 0) + maxima * parte);
  else if (cual !== 'enjambre') heal(P, pstats(P).maxhp * parte * REFUERZO.mana.vida, false);
}

export const alcanceDeCazador = (P) => 1 + valorDe(P, 'cazador', 'alcance');

const cerca = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < REFUERZO.pulso.radio;
const enPie = (P) => !P.dead && !P.left;
// Por cuánto se multiplican las curaciones y los escudos que recibe Q: vale el Pulso más fuerte que tenga cerca, el suyo o el de un aliado.
export function pulsoPara(h, Q) {
  let mejor = 0;
  for (const P of h.pl) {
    if (!nivelDe(P, 'pulso') || !enPie(P) || (P !== Q && (CURM.pvp || !cerca(P, Q)))) continue;
    const acompanado = P !== Q || (!CURM.pvp && h.pl.some((A) => A !== P && enPie(A) && cerca(A, P)));
    mejor = Math.max(mejor, valorDe(P, 'pulso', 'ayuda') * (acompanado ? 1 : REFUERZO.pulso.solo));
  }
  return 1 + mejor;
}
// Bastión de la Vigilia: cuánto más rápido reparan quienes están junto a una estructura.
export const reparaConPulso = (heroes) => 1 + Math.max(0, ...heroes.map((P) => valorDe(P, 'pulso', 'repara')));
