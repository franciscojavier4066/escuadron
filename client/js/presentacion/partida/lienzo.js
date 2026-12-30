import { $ } from '../comun/dom.js';
import { alCambiarTactil, tactil } from '../comun/tactil.js';

export const cv = $('cv'),
  cx = cv.getContext('2d');
const ALTO_VISIBLE = 500, // en un celular la cámara se aleja hasta ver esta altura del mapa
  ACERCADO_MINIMO = 0.55;
// W y H2: tamaño de la pantalla en unidades del mapa. Un píxel de la página son 1 / ZOOM unidades.
export let W = 800,
  H2 = 600,
  ZOOM = 1,
  ESCALA = 1, // píxeles del lienzo por unidad del mapa
  ORILLA_DERECHA = 0; // lo que se come la cámara o la esquina redonda del celular, en unidades del mapa
function resize() {
  const d = Math.min(2, devicePixelRatio || 1);
  ZOOM = tactil() ? Math.max(ACERCADO_MINIMO, Math.min(1, innerHeight / ALTO_VISIBLE)) : 1;
  ESCALA = d * ZOOM;
  W = innerWidth / ZOOM;
  H2 = innerHeight / ZOOM;
  ORILLA_DERECHA = (innerWidth - $('orillas').getBoundingClientRect().right) / ZOOM;
  cv.width = innerWidth * d;
  cv.height = innerHeight * d;
  cx.setTransform(ESCALA, 0, 0, ESCALA, 0, 0);
}
// Dónde cae en el lienzo un elemento de la página.
export function rectEnLienzo(el) {
  const { left, top, right, bottom, width, height } = el.getBoundingClientRect();
  return {
    left: left / ZOOM,
    top: top / ZOOM,
    right: right / ZOOM,
    bottom: bottom / ZOOM,
    width: width / ZOOM,
    height: height / ZOOM,
  };
}
export function iniciarLienzo() {
  addEventListener('resize', resize);
  addEventListener('orientationchange', () => setTimeout(resize, 350)); // Safari avisa del giro antes de cambiar el tamaño
  alCambiarTactil(resize);
  resize();
}
