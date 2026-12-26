import { abanico, anillo, area, crias, fila, lluvia, pisoton, relampago } from '../ataques.js';
import { svEvt } from '../pasivas.js';
import { ponerFijo } from '../terreno/estructuras.js';
import { lanzarJaula } from './jaulas.js';
import { curarMonstruo } from './robo.js';

// Subjefes del Bastión Carmesí y su jefe final. `vamp`: ese golpe roba más vida · `marca`: segundos de marca sangrienta.
const E = { el: 1 },
  MARCA = { ...E, marca: 6 };
const CALIZ = { cuantos: 2, lejos: 230, cada: 1, cura: 0.0012 }; // cura: parte de la vida del jefe, por cáliz

// Drena a todos los que estén en un círculo grande: hay que salir antes de que se cierre.
const drenaje = (r, vamp) => (h, m) => {
  area(h, m, m.x, m.y, r, 1.4, 0.85, { ...E, vamp });
  svEvt('cd', m.x, m.y, r);
};
// Golpe corto y fuerte sobre su objetivo.
const mordida = (h, m, T) => area(h, m, T.x, T.y, 110, 0.85, 1.15, { ...MARCA, vamp: 2 });
const jaula = (h, m, T, live) => {
  if (!lanzarJaula(h, T, m)) lluvia(85, MARCA)(h, m, T, live);
};
const susCalices = (h, m) => h.mons.filter((q) => q.t === 'Xz' && q.hof === m.id && q.hp > 0);
function servirCalices(h, m) {
  for (let k = susCalices(h, m).length; k < CALIZ.cuantos; k++) {
    const a = h.t + (k / CALIZ.cuantos) * 6.283,
      c = ponerFijo(h, 'Xz', m.x + Math.cos(a) * CALIZ.lejos, m.y + Math.sin(a) * CALIZ.lejos);
    if (c) c.hof = m.id;
  }
  svEvt('cc', m.x, m.y);
}
function beberCalices(h, m, live, dt) {
  m.cal = (m.cal ?? CALIZ.cada) - dt;
  if (m.cal > 0) return;
  m.cal = CALIZ.cada;
  for (const c of susCalices(h, m)) if (curarMonstruo(m, m.mh * CALIZ.cura) > 0) svEvt('cl', c.x, c.y, m.x, m.y);
}
const romperCalices = (h, m) => {
  for (const c of susCalices(h, m)) c.hp = 0;
};

export const CARMESI = {
  Xb: { cada: 3, lista: [abanico(5, E), drenaje(230, 1.4), crias('Xa', 2)] },
  Xq: { cada: 2.7, lista: [relampago, lluvia(85, MARCA), crias('Xv', 2), mordida] },
  Xh: {
    cada: 3,
    lista: [fila(6, 66, { ...E, fire: 1 }), pisoton({ ...E, vamp: 1.5 }, 210, 1.05), lluvia(95, { ...E, fire: 1 })],
  },
  Xi: { cada: 3.1, lista: [jaula, fila(6, 62, E), pisoton({ ...E, vamp: 1.5 }, 190)] },
  XS: {
    cada: 2.6,
    lista: [drenaje(330, 1.6), servirCalices, mordida, anillo(12, E), crias('Xa', 3)],
    furia: [lluvia(100, MARCA), relampago, abanico(7, E)],
    siempre: beberCalices,
    alMorir: romperCalices,
  },
};
