import { $, esc, teclas } from '../comun/dom.js';
import { minimapaEnPagina } from '../dibujo/minimapa-lugar.js';
import { vitalesEnPagina } from '../dibujo/vitales.js';
import { ubicar, unir } from './viewmodel.js';

// Ilumina una parte de la pantalla y pone la explicación al lado.
let zona = null;
const EN_LIENZO = { minimapa: minimapaEnPagina, heroe: vitalesEnPagina }; // lo que no es un elemento de la página
const visibles = (donde) =>
  donde
    .map((s) => document.querySelector(s))
    .filter((e) => e && e.offsetWidth > 0)
    .map((e) => e.getBoundingClientRect());

function rectangulos(donde) {
  return EN_LIENZO[donde] ? [EN_LIENZO[donde]()] : visibles(donde);
}
export function acomodarRecorrido() {
  if (!zona) return;
  const r = rectangulos(zona),
    hueco = $('recHueco'),
    tarjeta = $('recTarjeta'),
    z = r.length ? unir(r, innerWidth, innerHeight) : { x: innerWidth / 2, y: innerHeight / 3, w: 0, h: 0 },
    p = ubicar(z, { w: tarjeta.offsetWidth, h: tarjeta.offsetHeight }, innerWidth, innerHeight);
  Object.assign(hueco.style, { left: z.x + 'px', top: z.y + 'px', width: z.w + 'px', height: z.h + 'px' });
  Object.assign(tarjeta.style, { left: p.x + 'px', top: p.y + 'px' });
}
export function pintarParada(v) {
  zona = v.donde;
  $('recTarjeta').innerHTML =
    `<small>${esc(v.etiqueta)}</small><b>${esc(v.titulo)}</b><p>${teclas(v.texto)}</p><div class="tub">` +
    v.acciones
      .map((a) => `<button type="button" class="btn${a.principal ? ' pri' : ''}" data-rec="${a.id}">${esc(a.texto)}</button>`)
      .join('') +
    '</div>';
  $('rec').style.display = 'block';
  if (!EN_LIENZO[zona]) {
    const el = document.querySelector(zona[0]),
      alto = el?.getBoundingClientRect().height || 0;
    // Lo que no cabe en pantalla se muestra desde su inicio.
    if (el?.closest('#menu') && !el.closest('#barraMision'))
      scrollBy(0, el.getBoundingClientRect().top - (alto > innerHeight * 0.5 ? 70 : innerHeight * 0.25));
  }
  acomodarRecorrido();
}
export function cerrarVistaRecorrido() {
  zona = null;
  $('rec').style.display = 'none';
}
