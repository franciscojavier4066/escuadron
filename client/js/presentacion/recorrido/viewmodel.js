// Prepara cada parada y calcula dónde va la tarjeta. No toca la pantalla.
const MARGEN = 12;

export function vistaParada(paradas, i, { suelta = false, siguiente = null } = {}) {
  const ultima = i === paradas.length - 1,
    { id, titulo, texto, donde } = paradas[i];
  if (suelta)
    return {
      id,
      titulo,
      texto,
      donde,
      etiqueta: '¿Para qué sirve?',
      acciones: [{ id: 'cerrar', texto: 'Entendido', principal: true }],
    };
  return {
    id,
    titulo,
    texto,
    donde,
    etiqueta: `${i + 1} de ${paradas.length}`,
    acciones: [
      ...(ultima
        ? siguiente
          ? [siguiente]
          : [{ id: 'cerrar', texto: 'Terminar', principal: true }]
        : [{ id: 'sigue', texto: 'Siguiente', principal: true }]),
      ...(i ? [{ id: 'antes', texto: 'Anterior' }] : []),
      ...(ultima && !siguiente ? [] : [{ id: 'cerrar', texto: ultima ? 'Terminar' : 'Salir' }]),
    ],
  };
}
// Un solo rectángulo que cubre todos, recortado a la pantalla.
export function unir(rects, ancho, alto) {
  const x = Math.max(4, Math.min(...rects.map((r) => r.left)) - 6),
    y = Math.max(4, Math.min(...rects.map((r) => r.top)) - 6),
    x2 = Math.min(ancho - 4, Math.max(...rects.map((r) => r.right)) + 6),
    y2 = Math.min(alto - 4, Math.max(...rects.map((r) => r.bottom)) + 6);
  return { x, y, w: Math.max(0, x2 - x), h: Math.max(0, y2 - y) };
}
// Abajo, arriba o a un lado de lo iluminado; si no cabe, encima de su parte de abajo.
export function ubicar(zona, tarjeta, ancho, alto) {
  const enX = (x) => Math.max(MARGEN, Math.min(ancho - tarjeta.w - MARGEN, x)),
    enY = (y) => Math.max(MARGEN, Math.min(alto - tarjeta.h - MARGEN, y)),
    centroX = enX(zona.x + zona.w / 2 - tarjeta.w / 2),
    abajo = zona.y + zona.h + MARGEN,
    arriba = zona.y - tarjeta.h - MARGEN,
    derecha = zona.x + zona.w + MARGEN,
    izquierda = zona.x - tarjeta.w - MARGEN;
  if (abajo + tarjeta.h <= alto - MARGEN) return { x: centroX, y: abajo };
  if (arriba >= MARGEN) return { x: centroX, y: arriba };
  if (derecha + tarjeta.w <= ancho - MARGEN) return { x: derecha, y: enY(zona.y) };
  if (izquierda >= MARGEN) return { x: izquierda, y: enY(zona.y) };
  return { x: centroX, y: alto - tarjeta.h - MARGEN };
}
