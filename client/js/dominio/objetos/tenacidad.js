// Las capas dan tenacidad: acorta lo que duran la lentitud y el congelado, más cuanto mejor es su calidad (pedido de Francisco).
// Por calidad: Normal, Mejorado, Épico y Diabólico.
export const TENACIDAD = [0.1, 0.15, 0.2, 0.25];
// Las capas de set (Dragón y Hielo) están por encima de Diabólico.
export const TENACIDAD_SET = 0.3;

const TEXTO = /\+\d+ % de tenacidad/;

// El objeto con la tenacidad de su calidad, en estadísticas y en descripción. Los que no la dan y los de set no cambian.
export function conTenacidad(it, q) {
  if (!q || it.set || !it.s.ten) return it;
  const ten = TENACIDAD[q] + (it.tenMas || 0); // `tenMas`: lo que esa capa da de más
  return { ...it, s: { ...it.s, ten }, d: it.d.replace(TEXTO, `+${Math.round(ten * 100)} % de tenacidad`) };
}
