import { abanico, alternarAtaques, anillo, crias, lluvia, pisoton, relampago } from './ataques.js';

// Ataques de los enemigos especiales de los meteoritos. Todos avisan en el suelo o se ven venir.
const ATAQUES = {
  Gb: { cada: 3, lista: [pisoton({ fire: 1 }), lluvia(95, { fire: 1 })] },
  Ge: { cada: 2.9, lista: [abanico(5, { sl: 1 }), pisoton({ sl: 1 })] },
  Gp: { cada: 3.1, lista: [abanico(5, { ps: 1, el: 1 }), crias('z', 3)] },
  Gt: { cada: 2.6, lista: [relampago, lluvia(80)] },
  Gc: { cada: 3, lista: [pisoton({ el: 1, vamp: 1.5 }, 190, 1.05), crias('Xa', 2), lluvia(95, { marca: 6 })] },
  Gv: { cada: 3, lista: [anillo(12, { tr: 1 }), lluvia(100)] },
};
export const ataquesGuardian = (h, m, T, live, dt) => alternarAtaques(h, m, T, live, dt, ATAQUES[m.t]);
