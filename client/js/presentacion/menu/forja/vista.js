import { GEMLV } from '../../../dominio/objetos/piedras.js';
import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { gemSvg } from '../../graficos/iconos.js';
import { itemSvg } from '../../graficos/objetos-iconos.js';
import { SUERTE_PIEDRA, jefesConPiedra } from '../suerte-piedra.js';
import { mostrarMensaje } from '../mensaje.js';
import { alCambiarPerfil, perfil } from '../perfil.js';
import { crearForjaVM } from './viewmodel.js';

const vm = crearForjaVM(perfil);

const piezasHtml = (piezas, costo, material, estilo = '') =>
  `<div class="fl">${piezas
    .map(
      ({ it, rol, yaLaTiene, falta, sePuede }) =>
        `<button type="button" data-forja="${it.id}" ${estilo}${sePuede ? '' : 'disabled'} title="${it.n} · ${it.d}${rol ? ' · solo ' + rol : ''}">${itemSvg(it, 34)}<span>${it.n}</span><i>${yaLaTiene ? '✓ Ya la tienes' : `${costo.material} ${material} + ${costo.oro} oro`}</i>${falta ? `<i class="falta">Te falta: ${falta}</i>` : ''}</button>`,
    )
    .join('')}</div>`;
const dragonHtml = ({ tengo, piezas, costo }, oro) =>
  `<div class="forja"><div class="fh"><b>Forja de escamas</b><span>🐉 ${tengo} escamas · ${oro} oro</span></div><small>El Dragón de la Catacumba suelta escamas siempre (2 en Difícil, 3 en Experto, 4 en Diabólico) y tiene 10 % de soltar una pieza. Con ${costo.material} escamas y ${costo.oro} de oro eliges la pieza que te falta; la siguiente del set costará 30 % más oro. También puede soltar piedras de dragón (${SUERTE_PIEDRA}).</small>${piezasHtml(piezas, costo, 'escamas')}</div>`;
// Lo que sueltan los otros mapas de Glaciar Eco se convierte aquí en pieles.
const fundirHtml = (lista) =>
  `<div class="fundir">${lista
    .map(
      (m) =>
        `<div style="--c:${m.c}"><span><b>${m.n}: ${m.tengo}</b><i>${m.cuesta} = 1 piel</i></span><button type="button" class="btn" data-fundir="${m.i}" ${m.tengo >= m.cuesta ? '' : 'disabled'}>Fundir</button></div>`,
    )
    .join('')}</div>`;
const hieloHtml = ({ tengo, piezas, costo }, oro, fundir) =>
  `<div class="forja" style="border-color:#7dd3fc77;background:linear-gradient(#0c1f33,#08121e)"><div class="fh"><b style="color:#bae6fd">Forja de pieles de hielo</b><span style="color:#e0f2fe">❄ ${tengo} pieles · ${oro} oro</span></div><small>El Rey Troll de Escarcha (Glaciar Eco) suelta pieles de hielo siempre (1 en Normal, 2 en Difícil, 3 en Experto, 4 en Diabólico) y desde Difícil tiene 10 % de soltar una pieza. Con ${costo.material} pieles y ${costo.oro} de oro eliges la pieza que te falta; la siguiente del set costará 30 % más oro. Los otros mapas de Glaciar Eco dan materiales que se funden en pieles.</small>${fundirHtml(fundir)}${piezasHtml(piezas, costo, 'pieles', 'style="border-color:#1e4f7a;background:#0a1626" ')}</div>`;
const piedrasHtml = (piedras, total) =>
  `<div class="forja gemp"><div class="fh"><b>Piedras de dragón</b><span>${total === 1 ? '1 piedra guardada' : total + ' piedras guardadas'}</span></div><small>Colócalas en tus armas, escudos o armaduras desde el inventario (una por objeto). Solo funcionan cuando llegas a <b>nivel ${GEMLV}</b> en la misión, así que elige bien dónde ponerlas. Las sueltan ${jefesConPiedra()}: ${SUERTE_PIEDRA}, para cada jugador.</small><div class="gl">${piedras.map((g) => `<div>${gemSvg(g.k, 26)}<span><b style="color:${g.c}">${g.n} ×${g.tengo}</b><br>${g.d[0].toUpperCase() + g.d.slice(1)}</span></div>`).join('')}</div></div>`;

export function pintarForja() {
  const s = vm.estado();
  $('forja').innerHTML =
    dragonHtml(s.dragon, s.oro) + hieloHtml(s.hielo, s.oro, s.fundir) + piedrasHtml(s.piedras, s.totalPiedras);
}
export function iniciarForja() {
  alPulsar('forja', {
    fundir: (i) => mostrarMensaje(vm.fundir(+i)),
    forja: (id) => {
      const mensaje = vm.forjar(id);
      if (!mensaje) return;
      mostrarMensaje(mensaje);
    },
  });
  alCambiarPerfil(pintarForja);
}
