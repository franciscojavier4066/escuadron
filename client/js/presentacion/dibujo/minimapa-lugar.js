import { tactil } from '../comun/tactil.js';
import { H2, ORILLA_DERECHA, W, ZOOM } from '../partida/lienzo.js';
import { medidasMinimapa } from './minimapa-medidas.js';

// Dónde está el minimapa ahora: en el lienzo y en la página.
export const minimapaEnLienzo = () => medidasMinimapa(W - ORILLA_DERECHA, H2, tactil());
export function minimapaEnPagina() {
  const { x, y, w, h } = minimapaEnLienzo();
  return { left: x * ZOOM, top: y * ZOOM, right: (x + w) * ZOOM, bottom: (y + h) * ZOOM };
}
