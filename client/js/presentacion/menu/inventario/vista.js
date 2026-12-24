import { GEMLV } from '../../../dominio/objetos/piedras.js';
import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { gemSvg } from '../../graficos/iconos.js';
import { itemSvg } from '../../graficos/objetos-iconos.js';
import { mostrarMensaje } from '../mensaje.js';
import { alCambiarPerfil, perfil } from '../perfil.js';
import { crearInventarioVM } from './viewmodel.js';

const vm = crearInventarioVM(perfil);

const casilla = (f, elegido) =>
  `<button type="button" class="ig ${f.equipado ? 'eq' : ''} ${f.id === elegido ? 'sel' : ''} ${f.sirve ? '' : 'no'}" style="--ic:${f.calidad?.c ?? f.it.col}" data-isel="${f.id}" title="${f.it.n}${f.mejora ? ' +' + f.mejora : ''} · ${f.tipo} · Nivel ${f.it.lv}${f.equipado ? ' · equipado' : ''}">${itemSvg(f.it, 38)}<i>Nv ${f.it.lv}</i>${f.mejora ? `<em>+${f.mejora}</em>` : ''}${f.equipado ? '<b>✔</b>' : ''}</button>`;

function huecoHtml(id, h) {
  if (!h) return '';
  if (h.puesta)
    return `<div class="sock">${gemSvg(h.puesta.k, 18)}<b style="color:${h.puesta.c}">${h.puesta.n}</b><span>(funciona en nivel ${GEMLV})</span><button type="button" data-unsock="${id}">Sacar</button></div>`;
  return `<div class="sock"><span>Hueco para piedra:</span>${h.libres.length ? h.libres.map((g) => `<button type="button" data-sock="${id}" data-g="${g.k}" title="${g.n}: ${g.d}">${gemSvg(g.k, 16)}</button>`).join('') : '<i>vacío</i>'}</div>`;
}
// Estadísticas extra y pasiva; también las usa la lista de piezas equipadas.
export const extrasHtml = (f) =>
  (f.extras ? `<br><span style="color:${f.extras.c}">${f.extras.texto}</span>` : '') +
  (f.pasiva ? `<br><b style="color:#ff3b5c">${f.pasiva.n}:</b> ${f.pasiva.d}` : '');

const detalleHtml = (f) =>
  `<div class="item ${f.equipado ? 'eq' : ''}" style="--ic:${f.it.col}"><span class="gem">${itemSvg(f.it)}</span><span>${f.it.n}${f.mejora ? ` <b style="color:#fbbf24">+${f.mejora}</b>` : ''}${f.calidad ? ` <b style="color:${f.calidad.c}">${f.calidad.n}</b>` : ''}${f.set ? ` <b style="color:${f.set.c}">${f.set.q}</b><span class="settag" style="border-color:${f.set.c};color:${f.set.c}">${f.set.n}</span>` : ''}${f.rol ? `<span class="settag" style="${f.sirve ? '' : 'border-color:#64748b;color:#94a3b8'}">Solo ${f.rol}</span>` : ''}</span><button data-eq="${f.id}">${f.equipado ? 'Quitar' : 'Equipar'}</button><small><span class="lv">Nv ${f.it.lv}</span> · ${f.tipo} · ${f.it.d}${extrasHtml(f)}${huecoHtml(f.id, f.hueco)}</small></div>`;

export function pintarInventario() {
  const { objetos, elegido, detalle } = vm.estado();
  $('inv').innerHTML = detalle
    ? `<div class="igrid">${objetos.map((f) => casilla(f, elegido)).join('')}</div><p class="slotinfo" style="margin:0 0 6px">Toca un objeto para ver qué hace. Tócalo otra vez para ponértelo o quitártelo.</p>${detalleHtml(detalle)}`
    : '<p class="empty">Aún no tienes objetos. Los sueltan los monstruos y también se compran con oro.</p><button type="button" class="btn pri" data-ir="tienda">Ir a la tienda</button>';
}
export function iniciarInventario() {
  alPulsar('inv', {
    sock: (id, b) => mostrarMensaje(vm.colocarPiedra(id, b.dataset.g)),
    unsock: (id) => vm.sacarPiedra(id),
    eq: (id) => mostrarMensaje(vm.alternar(id)),
    isel: (id) => {
      const mensaje = vm.tocar(id);
      pintarInventario();
      mostrarMensaje(mensaje);
    },
  });
  alCambiarPerfil(pintarInventario);
}
