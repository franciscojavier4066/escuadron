// Aparta una flecha del borde para que ningún panel de la pantalla la tape. Solo hace cuentas: no toca la página.
export const FLECHA = { alto: 50, ancho: 48, aire: 6 }; // lo que ocupa desde su centro, con la punta y el texto

const tapa = (r, x, y) =>
  r.width > 0 &&
  r.height > 0 &&
  x + FLECHA.ancho > r.left &&
  x - FLECHA.ancho < r.right &&
  y + FLECHA.alto > r.top &&
  y - FLECHA.alto < r.bottom;

// `paneles`: rectángulos { left, right, top, bottom, width, height }. La flecha se mueve hacia el centro, a la misma altura,
// y así sigue señalando el lado correcto. Si el panel llega al centro (en un celular), va debajo de él.
export function librarPaneles({ x, y }, paneles, ancho, abajo) {
  const aire = FLECHA.ancho + FLECHA.aire;
  for (const r of paneles) {
    if (!tapa(r, x, y)) continue;
    const izquierda = r.left + r.right < ancho,
      nx = izquierda ? r.right + aire : r.left - aire;
    if (izquierda ? nx <= ancho / 2 : nx >= ancho / 2) x = nx;
    else y = Math.min(abajo, r.bottom + FLECHA.alto + FLECHA.aire);
  }
  return { x, y };
}
