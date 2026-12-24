import { empujar } from '../terreno/empujar.js';
import { abanico, anillo, area, crias, fila, lluvia, pisoton, relampago, vuelo } from '../ataques.js';

// Subjefes de la Grieta del Vacío y su jefe final. `tr`: daño verdadero · `vacio`: al reventar deja una zona de vacío.
const E = { el: 1 },
  V = { tr: 1, tipo: 'v' };

// Jala a los héroes cercanos y luego golpea alrededor: hay que salir corriendo.
const jalon = (h, m, T, live) => {
  for (const P of live) {
    const d = Math.hypot(P.x - m.x, P.y - m.y);
    if (d < 420) empujar(h, P, m.x, m.y, -Math.min(150, Math.max(0, d - m.r - 30)));
  }
  area(h, m, m.x, m.y, 220, 1.35, 1, E);
};

export const VACIO = {
  Vf: { cada: 2.8, lista: [fila(6, 62, { ...E, rompe: 1 }), relampago, abanico(5, V)] },
  Va: { cada: 3.2, lista: [jalon, anillo(10, V), lluvia(90, E)] },
  Ve: { cada: 3, lista: [abanico(5, V), lluvia(95, { ...E, vacio: 1 }), pisoton(E, 210, 1.05)] },
  Vs: { cada: 2.7, lista: [jalon, lluvia(90, { ...E, vacio: 1 }), crias('m', 3), relampago] },
  VD: {
    cada: 2.6,
    lista: [anillo(14, V), lluvia(105, { ...E, vacio: 1 }), jalon, vuelo(3.2, 1.05, lluvia(95, { ...E, vacio: 1 }))],
    furia: [abanico(7, V), relampago, fila(6, 72, { ...E, rompe: 1 })],
  },
};
