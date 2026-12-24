import { $, esc } from '../../comun/dom.js';
import { perfil } from '../perfil.js';
import { crearHistorialVM } from './viewmodel.js';

const vm = crearHistorialVM(perfil);
const COLUMNAS = ['Fecha', 'Rol', 'Resultado', 'Zona', 'Nivel', 'Monstruos', 'Oro', 'Objetos'];
const fila = (celdas, etiqueta) => `<tr>${celdas.map((c) => `<${etiqueta}>${esc(c)}</${etiqueta}>`).join('')}</tr>`;

export function pintarHistorial() {
  const { totales, misiones } = vm.estado();
  $('tot').innerHTML = totales.map((t) => `<div><b>${t.v}</b><span>${t.n}</span></div>`).join('');
  $('hist').innerHTML = misiones.length
    ? `<div class="scroll"><table><thead>${fila(COLUMNAS, 'th')}</thead><tbody>${misiones.map((m) => fila(m, 'td')).join('')}</tbody></table></div>`
    : '<p class="empty">Sin misiones todavía.</p>';
}
