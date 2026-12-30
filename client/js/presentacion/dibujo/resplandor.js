import { ESCALA, cx } from '../partida/lienzo.js';
import { medidas, pasoDeBrillo } from './resplandor-medidas.js';

// Una figura con su resplandor, pintada una sola vez y reutilizada en cada cuadro. Un shadowBlur por cuadro cuesta mucho en
// un celular: en las arenas quitaba de 5 a 8 cuadros por segundo.
const dibujadas = new Map();
let escalaUsada = 0;

// clave: qué figura es. medio: hasta dónde llega desde su centro. dibujar(q): la pinta alrededor de (0, 0).
export function conResplandor(clave, { medio, brillo, color }, dibujar) {
  if (escalaUsada !== ESCALA) {
    dibujadas.clear();
    escalaUsada = ESCALA;
  }
  const b = pasoDeBrillo(brillo),
    { px, mundo } = medidas(medio, b, escalaUsada),
    llave = `${clave}|${color}|${b}`;
  let im = dibujadas.get(llave);
  if (!im) {
    im = document.createElement('canvas');
    im.width = im.height = px * 2;
    const q = im.getContext('2d');
    q.setTransform(escalaUsada, 0, 0, escalaUsada, px, px);
    q.imageSmoothingEnabled = false;
    q.shadowColor = color;
    q.shadowBlur = b;
    dibujar(q);
    dibujadas.set(llave, im);
  }
  cx.imageSmoothingEnabled = false;
  cx.drawImage(im, -mundo, -mundo, mundo * 2, mundo * 2);
}
