import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { itemSvg } from '../../graficos/objetos-iconos.js';
import { mostrarMensaje } from '../mensaje.js';
import { alCambiarPerfil, perfil } from '../perfil.js';
import { segmentosHtml } from '../segmentos/html.js';
import { crearTiendaVM } from './viewmodel.js';

const vm = crearTiendaVM(perfil);

const objetoHtml = ({ it, tipo, pareja, boton, sePuede }) =>
  `<div class="item" style="--ic:${it.col}"><span class="gem">${itemSvg(it)}</span><span>${it.n}</span><button data-buy="${it.id}" ${sePuede ? '' : 'disabled'}>${boton}</button><small><span class="lv">Nv ${it.lv}</span> · ${tipo} · ${it.d}${pareja ? ` · Va con ${pareja}` : ''}</small></div>`;

export function pintarTienda() {
  const { oro, segmentos, grupos } = vm.estado();
  $('shop').innerHTML =
    segmentosHtml(segmentos) +
    grupos.map((g) => `<h4 class="segt">${g.n}</h4><div class="inv">${g.objetos.map(objetoHtml).join('')}</div>`).join('');
  $('goldPill').textContent = oro;
}
export function verEnTienda(segmento) {
  vm.verSegmento(segmento);
  pintarTienda();
}
export function iniciarTienda() {
  alPulsar('shop', { seg: verEnTienda, buy: (id) => mostrarMensaje(vm.comprar(id)) });
  alCambiarPerfil(pintarTienda);
}
