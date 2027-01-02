import { EXITO_AL_COLOCAR, EXITO_AL_QUITAR, GEMLV } from '../../../dominio/objetos/piedras.js';
import { PRECIO_LIMPIAR, PRECIO_QUITAR_PIEDRA } from '../../../dominio/objetos/precios.js';
import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { gemSvg } from '../../graficos/iconos.js';
import { itemSvg } from '../../graficos/objetos-iconos.js';
import { preguntar } from '../aviso-piedra/vista.js';
import { mostrarMensaje } from '../mensaje.js';
import { alCambiarPerfil, perfil } from '../perfil.js';
import { SUERTE_PIEDRA, jefesConPiedra } from '../suerte-piedra.js';
import { crearPiedrasVM } from './viewmodel.js';

const vm = crearPiedrasVM(perfil);

const mayuscula = (t) => t[0].toUpperCase() + t.slice(1);
const guardadaHtml = (g) =>
  `<button type="button" class="pd-piedra" style="--c:${g.c}" data-piedra="${g.codigo}" aria-pressed="${g.elegida}">${gemSvg(g.k, 30)}<span><b>${g.n} ×${g.tengo}</b>${mayuscula(g.d)}</span></button>`;
const sinTenerHtml = (g) =>
  `<div class="pd-piedra no" style="--c:${g.c}">${gemSvg(g.k, 30)}<span><b>${g.n} ×0</b>${mayuscula(g.d)}</span></div>`;

const HUECO = {
  libre: ({ exito }) => `<small>Hueco libre</small><em>${exito} % sale bien</em>`,
  puesta: ({ piedra: g }) =>
    `<small style="color:${g.c}">${gemSvg(g.k, 14)} ${g.n}</small><em>Sacar · ${PRECIO_QUITAR_PIEDRA} oro</em>`,
  sucio: () => `<small class="eft nula">Hueco sucio</small><em>Limpiar · ${PRECIO_LIMPIAR} oro</em>`,
  cerrado: ({ precio }) => `<small>Sin hueco</small><em>Abrir · ${precio} oro</em>`,
};
const objetoHtml = (f) =>
  `<button type="button" class="pd-objeto ${f.hueco.estado}" style="--ic:${f.calidad?.c ?? f.it.col}" data-objeto="${f.id}">${itemSvg(f.it, 38)}<b>${f.it.n}${f.mejora ? ` +${f.mejora}` : ''}${f.equipado ? ' ✔' : ''}</b>${HUECO[f.hueco.estado](f.hueco)}</button>`;

export function pintarPiedras() {
  const s = vm.estado();
  $('piedras').innerHTML =
    `<div class="forja pd ${s.elegida ? 'con-piedra' : ''}"><div class="fh"><b>Piedras de dragón</b><span>${s.total === 1 ? '1 piedra guardada' : s.total + ' piedras guardadas'}</span></div><small>Toca una piedra y luego el objeto donde la quieres. La primera sale bien el ${EXITO_AL_COLOCAR.primera} % de las veces y cada tipo de pieza que ya tenga piedra baja ${EXITO_AL_COLOCAR.baja} % la suerte; antes de colocarla te lo preguntamos. Funcionan desde el <b>nivel ${GEMLV}</b> de la misión y el herrero de la Torre las mejora hasta +9, pero solo antes de colocarlas: al sacarlas se rompen ${100 - EXITO_AL_QUITAR} de cada 100. Las sueltan ${jefesConPiedra()}: ${SUERTE_PIEDRA}, para cada jugador. A las piezas de Dragón y de Hielo que no traen hueco se lo abres con oro.</small><h4>1. Elige la piedra</h4><div class="pd-piedras">${s.guardadas.map(guardadaHtml).join('')}${s.sinTener.map(sinTenerHtml).join('')}</div><h4>2. ${s.elegida ? `¿Dónde colocas ${s.elegida.n}?` : 'Elige el objeto'}</h4>${s.objetos.length ? `<div class="pd-objetos">${s.objetos.map(objetoHtml).join('')}</div><small>✔ lo llevas puesto.</small>` : '<p class="empty">Aún no tienes objetos con hueco para piedra.</p>'}</div>`;
}
export function iniciarPiedras() {
  alPulsar('piedras', {
    piedra(codigo) {
      vm.elegir(codigo);
      pintarPiedras();
      $('piedras').querySelector(`[data-piedra=${codigo}]`)?.focus({ preventScroll: true });
    },
    objeto(id) {
      const { pregunta, mensaje } = vm.tocarObjeto(id);
      if (pregunta) preguntar(...pregunta);
      mostrarMensaje(mensaje);
    },
  });
  alCambiarPerfil(pintarPiedras);
}
