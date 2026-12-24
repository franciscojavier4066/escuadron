import { GEMLV } from '../../../dominio/objetos/piedras.js';
import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { gemSvg } from '../../graficos/iconos.js';
import { itemSvg } from '../../graficos/objetos-iconos.js';
import { mostrarMensaje } from '../mensaje.js';
import { alCambiarPerfil, perfil } from '../perfil.js';
import { crearForjaVM } from './viewmodel.js';

const vm = crearForjaVM(perfil);

const piezasHtml = (piezas, material, estilo = '') =>
  `<div class="fl">${piezas
    .map(
      ({ it, rol, yaLaTiene, sePuede }) =>
        `<button type="button" data-forja="${it.id}" ${estilo}${sePuede ? '' : 'disabled'} title="${it.n} · ${it.d}${rol ? ' · solo ' + rol : ''}">${itemSvg(it, 34)}<span>${it.n}</span><i>${yaLaTiene ? '✓ Ya la tienes' : 'Forjar: 10 ' + material}</i></button>`,
    )
    .join('')}</div>`;
const dragonHtml = ({ tengo, piezas }) =>
  `<div class="forja"><div class="fh"><b>Forja de escamas</b><span>🐉 ${tengo} escamas</span></div><small>El Dragón de la Catacumba suelta escamas siempre (2 en Difícil, 3 en Experto, 4 en Diabólico) y tiene 10 % de soltar una pieza. Con 10 escamas eliges la pieza que te falta. También puede soltar piedras de dragón (35 % en Difícil, 50 % en Experto, 75 % en Diabólico).</small>${piezasHtml(piezas, 'escamas')}</div>`;
const hieloHtml = ({ tengo, piezas }) =>
  `<div class="forja" style="border-color:#7dd3fc77;background:linear-gradient(#0c1f33,#08121e)"><div class="fh"><b style="color:#bae6fd">Forja de pieles de hielo</b><span style="color:#e0f2fe">❄ ${tengo} pieles</span></div><small>El Rey Troll de Escarcha (Glaciar Eco) suelta pieles de hielo siempre (1 en Normal, 2 en Difícil, 3 en Experto, 4 en Diabólico) y desde Difícil tiene 10 % de soltar una pieza. Con 10 pieles eliges la pieza que te falta.</small>${piezasHtml(piezas, 'pieles', 'style="border-color:#1e4f7a;background:#0a1626" ')}</div>`;
const piedrasHtml = (piedras, total) =>
  `<div class="forja gemp"><div class="fh"><b>Piedras de dragón</b><span>${total === 1 ? '1 piedra guardada' : total + ' piedras guardadas'}</span></div><small>Colócalas en tus armas, escudos o armaduras desde el inventario (una por objeto). Solo funcionan cuando llegas a <b>nivel ${GEMLV}</b> en la misión, así que elige bien dónde ponerlas.</small><div class="gl">${piedras.map((g) => `<div>${gemSvg(g.k, 26)}<span><b style="color:${g.c}">${g.n} ×${g.tengo}</b><br>${g.d[0].toUpperCase() + g.d.slice(1)}</span></div>`).join('')}</div></div>`;

export function pintarForja() {
  const s = vm.estado();
  $('forja').innerHTML =
    dragonHtml(s.dragon) + hieloHtml(s.hielo) + piedrasHtml(s.piedras, s.totalPiedras) + '<div id="forjaMsg"></div>';
}
export function iniciarForja() {
  alPulsar('forja', {
    forja: (id) => {
      const mensaje = vm.forjar(id);
      if (!mensaje) return;
      $('forjaMsg').textContent = mensaje;
      mostrarMensaje(mensaje);
    },
  });
  alCambiarPerfil(pintarForja);
}
