import { leerVigilia } from '../../../dominio/partida/vigilia/leer.js';
import { pintarSiCambia } from '../../comun/dom.js';
import { vistaDefensa } from './viewmodel.js';

const barra = (e) =>
  `<span class="est ${e.campamento ? 'campamento' : ''} ${e.estado}" title="${e.n}: ${e.texto}"><b>${e.sigla}</b><i><u style="width:${e.ancho}%"></u></i>${e.campamento ? `<small>${e.texto}</small>` : ''}</span>`;
const meteorito = (m) =>
  `<span class="met ${m.cae ? 'cae' : ''}" style="--c:${m.col}" title="${m.n}, flanco ${m.flanco}"><b>☄</b><i><u style="width:${m.ancho}%"></u></i></span>`;

export function pintarDefensa(G) {
  const v = vistaDefensa(leerVigilia(G.vg));
  pintarSiCambia('defensa', v ? v.estructuras.map(barra).join('') + v.meteoritos.map(meteorito).join('') : '');
}
