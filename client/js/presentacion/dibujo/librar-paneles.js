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
// y así sigue señalando el lado correcto. Si el panel llega al centro (en un celular), va debajo de él, o encima si no cabe.
export function librarPaneles({ x, y }, paneles, ancho, abajo) {
  const aire = FLECHA.ancho + FLECHA.aire;
  // Dos vueltas: al esquivar uno puede quedar bajo otro que ya se había revisado.
  for (const r of [...paneles, ...paneles]) {
    if (!tapa(r, x, y)) continue;
    const izquierda = r.left + r.right < ancho,
      nx = izquierda ? r.right + aire : r.left - aire;
    if (izquierda ? nx <= ancho / 2 : nx >= ancho / 2) x = nx;
    else {
      const debajo = r.bottom + FLECHA.alto + FLECHA.aire,
        encima = r.top - FLECHA.alto - FLECHA.aire;
      y = debajo <= abajo ? debajo : encima >= FLECHA.alto ? encima : abajo;
    }
  }
  return { x, y };
}

// Hasta dónde baja la flecha: justo encima de la barra de Vida y Energía. La barra sube cuando salen los botones de aprender
// y cuando la pantalla es baja, por eso se mide. `arriba` es el límite de arriba: siempre queda sitio entre los dos.
export const EFECTOS = 40; // sitio de los efectos (veneno, fuego) que salen encima de la barra; fijo para que la flecha no salte
export const limiteAbajo = (barra, alto, arriba) =>
  Math.max(arriba + 30, (barra.height > 0 ? barra.top : alto) - EFECTOS - FLECHA.alto);
