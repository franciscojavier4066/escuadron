import { leerJugador } from '../../../dominio/partida/leer-resumen.js';
import { alPulsar } from '../../comun/clics.js';
import { $, pintarSiCambia } from '../../comun/dom.js';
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
  `<button type="button" class="svk" data-sv="${n}" style="--c:${o.c}"><kbd>${n + 1}</kbd>${SVI[o.i]}<b>${o.n}</b><small class="svl">${o.nota}</small><small>${o.d}</small></button>`;

export function pintarEleccion() {
  const s = vm.estado();
  $('svc').style.display = s ? 'block' : 'none';
  if (s)
    pintarSiCambia(
      'svc',
      `<div class="svh">✦ Elige una pasiva <b>${s.segundos} s</b><small>Mientras eliges recibes 50 % menos daño · teclas 1 2 3</small></div><div class="svr">${s.opciones.map(opcionHtml).join('')}</div>`,
    );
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
