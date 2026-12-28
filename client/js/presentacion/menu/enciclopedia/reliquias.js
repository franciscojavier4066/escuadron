import { RELIQUIA, textoBono } from '../../../dominio/mundos/reliquias.js';
import { WORLDS } from '../../../dominio/mundos/mundos.js';
import { reliquiaImg } from '../../graficos/reliquias-sprites.js';

const mundoDe = (r) => WORLDS.find((w) => w.id === r.mundo).n;
const tarjeta = (r) =>
  `<div class="ei${r.veces ? '' : ' oculta'}" style="--ic:${r.veces ? r.col : '#334155'}"><img src="${reliquiaImg(r.mundo).toDataURL()}" width="48" height="48" alt=""><div><b>${r.veces ? r.n : '???'}</b><small>${
    r.veces ? r.d : 'Todavía no la encuentras.'
  }</small><small class="wh">Escondida en cualquier mapa de ${mundoDe(r)}</small><small>Bono: ${textoBono(r)} para todo el equipo${r.veces ? ` · Encontrada ${r.veces} ${r.veces === 1 ? 'vez' : 'veces'}` : ''}</small></div></div>`;

export const reliquias = ({ reliquias: L }) =>
  `<p class="in">Llevas ${L.filter((r) => r.veces).length} de ${L.length}. En cada misión de estos mundos hay una reliquia escondida lejos del camino, antes de la zona del jefe. Cuando estás cerca, un rombo dorado aparece en el borde de la pantalla y en el minimapa. Tócala para dar su bono a todo el equipo hasta el final de la misión.</p><div class="eg">${L.map(tarjeta).join('')}</div><h4>Recompensa</h4><p class="in">Al terminar la misión, cada jugador la suma a su colección y gana ${RELIQUIA.oro.nueva} de oro la primera vez y ${RELIQUIA.oro.repetida} las siguientes, en Normal; más en dificultades altas. Si no ganan, de ese oro también se queda el 70 %.</p>`;
