// Lo que queda de una raya horizontal fuera de un círculo: ninguno, uno o dos tramos [x, largo].
// Así la tormenta de una arena no necesita recortar el lienzo, que en un celular cuesta la cuarta parte de los cuadros.
export function fueraDelCirculo(x, largo, y, c, r) {
  const dy = y - c.y;
  if (Math.abs(dy) >= r) return [[x, largo]];
  const m = Math.sqrt(r * r - dy * dy),
    izquierda = Math.min(largo, c.x - m - x),
    derecha = Math.max(x, c.x + m),
    tramos = [];
  if (izquierda > 0) tramos.push([x, izquierda]);
  if (derecha < x + largo) tramos.push([derecha, x + largo - derecha]);
  return tramos;
}
// ¿El círculo tapa todo el rectángulo? Entonces no se ve nada de lo de afuera.
export const tapaTodo = (c, r, x, y, ancho, alto) =>
  Math.hypot(Math.max(c.x - x, x + ancho - c.x), Math.max(c.y - y, y + alto - c.y)) <= r;
