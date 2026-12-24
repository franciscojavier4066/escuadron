import { frenar, addPoison } from '../estados-alterados.js';
import { abanico, anillo, area, crias, fila, lluvia, pisoton, relampago } from '../ataques.js';
import { brotar } from './brotes.js';

// Subjefes de la Cuenca de Peste y su jefe final. `siempre` corre en cada paso; `alMorir`, una vez al caer.
const AURA = 190,
  E = { el: 1 };

// El Verdugo clava una raíz que lo cura; solo puede tener dos a la vez.
function clavarRaiz(h, m, T) {
  if (h.mons.filter((q) => q.t === 'Po' && q.hof === m.id && q.hp > 0).length >= 2) return fila(5, 62, E)(h, m, T);
  const b = brotar(h, m.x + (m.x - T.x) * 0.4, m.y + (m.y - T.y) * 0.4);
  if (b) b.hof = m.id;
}
// La Nube envenena y frena a quien la toca.
function auraToxica(h, m, live, dt) {
  m.aur = (m.aur ?? 1) - dt;
  if (m.aur > 0) return;
  m.aur = 1.2;
  for (const P of live)
    if (!P.dead && !P.j && !P.bd && Math.hypot(P.x - m.x, P.y - m.y) < AURA) {
      addPoison(P);
      frenar(P, 0.8);
    }
}

export const PESTE = {
  Pb: {
    cada: 3.2,
    lista: [lluvia(90, { ...E, toxico: 1 }), pisoton({ ...E, ps: 1 }, 230, 1.25), abanico(3, { ...E, ps: 1 })],
    alMorir: (h, m) => area(h, m, m.x, m.y, 210, 1.3, 1.2, { ...E, toxico: 1 }),
  },
  Pv: { cada: 2.9, lista: [fila(5, 62, E), clavarRaiz, pisoton(E)] },
  Pn: { cada: 3.1, lista: [anillo(10, { ...E, ps: 1 }), relampago, lluvia(85, { ...E, ps: 1 })], siempre: auraToxica },
  Pr: { cada: 2.8, lista: [abanico(5, { ...E, ps: 1 }), relampago, crias('z', 4)] },
  PL: {
    cada: 2.7,
    lista: [abanico(7, { ...E, ps: 1 }), lluvia(100, { ...E, toxico: 1 }), crias('z', 5), pisoton(E, 210, 1)],
    furia: [anillo(14, { ...E, ps: 1 }), fila(6, 70, { ...E, toxico: 1 })],
  },
};
