import { EXITO_AL_QUITAR, GEMLV } from '../../../dominio/objetos/piedras.js';
import { PRECIO_LIMPIAR, PRECIO_QUITAR_PIEDRA } from '../../../dominio/objetos/precios.js';
import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { gemSvg } from '../../graficos/iconos.js';
import { itemSvg } from '../../graficos/objetos-iconos.js';
import { barraEfectividad, claseEfectividad, textoEfectividad } from '../equipo/efectividad.js';
import { mostrarMensaje } from '../mensaje.js';
import { alCambiarPerfil, perfil } from '../perfil.js';
import { preguntar } from '../aviso-piedra/vista.js';
import { irA } from '../pestanas/vista.js';
import { TODO } from '../segmentos/filtro.js';
import { segmentosHtml } from '../segmentos/html.js';
import { verEnTienda } from '../tienda/vista.js';
import { crearInventarioVM } from './viewmodel.js';

const vm = crearInventarioVM(perfil);

const casilla = (f, elegido) =>
  `<button type="button" class="ig ${f.equipado ? 'eq' : ''} ${f.id === elegido ? 'sel' : ''} ${f.sirve ? '' : 'no'} ${claseEfectividad(f.estado)}" style="--ic:${f.calidad?.c ?? f.it.col}" data-isel="${f.id}" title="${f.it.n}${f.mejora ? ' +' + f.mejora : ''} · ${f.tipo} · Nivel ${f.it.lv}${f.equipado ? ' · equipado' : ''} · ${textoEfectividad(f)}">${itemSvg(f.it, 38)}<i>Nv ${f.it.lv}</i>${f.mejora ? `<em>+${f.mejora}</em>` : ''}${f.equipado ? '<b>✔</b>' : ''}${barraEfectividad(f)}</button>`;

// Los botones solo preguntan: el aviso con el riesgo y el precio está en piedras/.
const HUECO = {
  puesta: (id, { piedra: g }) =>
    `${gemSvg(g.k, 18)}<b style="color:${g.c}">${g.n}</b><span>${g.d} (desde nivel ${GEMLV})</span><button type="button" data-unsock="${id}">Sacar · ${PRECIO_QUITAR_PIEDRA} oro · ${100 - EXITO_AL_QUITAR} % se rompe</button>`,
  sucio: (id) =>
    `<span class="eft nula">Hueco sucio: se rompió una piedra</span><button type="button" data-limpia="${id}">Limpiar · ${PRECIO_LIMPIAR} oro</button>`,
  cerrado: (id, { precio }) =>
    `<span>Sin hueco para piedra</span><button type="button" data-abre="${id}">Abrir hueco · ${precio} oro</button>`,
  libre: (id, _, piedras) =>
    `<span>Hueco para piedra:</span>${piedras.length ? piedras.map((g) => `<button type="button" data-sock="${id}" data-g="${g.codigo}" title="${g.n}: ${g.d}" aria-label="Colocar ${g.n}">${gemSvg(g.k, 16)}${g.nivel ? `+${g.nivel}` : ''}</button>`).join('') : '<i>vacío</i>'}`,
};
const huecoHtml = (id, h, piedras) => (h ? `<div class="sock">${HUECO[h.estado](id, h, piedras)}</div>` : '');
const efectividadHtml = (f) =>
  `<div class="sock"><span class="eft ${f.estado}">${textoEfectividad(f)}</span>${f.reparar ? `<button type="button" data-rep="${f.id}">Reparar · ${f.reparar} oro</button>` : ''}</div>`;
// Estadísticas extra y pasiva; también las usa la lista de piezas equipadas.
export const extrasHtml = (f) =>
  (f.extras ? `<br><span style="color:${f.extras.c}">${f.extras.texto}</span>` : '') +
  (f.pasiva ? `<br><b style="color:#ff3b5c">${f.pasiva.n}:</b> ${f.pasiva.d}` : '');

const detalleHtml = (f) =>
  `<div class="item ${f.equipado ? 'eq' : ''}" style="--ic:${f.it.col}"><span class="gem">${itemSvg(f.it)}</span><span>${f.it.n}${f.mejora ? ` <b style="color:#fbbf24">+${f.mejora}</b>` : ''}${f.calidad ? ` <b style="color:${f.calidad.c}">${f.calidad.n}</b>` : ''}${f.set ? ` <b style="color:${f.set.c}">${f.set.q}</b><span class="settag" style="border-color:${f.set.c};color:${f.set.c}">${f.set.n}</span>` : ''}${f.rol ? `<span class="settag" style="${f.sirve ? '' : 'border-color:#64748b;color:#94a3b8'}">Solo ${f.rol}</span>` : ''}</span><button data-eq="${f.id}">${f.equipado ? 'Quitar' : 'Equipar'}</button><small><span class="lv">Nv ${f.it.lv}</span> · ${f.tipo} · ${f.it.d}${extrasHtml(f)}${efectividadHtml(f)}${huecoHtml(f.id, f.hueco, f.piedras)}</small></div>`;

const grupoHtml = (g, elegido) =>
  `<h4 class="segt">${g.n}</h4><div class="igrid">${g.objetos.map((f) => casilla(f, elegido)).join('')}</div>`;
const IR_A_TIENDA = '<button type="button" class="btn sec" data-comprar="1">Ver en la tienda</button>';

export function pintarInventario() {
  const s = vm.estado();
  if (s.vacio) {
    $('inv').innerHTML =
      `<p class="empty">Aún no tienes objetos. Los sueltan los monstruos y también se compran con oro.</p>${IR_A_TIENDA}`;
    return;
  }
  $('inv').innerHTML =
    segmentosHtml(s.segmentos) +
    (s.detalle
      ? `${s.grupos.map((g) => grupoHtml(g, s.elegido)).join('')}<div class="idet"><p class="slotinfo">Toca un objeto para ver qué hace. Tócalo otra vez para ponértelo o quitártelo.</p>${detalleHtml(s.detalle)}</div>`
      : `<p class="empty">No tienes ${s.segmento.n.toLowerCase()}.</p>${IR_A_TIENDA}`);
}
// Lo llaman las casillas vacías del héroe.
export function verTipoEnInventario(tipo) {
  vm.verTipo(tipo);
  pintarInventario();
}
export function iniciarInventario() {
  alPulsar('inv', {
    seg: (id) => {
      vm.verSegmento(id);
      pintarInventario();
    },
    comprar: () => {
      verEnTienda(vm.estado().segmento?.id ?? TODO);
      irA('tienda');
    },
    sock: (id, b) => preguntar('colocar', id, b.dataset.g),
    unsock: (id) => preguntar('quitar', id),
    limpia: (id) => preguntar('limpiar', id),
    abre: (id) => preguntar('abrir', id),
    rep: (id) => mostrarMensaje(vm.reparar(id)),
    eq: (id) => mostrarMensaje(vm.alternar(id)),
    isel: (id) => {
      const mensaje = vm.tocar(id);
      pintarInventario();
      mostrarMensaje(mensaje);
    },
  });
  alCambiarPerfil(pintarInventario);
}
