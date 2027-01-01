import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { itemSvg } from '../../graficos/objetos-iconos.js';
import { mostrarMensaje } from '../mensaje.js';

// La ventana que enseña qué da una pieza y cuánto cuesta. Nada se gasta hasta pulsar «Forjar».
let vm;

const rolHtml = ({ rol, sirve }) =>
  rol ? `<p class="af-rol ${sirve ? '' : 'no'}">Solo para ${rol}${sirve ? '' : ': a tu héroe de ahora no le sirve'}</p>` : '';
const costoHtml = (c) =>
  `<span class="${c.alcanza ? '' : 'falta'}"><b>${c.cuesta} ${c.n}</b>${c.alcanza ? `Tienes ${c.tengo}` : `Te faltan ${c.cuesta - c.tengo}`}</span>`;
const piezaHtml = (s) =>
  `<div class="af-cabeza">${itemSvg(s.it, 56)}<div><h2 id="avisoForjaT">${s.it.n}</h2><p>${s.tipo} · funciona desde el nivel ${s.it.lv} de la misión</p><p style="color:${s.set.c}">${s.set.n}: ${s.set.tengo === 1 ? 'tienes 1 pieza' : `tienes ${s.set.tengo} piezas`}</p>${rolHtml(s)}</div></div><div class="af-da">${s.estadisticas.map((e) => `<span class="${e.baja ? 'baja' : ''}"><b>${e.valor}</b>${e.n}</span>`).join('')}</div>${s.yaLaTiene ? '<p>✓ Ya la tienes.</p>' : `<div class="af-costo">${s.costo.map(costoHtml).join('')}</div>`}`;
const botonesHtml = (s) =>
  `<div class="rowc"><button type="button" class="btn" data-cancelar="1">${s.yaLaTiene ? 'Cerrar' : 'Cancelar'}</button>${s.yaLaTiene ? '' : `<button type="button" class="btn pri" data-aceptar="1" ${s.sePuede ? '' : 'disabled'}>Forjar</button>`}</div>`;

function pintar() {
  const s = vm.elegida(),
    aviso = $('avisoForja');
  aviso.hidden = !s;
  $('menu').inert = !!s;
  aviso.innerHTML = s ? `<div class="ap-caja">${piezaHtml(s)}${botonesHtml(s)}</div>` : '';
  // El foco empieza en lo que no gasta nada.
  aviso.querySelector('[data-cancelar]')?.focus({ preventScroll: true });
}
function cerrar() {
  vm.soltar();
  pintar();
}
export function mirarPieza(id) {
  vm.mirar(id);
  pintar();
}
function aceptar() {
  const mensaje = vm.forjarElegida();
  pintar();
  mostrarMensaje(mensaje);
}
export function iniciarAvisoForja(viewmodel) {
  vm = viewmodel;
  alPulsar('avisoForja', { aceptar, cancelar: cerrar });
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || $('avisoForja').hidden) return;
    e.preventDefault(); // la app de Android sabe así que «atrás» ya sirvió para cerrar algo
    cerrar();
  });
}
