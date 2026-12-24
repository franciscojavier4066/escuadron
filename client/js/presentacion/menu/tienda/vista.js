import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { itemSvg } from '../../graficos/objetos-iconos.js';
import { mostrarMensaje } from '../mensaje.js';
import { alCambiarPerfil, perfil } from '../perfil.js';
import { crearTiendaVM } from './viewmodel.js';

const vm = crearTiendaVM(perfil);

export function pintarTienda() {
  const { oro, objetos } = vm.estado();
  $('shop').innerHTML = objetos
    .map(
      ({ it, tipo, boton, sePuede }) =>
        `<div class="item" style="--ic:${it.col}"><span class="gem">${itemSvg(it)}</span><span>${it.n}</span><button data-buy="${it.id}" ${sePuede ? '' : 'disabled'}>${boton}</button><small><span class="lv">Nv ${it.lv}</span> · ${tipo} · ${it.d}</small></div>`,
    )
    .join('');
  $('goldPill').textContent = oro;
}
export function iniciarTienda() {
  alPulsar('shop', { buy: (id) => mostrarMensaje(vm.comprar(id)) });
  alCambiarPerfil(pintarTienda);
}
