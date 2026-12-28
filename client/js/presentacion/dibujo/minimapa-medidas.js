import { WW } from '../../dominio/comun/constantes.js';
import { WH } from '../../dominio/mundos/mapa.js';

const MAS_ANCHO = 290; // un mapa de una sola zona es más ancho que alto: sin tope taparía media pantalla
// Dónde se dibuja el minimapa dentro de una pantalla de ese tamaño.
// `chico`: en un celular, para dejar sitio a los botones de abajo.
export function medidasMinimapa(ancho, alto, chico = false) {
  const h = Math.min(300, alto * (chico ? 0.33 : 0.45), ((chico ? 170 : MAS_ANCHO) * WH) / WW),
    w = (h * WW) / WH;
  return { x: ancho - w - 12, y: 12, w, h };
}
