// Icono de 8×8 a partir de [colores, filas]: cada letra es un color de su lista (a, b, c…) y el punto, vacío.
export function iconoDeLetras([colores, filas]) {
  const trazos = colores.map((color, k) => {
    const letra = 'abcd'[k],
      d = filas.flatMap((fila, y) => [...fila].map((x, i) => (x === letra ? `M${i} ${y}h1v1h-1z` : ''))).join('');
    return `<path fill="${color}" d="${d}"/>`;
  });
  return `<svg viewBox="0 0 8 8" shape-rendering="crispEdges">${trazos.join('')}</svg>`;
}
