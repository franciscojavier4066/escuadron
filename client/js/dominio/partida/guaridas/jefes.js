import { abanico, anillo, area, crias, fila, lluvia, pisoton, relampago, vuelo } from '../ataques.js';
import { frenar } from '../estados-alterados.js';
import { ht } from '../estado.js';
import { svEvt } from '../pasivas.js';
import { empujar } from '../terreno/empujar.js';
import { barrido, cruz, ola } from './ataques.js';

// Jefes mayores de las guaridas. El Dragón es anterior y pelea en partida/jefes.js. Qué significa cada efecto: partida/ataques.js.
const E = { el: 1 },
  VENENO = { ...E, ps: 1 },
  HIELO = { ...E, sl: 1 },
  RAYO = { ...E, desc: 0.12, rayo: 1 },
  VACIO = { tr: 1, tipo: 'v' },
  MARCA = { ...E, marca: 6 };

// Hidra: pierde una cabeza a dos tercios y otra a un tercio de su vida, y en su lugar le brotan más: escupe más veces.
const CORTES = [0.66, 0.33];
const cabezas = (m) => 1 + (m.cortes || 0);
function brotarCabezas(h, m) {
  if ((m.cortes || 0) >= CORTES.length || m.hp / m.mh > CORTES[m.cortes || 0]) return;
  m.cortes = (m.cortes || 0) + 1;
  ht(m.x, m.y - m.r - 60, cabezas(m), 63);
  anillo(14, VENENO)(h, m);
}
const escupir = (h, m, T, live) => {
  const blancos = [T, ...live.filter((P) => P !== T)];
  for (let k = 0; k < cabezas(m); k++) abanico(4, VENENO)(h, m, blancos[k % blancos.length]);
};

// Leviatán: el frío a su alrededor frena a quien se quede pegado.
const FRIO = 260;
function rodearDeFrio(h, m, live) {
  for (const P of live) if (Math.hypot(P.x - m.x, P.y - m.y) < FRIO) frenar(P, 0.4);
}

// Ojo de la Nada: jala a todos hacia él y luego revienta a su alrededor.
const colapso = (h, m, T, live) => {
  for (const P of live) {
    const d = Math.hypot(P.x - m.x, P.y - m.y);
    if (d < 480) empujar(h, P, m.x, m.y, -Math.min(170, Math.max(0, d - m.r - 30)));
  }
  area(h, m, m.x, m.y, 240, 1.4, 1, E);
};

// Primer Vampiro: un círculo que drena y una mordida que aparece sobre su objetivo.
const drenaje = (h, m) => {
  area(h, m, m.x, m.y, 320, 1.4, 0.85, { ...E, vamp: 1.4 });
  svEvt('cd', m.x, m.y, 320);
};
const acecho = (h, m, T) => {
  relampago(h, m, T);
  area(h, m, T.x, T.y, 115, 1.5, 1, { ...MARCA, vamp: 1.6 });
};

export const MAYORES = {
  PH: {
    cada: 2.3,
    lista: [escupir, lluvia(100, { ...E, toxico: 1 }), pisoton(E, 220, 1), crias('e', 3)],
    furia: [cruz(4, 4, 62, VENENO), escupir],
    siempre: brotarCabezas,
  },
  GL: {
    cada: 2.3,
    lista: [ola(14, HIELO), lluvia(95, HIELO), pisoton(HIELO, 230, 1), fila(6, 72, HIELO)],
    furia: [cruz(5, 4, 62, HIELO), ola(14, HIELO)],
    siempre: rodearDeFrio,
  },
  TA: {
    cada: 2.2,
    lista: [lluvia(95, RAYO), relampago, abanico(7, E), vuelo(3.4, 0.85, lluvia(95, RAYO))],
    furia: [cruz(4, 5, 62, RAYO), anillo(14, E), relampago],
  },
  VO: {
    cada: 2.3,
    lista: [barrido(6, 3, 66, E), anillo(14, VACIO), colapso, lluvia(100, { ...E, vacio: 1 })],
    furia: [cruz(4, 4, 62, { ...E, rompe: 1 }), crias('m', 3), abanico(7, VACIO)],
  },
  XP: {
    cada: 2.2,
    lista: [acecho, drenaje, abanico(7, E), crias('Xv', 2), lluvia(95, MARCA)],
    furia: [cruz(4, 4, 62, MARCA), vuelo(2.8, 0.9, lluvia(90, MARCA)), acecho],
  },
};
