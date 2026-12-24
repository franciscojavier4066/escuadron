// Cascos, armaduras y escudos quitan velocidad de movimiento, más cuanto mejor es su calidad (pedido de Francisco).
// Por calidad: Normal, Mejorado, Épico y Diabólico.
export const PESO = [-0.01, -0.02, -0.03, -0.04];
// Las piezas de set (Dragón y Hielo) están por encima de Diabólico.
export const PESO_SET = -0.05;

const TEXTO = /−\d+ % de velocidad de movimiento/;

// El objeto con el peso de su calidad, en estadísticas y en descripción. Los que no pesan y los de set no cambian.
export function conPeso(it, q) {
  if (!q || it.set || !(it.s.ms < 0)) return it;
  const ms = PESO[q];
  return { ...it, s: { ...it.s, ms }, d: it.d.replace(TEXTO, `−${Math.round(-ms * 100)} % de velocidad de movimiento`) };
}
