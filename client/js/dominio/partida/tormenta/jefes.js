import { abanico, anillo, area, crias, fila, lluvia, pisoton, relampago, vuelo } from '../ataques.js';

// Subjefes de la Cumbre de Tormenta y su jefe final. `desc`: energía que quita · `rayo`: cae un rayo al reventar.
const E = { el: 1 },
  R = { el: 1, desc: 0.12, rayo: 1 };

// Un círculo alrededor suyo que aleja a quien alcance.
const rechazo = (h, m) => area(h, m, m.x, m.y, 240, 1.1, 0.8, { ...E, emp: 170 });
// Dos pulsos: el segundo llega más lejos.
const doblePulso = (h, m) => {
  area(h, m, m.x, m.y, 170, 0.9, 0.8, { ...E, desc: 0.2 });
  area(h, m, m.x, m.y, 300, 1.7, 0.8, { ...E, desc: 0.2 });
};

export const TORMENTA = {
  Tp: { cada: 3.3, lista: [doblePulso, anillo(12, E), lluvia(85, R)] },
  Ts: { cada: 2.7, lista: [fila(6, 62, R), relampago, abanico(5, E)] },
  Ta: { cada: 3, lista: [rechazo, abanico(5, E), fila(5, 66, R)] },
  To: { cada: 2.4, lista: [relampago, anillo(10, E), relampago, crias('z', 3)] },
  TH: {
    cada: 2.6,
    lista: [lluvia(95, R), relampago, abanico(7, E), vuelo(3.2, 0.9, lluvia(90, R))],
    furia: [anillo(14, E), pisoton(R, 220, 1), fila(6, 70, R)],
  },
};
