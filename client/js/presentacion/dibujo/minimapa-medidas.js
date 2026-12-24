import { WW } from '../../dominio/comun/constantes.js';
import { WH } from '../../dominio/mundos/mapa.js';

// Dónde se dibuja el minimapa dentro de una pantalla de ese tamaño.
export function medidasMinimapa(ancho, alto) {
  const h = Math.min(300, alto * 0.45),
    w = (h * WW) / WH;
  return { x: ancho - w - 12, y: 12, w, h };
}
