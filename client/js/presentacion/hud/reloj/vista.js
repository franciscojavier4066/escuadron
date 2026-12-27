import { $ } from '../../comun/dom.js';
import { vistaReloj } from './viewmodel.js';

export function pintarReloj(G) {
  const { texto, estado } = vistaReloj(G.tl, G.ht2 || 0),
    el = $('reloj');
  if (el.textContent !== texto) el.textContent = texto;
  el.className = estado;
}
