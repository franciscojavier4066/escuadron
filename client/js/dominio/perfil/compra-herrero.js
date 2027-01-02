import { PRECIO_MATERIAL, SUERTE_POR_COMPRAR } from '../objetos/precios.js';

// Comprarle al herrero los materiales que faltan para una mejora. `costo` es el de smCost y `hay`, lo disponible.
// Solo vende lo que falta. Devuelve null si no falta ninguno, o:
// { oro: lo que cobra por ellos, materiales: [[material, cantidad, oro], …], costo: el de la mejora con la compra hecha }.
export function compraAlHerrero(costo, hay) {
  const materiales = costo.m
    .map(([i, n]) => [i, Math.max(0, n - hay.materiales[i])])
    .filter(([, n]) => n)
    .map(([i, n]) => [i, n, n * PRECIO_MATERIAL[i]]);
  if (!materiales.length) return null;
  const oro = materiales.reduce((suma, [, , precio]) => suma + precio, 0);
  return {
    oro,
    materiales,
    costo: {
      // Son puntos: de 90 % baja a 80 %. Se redondea para no arrastrar decimales como 0.7000000000000001.
      p: Math.max(0, Math.round((costo.p - SUERTE_POR_COMPRAR) * 100) / 100),
      g: costo.g + oro,
      m: costo.m.map(([i, n]) => [i, Math.min(n, hay.materiales[i])]),
    },
  };
}
