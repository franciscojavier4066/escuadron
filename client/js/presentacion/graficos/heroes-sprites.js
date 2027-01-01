import { SIN_EQUIPO, claveAspecto } from '../../dominio/objetos/aspecto.js';
import { cx } from '../partida/lienzo.js';
import { componerHeroe } from './heroe/componer.js';
import { FIGURA } from './heroe/figuras.js';
import { pCanvas } from './pixel.js';
import { rayosHtml } from './rayos/rayos.js';

// El dibujo del héroe con lo que lleva puesto. Lo usan el menú, la partida y los compañeros de sala.
const TOPE = 60; // equipos distintos que se guardan ya dibujados
const guardados = new Map();

// Cada pose se dibuja la primera vez que hace falta.
function dibujosDe(id, aspecto) {
  const heroe = FIGURA[id] ? id : 'luchador',
    clave = heroe + ':' + claveAspecto(aspecto);
  let d = guardados.get(clave);
  if (d)
    guardados.delete(clave); // vuelve a entrar al final: así sale primero el que menos se usa
  else d = { heroe, aspecto, poses: {}, url: '' };
  guardados.set(clave, d);
  if (guardados.size > TOPE) guardados.delete(guardados.keys().next().value);
  return d;
}
const poseLista = (d, pose) => (d.poses[pose] ??= pCanvas(componerHeroe(d.heroe, pose, d.aspecto)));

export const heroImg = (id, s = 1.6, aspecto = SIN_EQUIPO) => {
  const d = dibujosDe(id, aspecto),
    lado = Math.round(28 * s);
  d.url ||= poseLista(d, 'quieto').toDataURL();
  return `<img src="${d.url}" width="${lado}" height="${lado}" alt="" style="image-rendering:pixelated;vertical-align:middle">`;
};
// El mismo dibujo con los rayos de sus piezas y piedras desde +7 (`rayos`: ver dominio/objetos/rayos.js).
export const heroImgConRayos = (id, s, aspecto, rayos) =>
  `<span class="con-rayos">${heroImg(id, s, aspecto)}${rayosHtml(rayos, s)}</span>`;
function poseDe(o) {
  if (o.hide) return 'sinArma';
  if (o.atk) return 'ataque';
  if (o.wind) return 'prepara';
  if (o.sw != null) return o.sw > 0 ? 'pasoA' : 'pasoB';
  return 'quieto';
}
export function drawHeroSpr(id, o, aspecto = SIN_EQUIPO) {
  const k = 4.4;
  cx.imageSmoothingEnabled = false;
  cx.drawImage(poseLista(dibujosDe(id, aspecto), poseDe(o)), -14 * k, -17 * k - (o.bob || 0), 28 * k, 28 * k);
  return true;
}
