import { danar, cercanos } from '../efectos-objetos.js';
import { H } from '../estado.js';
import { svEvt } from '../pasivas.js';
import { REFUERZO, nivelDe, valorDe } from './catalogo.js';

// Eco de Impacto, Filo Ejecutor y Rebote Elemental. El daño que hacen no provoca otro eco ni otro rebote.

// Filo Ejecutor: por cuánto se multiplica el daño a ese enemigo.
export const filoContra = (P, m) => (m.hp / m.mh < REFUERZO.filo.vida ? 1 + valorDe(P, 'filo', 'dano') : 1);

function eco(P, m, S) {
  if (!nivelDe(P, 'eco')) return;
  P.ecoN = (P.ecoN || 0) + 1;
  const { cada, radio } = REFUERZO.eco;
  if (P.ecoN < cada) return;
  P.ecoN = 0;
  svEvt('si', m.x, m.y, radio);
  danar(P, S, cercanos(P, m.x, m.y, radio), S.atk * valorDe(P, 'eco', 'dano'));
}
// Un golpe a un solo enemigo salta al más cercano. La espera evita que una habilidad de varios toques salte sin parar.
export function rebote(P, m, dano, S) {
  if (!nivelDe(P, 'rebote') || P.rebT > H.t) return;
  const { salta, cada } = REFUERZO.rebote,
    [otro] = cercanos(P, m.x, m.y, salta, m);
  if (!otro) return;
  P.rebT = H.t + cada;
  svEvt('sr', m.x, m.y, otro.x, otro.y);
  danar(P, S, [otro], dano * valorDe(P, 'rebote', 'dano'));
}
// Después de cada básico que acertó. `golpeados`: a quiénes alcanzó.
export function trasBasico(P, golpeados, dano, S) {
  if (!golpeados.length) return;
  eco(P, golpeados[0], S);
  if (golpeados.length === 1) rebote(P, golpeados[0], dano, S);
}
