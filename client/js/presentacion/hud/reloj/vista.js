import { $ } from '../../comun/dom.js';
import { leerVigilia } from '../../../dominio/partida/vigilia/leer.js';
import { relojDeOleada, vistaReloj } from './viewmodel.js';

export function pintarReloj(G) {
  const { texto, estado } = G.vg ? relojDeOleada(leerVigilia(G.vg)) : vistaReloj(G.tl, G.ht2 || 0),
    el = $('reloj');
  if (el.textContent !== texto) el.textContent = texto;
  el.className = estado;
}
