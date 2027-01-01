import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { itemSvg } from '../../graficos/objetos-iconos.js';
import { mostrarMensaje } from '../mensaje.js';

// La ventana que enseña qué da un objeto y cuánto cuesta. Nada se gasta hasta pulsar el botón naranja.
// La usan la Forja y la Tienda: cada una pasa su ViewModel con mirar, soltar, elegido y aceptarElegido.
let vm;

const rolHtml = ({ rol, sirve }) =>
  rol ? `<p class="ao-rol ${sirve ? '' : 'no'}">Solo para ${rol}${sirve ? '' : ': a tu héroe de ahora no le sirve'}</p>` : '';
const setHtml = (S) =>
  S ? `<p style="color:${S.c}">${S.n}: ${S.tengo === 1 ? 'tienes 1 pieza' : `tienes ${S.tengo} piezas`}</p>` : '';
const costoHtml = (c) =>
  `<span class="${c.alcanza ? '' : 'falta'}"><b>${c.cuesta} ${c.n}</b>${c.alcanza ? `Tienes ${c.tengo}` : `Te faltan ${c.cuesta - c.tengo}`}</span>`;
const objetoHtml = (s) =>
  `<div class="ao-cabeza">${itemSvg(s.it, 56)}<div><h2 id="avisoObjetoT">${s.it.n}</h2><p>${s.tipo} · funciona desde el nivel ${s.it.lv} de la misión</p>${setHtml(s.set)}${s.pareja ? `<p>Va con ${s.pareja}</p>` : ''}${rolHtml(s)}</div></div><div class="ao-da">${s.estadisticas.map((e) => `<span class="${e.baja ? 'baja' : ''}"><b>${e.valor}</b>${e.n}</span>`).join('')}</div>${s.yaLaTiene ? '<p>✓ Ya es tuyo.</p>' : `<div class="ao-costo">${s.costo.map(costoHtml).join('')}</div>`}`;
const botonesHtml = (s) =>
  `<div class="rowc"><button type="button" class="btn" data-cancelar="1">${s.yaLaTiene ? 'Cerrar' : 'Cancelar'}</button>${s.yaLaTiene ? '' : `<button type="button" class="btn pri" data-aceptar="1" ${s.sePuede ? '' : 'disabled'}>${s.boton}</button>`}</div>`;

function pintar() {
  const s = vm.elegido(),
    aviso = $('avisoObjeto');
  aviso.hidden = !s;
  $('menu').inert = !!s;
  aviso.innerHTML = s ? `<div class="ap-caja">${objetoHtml(s)}${botonesHtml(s)}</div>` : '';
  // El foco empieza en lo que no gasta nada.
  aviso.querySelector('[data-cancelar]')?.focus({ preventScroll: true });
}
function cerrar() {
  vm.soltar();
  pintar();
}
export function mirarObjeto(viewmodel, id) {
  vm = viewmodel;
  vm.mirar(id);
  pintar();
}
function aceptar() {
  const mensaje = vm.aceptarElegido();
  pintar();
  mostrarMensaje(mensaje);
}
export function iniciarAvisoObjeto() {
  alPulsar('avisoObjeto', { aceptar, cancelar: cerrar });
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || $('avisoObjeto').hidden) return;
    e.preventDefault(); // la app de Android sabe así que «atrás» ya sirvió para cerrar algo
    cerrar();
  });
}
