import { leerJugador } from '../../../dominio/partida/leer-resumen.js';
import { alPulsar } from '../../comun/clics.js';
import { $, pintarSiCambia } from '../../comun/dom.js';
import { tactil } from '../../comun/tactil.js';
import { ICONOS_EVOLUCION } from '../../graficos/evoluciones-iconos.js';
import { SVI } from '../../graficos/iconos.js';
import { pushAct } from '../../partida/acciones.js';
import { G, idx } from '../../partida/estado.js';
import { sfx } from '../../sonido/efectos.js';
import { crearEleccionVM } from './viewmodel.js';

const vm = crearEleccionVM({
  leer: () => (G ? leerJugador(G.pl[idx]).pasivas : null),
  enviar: (n) => pushAct('v' + n),
});
export const eligiendoPasiva = vm.hayOferta;

const opcionHtml = (o, n) =>
  `<button type="button" class="svk ${o.riesgo ? 'peligro' : ''}" data-sv="${n}" style="--c:${o.c}"><kbd>${n + 1}</kbd>${o.evolucion == null ? SVI[o.i] : ICONOS_EVOLUCION[o.evolucion]}<b>${o.n}</b><small class="svl">${o.nota}</small>${o.combina ? `<em class="combina">➶ Combina con ${o.combina}</em>` : ''}${o.riesgo ? `<em class="riesgo">⚠ Riesgo alto</em><small class="svp">${o.riesgo}</small>` : ''}<small>${o.d}</small></button>`;

const teclas = (n) => ['1', '1 2', '1 2 3'][n - 1];
const ofertaHtml = ({ segundos, opciones, evolucion, porTiempo }) =>
  `<div class="svh">${evolucion ? '★ ¡Todas al máximo! Elige una evolución' : '✦ Elige una pasiva'}${segundos ? ` <b>${segundos} s</b>` : ''}<small>${segundos ? 'No recibes daño mientras eliges. Si se acaba el tiempo, te toca ' + opciones[porTiempo].n : 'El juego está en pausa: elige con calma'} · ${tactil() ? 'toca una' : `tecla${opciones.length > 1 ? 's' : ''} ${teclas(opciones.length)} o clic`}</small></div><div class="svr ${evolucion ? 'evo' : ''}" style="--n:${opciones.length}">${opciones.map(opcionHtml).join('')}</div>`;

export function pintarEleccion() {
  const s = vm.estado();
  $('svc').style.display = s ? 'block' : 'none';
  $('svc').classList.toggle('pausa', !!s && !s.segundos);
  if (s) pintarSiCambia('svc', ofertaHtml(s));
}
export function elegirPasiva(n) {
  if (!vm.elegir(n)) return;
  $('svc').style.display = 'none';
  sfx('ab');
}
export function iniciarEleccion() {
  $('svc').addEventListener('mousedown', (e) => e.stopPropagation());
  alPulsar('svc', { sv: (n) => elegirPasiva(+n) }, 'mousedown');
}
