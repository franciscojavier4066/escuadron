import { matSvg } from '../../graficos/iconos.js';

// Lo que el herrero vende para la mejora de la casilla: primero la oferta y, si la acepta, el resumen antes de mejorar.
const listaHtml = (c) =>
  `<ul>${c.materiales.map((m) => `<li>${matSvg(m.i, 16)} ${m.n} ×${m.cuantos}<b>${m.oro} de oro</b></li>`).join('')}</ul>`;
const suerteHtml = (c) => `<p>El éxito baja de ${c.antes} % a <b>${c.exito} %</b> por comprarle a él.</p>`;

// El botón va fuera del recuadro para que en el celular quede fijo abajo, a la vista.
export const ofertaHtml = (c) =>
  `<div class="smcompra"><h4>El herrero te los vende, pero caros</h4>${listaHtml(c)}${suerteHtml(c)}${
    c.falta ? `<p class="smfalta">Con la mejora serían ${c.total} de oro: te faltan ${c.falta}.</p>` : ''
  }</div>${c.falta ? '' : `<button type="button" class="btn smgrande compra" data-smcompra="1">Comprarle · ${c.oro} oro · ${c.exito} %</button>`}`;

export const compradoHtml = (c) =>
  `<div class="smcompra"><h4>Le compras al herrero</h4>${listaHtml(c)}${suerteHtml(c)}<button type="button" class="btn smbtn" data-smnocompra="1">No comprar</button><small>Se cobra al mejorar.</small></div>`;
