import { CURM } from '../../mundos/mapa.js';
import { MON } from '../../mundos/monstruos.js';
import { ROBO, SELLO } from '../../mundos/robo.js';
import { eclipseEn } from '../../mundos/terreno/eclipse.js';
import { frenoDeEquipo, reflejar } from '../efectos-objetos.js';
import { esEnjambre } from '../enjambre.js';
import { ht } from '../estado.js';
import { frenoDePiel, reflejarConPiel } from '../refuerzos/defensa.js';
import { anotarEspinas, anotarRobo } from './avisos.js';

// Robo de vida de los enemigos. Corre en la PC del anfitrión cada vez que un monstruo le quita vida a un héroe.
const cerca = (h, x, y, radio, vale) => h.mons.find((m) => m.hp > 0 && vale(m) && Math.hypot(m.x - x, m.y - y) < radio);
const conAltar = (h, m) => cerca(h, m.x, m.y, ROBO.altar.radio, (q) => q.t === 'Xt');
const conVinculo = (h, m) => cerca(h, m.x, m.y, ROBO.vinculo.radio, (q) => MON[q.t].vinculo);

export function marcar(Q, segundos) {
  if (Q.dead || Q.left) return;
  if (!(Q.bf.marca > 0)) ht(Q.x, Q.y - 58, 0, 55);
  Q.bf.marca = Math.max(Q.bf.marca || 0, segundos);
}
export const sellar = (Q) => {
  if (!Q.dead && !Q.left) Q.bf.sello = SELLO.dura;
};
// Qué parte del robo de vida enemigo le quita este héroe, por su equipo y por el Sello de eclipse.
export const frenoDeRobo = (Q) => Math.min(ROBO.tope, frenoDeEquipo(Q) + frenoDePiel(Q) + (Q.bf.sello > 0 ? SELLO.freno : 0));

// Qué parte de lo que le quite a Q se vuelve vida de `m`, antes de lo que la frene el héroe.
export function parteRobada(h, m, Q) {
  const base = (MON[m.t].roba || 0) + (conAltar(h, m) ? ROBO.altar.mas : 0) + (conVinculo(h, m) ? ROBO.vinculo.mas : 0);
  if (!base) return 0;
  const E = eclipseEn(h.t);
  return (base + (Q.bf.marca > 0 ? ROBO.marca : 0)) * (E?.activa ? CURM.eclipse.robo : 1) * ROBO.dificultad[h.df | 0];
}
export const curarMonstruo = (m, vida) => {
  const v = Math.max(0, Math.min(vida, m.mh - m.hp));
  m.hp += v;
  return v;
};
export function masHerido(h, x, y, radio, menos) {
  let mejor = null;
  for (const m of h.mons)
    if (
      m !== menos &&
      m.hp > 0 &&
      m.hp < m.mh &&
      !m.pv &&
      !MON[m.t].stat &&
      !esEnjambre(m) &&
      Math.hypot(m.x - x, m.y - y) < radio &&
      (!mejor || m.hp / m.mh < mejor.hp / mejor.mh)
    )
      mejor = m;
  return mejor;
}
// Reparte lo robado: los murciélagos curan a otro; con un gólem cerca, otro herido recibe además su parte.
function repartir(h, m, vida) {
  const G = conVinculo(h, m),
    centro = G || m,
    otro = G || esEnjambre(m) ? masHerido(h, centro.x, centro.y, ROBO.vinculo.radio, m) : null;
  if (esEnjambre(m) && otro) return curarMonstruo(otro, vida);
  return curarMonstruo(m, vida) + (otro ? curarMonstruo(otro, vida * ROBO.vinculo.comparte) : 0);
}
// Después de que un golpe le quita vida a Q. `golpe`: { de: el monstruo, vamp: por cuánto roba más, marca: segundos }.
// `recibio`: el daño ya reducido por sus defensas · `perdio`: lo que bajó de su vida, sin contar el escudo.
export function alGolpearHeroe(h, golpe, Q, S, { recibio, perdio, fisico }) {
  const m = golpe.de;
  if (m.hp <= 0 || m.pv) return;
  const marca = golpe.marca || MON[m.t].marca;
  const parte = perdio > 0 ? parteRobada(h, m, Q) * (golpe.vamp || 1) : 0,
    freno = parte ? frenoDeRobo(Q) : 0;
  if (parte) anotarRobo(h, m, Q, repartir(h, m, perdio * parte * (1 - freno)));
  if (marca) marcar(Q, marca);
  const reflejo = (fisico ? reflejar(Q, m, recibio, S) : 0) + reflejarConPiel(Q, m, recibio, S);
  if (reflejo || freno) anotarEspinas(h, m, Q, reflejo, freno);
}
