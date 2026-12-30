import { EVOLUCIONES } from '../../dominio/partida/evoluciones-catalogo.js';

// Iconos de las evoluciones, de 8×8. Cada letra es un color de su lista (a, b, c…) y el punto, vacío.
const DIBUJOS = {
  plaga: [
    ['#365314', '#a3e635', '#fb923c', '#fef9c3'],
    ['...a....', '..aba.a.', '.abba.aa', '.abcbaba', 'abccbbba', 'abcddcba', '.abddba.', '..aaaa..'],
  ],
  cero: [
    ['#0c4a6e', '#38bdf8', '#ffffff'],
    ['b..bb..b', '.b.cc.b.', '..bccb..', 'bccaaccb', 'bccaaccb', '..bccb..', '.b.cc.b.', 'b..bb..b'],
  ],
  supernova: [
    ['#c2410c', '#fb923c', '#fde68a', '#ffffff'],
    ['a..aa..a', '.abbbba.', '.bccccb.', 'abcddcba', 'abcddcba', '.bccccb.', '.abbbba.', 'a..aa..a'],
  ],
  hidra: [
    ['#14532d', '#22c55e', '#bbf7d0', '#ef4444'],
    ['bb.bb.bb', 'bd.db.db', '.b.bb.b.', '.bb..bb.', '..bbbb..', '.abccba.', '.abccba.', '..aaaa..'],
  ],
  cataclismo: [
    ['#7c2d12', '#f97316', '#38bdf8', '#facc15'],
    ['.....b.c', '....b.c.', '..bb.c.d', '.abbcc.d', '.aab..d.', '..a.ddd.', '....add.', '.....a..'],
  ],
  huracan: [
    ['#475569', '#cbd5e1', '#ffffff'],
    ['..bbb..b', '.b...bcb', 'b..a..b.', 'b.acab..', '..baca.b', '.b..a..b', 'bcb...b.', 'b..bbb..'],
  ],
  fenix: [
    ['#b91c1c', '#f97316', '#fde047', '#ffffff'],
    ['b..cc..b', 'bb.cc.bb', 'abbccbba', 'abbddbba', '.abddba.', '..abba..', '.a.bb.a.', 'a..aa..a'],
  ],
};
function svg([colores, filas]) {
  const trazos = colores.map((color, k) => {
    const letra = 'abcd'[k],
      d = filas.flatMap((fila, y) => [...fila].map((x, i) => (x === letra ? `M${i} ${y}h1v1h-1z` : ''))).join('');
    return `<path fill="${color}" d="${d}"/>`;
  });
  return `<svg viewBox="0 0 8 8" shape-rendering="crispEdges">${trazos.join('')}</svg>`;
}
// En el mismo orden que EVOLUCIONES.
export const ICONOS_EVOLUCION = EVOLUCIONES.map((E) => svg(DIBUJOS[E.id]));
