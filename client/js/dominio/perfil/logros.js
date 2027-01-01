export const BKK = ['s', 'J', 'D', 'Y', 'F', 'A', 'PL', 'TH', 'VD', 'XS', 'PH', 'GL', 'TA', 'VO', 'XP'];
export const ACH = [
  { id: 'k100', c: 'k', n: 100, g: 150, t: 'Cazador novato', i: '⚔️' },
  { id: 'k500', c: 'k', n: 500, g: 300, t: 'Cazador', i: '⚔️' },
  { id: 'k1000', c: 'k', n: 1000, g: 600, t: 'Exterminador', i: '⚔️' },
  { id: 'k2500', c: 'k', n: 2500, g: 1000, t: 'Azote de monstruos', i: '⚔️' },
  { id: 'k5000', c: 'k', n: 5000, g: 1500, t: 'Leyenda de la arena', i: '⚔️' },
  { id: 'k10000', c: 'k', n: 10000, g: 2500, t: 'Diez mil caídos', i: '⚔️' },
  { id: 's1', c: 's', n: 1, g: 100, t: 'Rompeguardias', i: '💀' },
  { id: 's10', c: 's', n: 10, g: 400, t: 'Cazasubjefes', i: '💀' },
  { id: 's50', c: 's', n: 50, g: 1200, t: 'Terror de los guardianes', i: '💀' },
  { id: 'F1', c: 'F', n: 1, g: 200, t: 'Fin del Acechador', i: '👁️' },
  { id: 'F10', c: 'F', n: 10, g: 800, t: 'Acechador del acechador', i: '👁️' },
  { id: 'J1', c: 'J', n: 1, g: 300, t: 'Vencedor del Coloso', i: '🗿' },
  { id: 'J10', c: 'J', n: 10, g: 1000, t: 'Martillo del vacío', i: '🗿' },
  { id: 'D1', c: 'D', n: 1, g: 400, t: 'Matadragones', i: '🐉' },
  { id: 'D10', c: 'D', n: 10, g: 1200, t: 'Señor de la Catacumba', i: '🐉' },
  { id: 'Y1', c: 'Y', n: 1, g: 400, t: 'Rompehielo', i: '❄️' },
  { id: 'Y10', c: 'Y', n: 10, g: 1200, t: 'Corona de escarcha', i: '❄️' },
  { id: 'A1', c: 'A', n: 1, g: 500, t: 'Conquistador de la torre', i: '🗼' },
  { id: 'A10', c: 'A', n: 10, g: 1500, t: 'Señor de la torre', i: '🗼' },
  { id: 'PL1', c: 'PL', n: 1, g: 400, t: 'Fumigador', i: '🐛' },
  { id: 'PL10', c: 'PL', n: 10, g: 1200, t: 'Antídoto viviente', i: '🐛' },
  { id: 'TH1', c: 'TH', n: 1, g: 500, t: 'Pararrayos humano', i: '⚡' },
  { id: 'TH10', c: 'TH', n: 10, g: 1400, t: 'Dueño de la tormenta', i: '⚡' },
  { id: 'VD1', c: 'VD', n: 1, g: 600, t: 'Al otro lado', i: '🕳' },
  { id: 'VD10', c: 'VD', n: 10, g: 1600, t: 'Vacío vencido', i: '🕳' },
  { id: 'XS1', c: 'XS', n: 1, g: 700, t: 'Sangre fría', i: '🩸' },
  { id: 'XS10', c: 'XS', n: 10, g: 1800, t: 'Fin del linaje', i: '🩸' },
  { id: 'PH1', c: 'PH', n: 1, g: 600, t: 'Una cabeza menos', i: '🐍' },
  { id: 'PH10', c: 'PH', n: 10, g: 1600, t: 'Cortacabezas', i: '🐍' },
  { id: 'GL1', c: 'GL', n: 1, g: 600, t: 'Pesca mayor', i: '🌊' },
  { id: 'GL10', c: 'GL', n: 10, g: 1600, t: 'Domador de mares', i: '🌊' },
  { id: 'TA1', c: 'TA', n: 1, g: 700, t: 'Alas cortadas', i: '🦅' },
  { id: 'TA10', c: 'TA', n: 10, g: 1800, t: 'Dueño del cielo', i: '🦅' },
  { id: 'VO1', c: 'VO', n: 1, g: 800, t: 'Sin parpadear', i: '👁' },
  { id: 'VO10', c: 'VO', n: 10, g: 2000, t: 'La Nada te teme', i: '👁' },
  { id: 'XP1', c: 'XP', n: 1, g: 900, t: 'Estaca certera', i: '🦇' },
  { id: 'XP10', c: 'XP', n: 10, g: 2200, t: 'Cazavampiros', i: '🦇' },
  { id: 'g25', c: 'g', n: 25, g: 2000, t: 'Cazagigantes', i: '👑' },
  { id: 'w1', c: 'w', n: 1, g: 100, t: 'Primera victoria', i: '🏆' },
  { id: 'w10', c: 'w', n: 10, g: 400, t: 'Escuadrón probado', i: '🏆' },
  { id: 'w50', c: 'w', n: 50, g: 1500, t: 'Veteranos de guerra', i: '🏆' },
];
export const ACHI = Object.fromEntries(ACH.map((a) => [a.id, a]));
const mayor = (n, a) => `Cruza el portal y derrota ${n > 1 ? `${n} veces ` : ''}${a}.`;
export const ACHD = {
  k: (n) => `Derrota ${n.toLocaleString('es-MX')} enemigos en total.`,
  s: (n) => (n > 1 ? `Derrota ${n} subjefes.` : 'Derrota a tu primer subjefe.'),
  F: (n) =>
    n > 1 ? `Derrota ${n} veces al Acechador del paso como jefe final.` : 'Derrota al Acechador del paso como jefe final.',
  J: (n) => (n > 1 ? `Derrota ${n} veces al Coloso del vacío.` : 'Derrota al Coloso del vacío.'),
  D: (n) => (n > 1 ? `Derrota ${n} veces al Dragón de la Catacumba.` : 'Derrota al Dragón de la Catacumba.'),
  Y: (n) => (n > 1 ? `Derrota ${n} veces al Rey Troll de Escarcha.` : 'Derrota al Rey Troll de Escarcha.'),
  A: (n) => (n > 1 ? `Derrota ${n} veces al Señor del Abismo.` : 'Derrota al Señor del Abismo en lo alto de la torre.'),
  PL: (n) =>
    n > 1 ? `Derrota ${n} veces a la Larva madre de la Cuenca de Peste.` : 'Derrota a la Larva madre de la Cuenca de Peste.',
  TH: (n) =>
    n > 1
      ? `Derrota ${n} veces al Heraldo del trueno de la Cumbre de Tormenta.`
      : 'Derrota al Heraldo del trueno de la Cumbre de Tormenta.',
  VD: (n) =>
    n > 1
      ? `Derrota ${n} veces al Devorador del vacío de la Grieta del Vacío.`
      : 'Derrota al Devorador del vacío de la Grieta del Vacío.',
  XS: (n) =>
    n > 1
      ? `Derrota ${n} veces al Señor de la Sangre del Bastión Carmesí.`
      : 'Derrota al Señor de la Sangre del Bastión Carmesí.',
  PH: (n) => mayor(n, 'a la Hidra de la Ciénaga'),
  GL: (n) => mayor(n, 'al Leviatán de Escarcha'),
  TA: (n) => mayor(n, 'al Ave del Trueno'),
  VO: (n) => mayor(n, 'al Ojo de la Nada'),
  XP: (n) => mayor(n, 'al Primer Vampiro'),
  g: (n) => `Derrota ${n} jefes gigantes (Acechador final o el jefe de un mundo).`,
  w: (n) => (n > 1 ? `Gana ${n} misiones.` : 'Gana tu primera misión.'),
};
export function achVal(a, p, st) {
  const b = st && Array.isArray(st[35]) ? st[35] : [],
    lv = (j) => Math.max(0, +b[j] || 0),
    bk = p.bk || {};
  if (a.c === 'k') return (p.tot.k || 0) + (st ? Math.max(0, +st[13] || 0) : 0);
  if (a.c === 'w') return p.tot.win || 0;
  if (a.c === 'g') return BKK.filter((k) => k !== 's').reduce((t, k) => t + (bk[k] || 0) + lv(BKK.indexOf(k)), 0);
  return (bk[a.c] || 0) + lv(BKK.indexOf(a.c));
}
