import { ICONOS_EVOLUCION } from '../../graficos/evoluciones-iconos.js';
import { SVEI, SVI } from '../../graficos/iconos.js';

const casilla = (icono, nombre, extra = '') => `<span class="cbi ${extra}" title="${nombre}">${icono}</span>`;
const secreta = casilla('?', 'Sin descubrir', 'no');

// Dibuja cada combinación como A + B = C, o «? + ? = ?» si falta descubrirla.
export const filasHtml = (filas) =>
  `<div class="cbg">${filas
    .map((f) =>
      f.descubierta
        ? `<div class="cbf" style="--c:${f.c}"><div class="cbe">${casilla(SVI[f.a], f.na)}<i>+</i>${casilla(SVI[f.b], f.nb)}<i>=</i>${casilla(SVEI[f.e], f.n, 'fin')}</div><b>${f.n}</b><small class="cbn">${f.na} + ${f.nb}</small><small>${f.d}</small></div>`
        : `<div class="cbf no"><div class="cbe">${secreta}<i>+</i>${secreta}<i>=</i>${secreta}</div><b>Sin descubrir</b></div>`,
    )
    .join('')}</div>`;

// Cada evolución: las dos pasivas de su combinación, o la familia de la que salen dos.
export const evolucionesHtml = (filas) =>
  `<div class="cbg">${filas
    .map((f) =>
      f.descubierta
        ? `<div class="cbf" style="--c:${f.c}"><div class="cbe ${f.familia ? 'fam' : ''}">${f.de.map((p) => casilla(SVI[p.i], p.n)).join(f.familia ? '' : '<i>+</i>')}<i>=</i>${casilla(ICONOS_EVOLUCION[f.u], f.n, 'fin')}</div><b>${f.n}</b><small class="cbn">${f.familia ? 'Dos de: ' : ''}${f.de.map((p) => p.n).join(f.familia ? ', ' : ' + ')}</small><small>${f.d}</small></div>`
        : `<div class="cbf no"><div class="cbe">${secreta}<i>=</i>${secreta}</div><b>Sin descubrir</b></div>`,
    )
    .join('')}</div>`;
