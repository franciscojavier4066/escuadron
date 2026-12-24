import { alPulsar } from '../../comun/clics.js';
import { $, esc } from '../../comun/dom.js';
import { mode } from '../../comun/modo.js';
import { SLOTC } from '../../graficos/figuras.js';
import { despertarAudio } from '../../sonido/efectos.js';
import { iniciarMapas, pintarMapas } from '../mapas/vista.js';
import { mostrarMensaje } from '../mensaje.js';
import { iniciarMochila, pintarMochila } from '../mochila/vista.js';
import { sala } from './estado-sala.js';
import { crearEscuadronVM } from './viewmodel.js';

const vm = crearEscuadronVM(sala);

const lugarHtml = (l, i) =>
  l
    ? `<div class="mem${l.listo ? '' : ' empty'}" style="--c:${l.listo ? SLOTC[i] : 'transparent'}"><i></i><span>${esc(l.nombre)}${l.soyYo ? ' (tú)' : ''}${l.anfitrion ? '<span class="tag">Anfitrión</span>' : ''}${l.enResumen ? '<span class="tag">Viendo el resumen</span>' : ''}</span><small>${esc(l.heroe)}</small></div>`
    : '<div class="mem empty"><span></span><span>Lugar libre</span><small></small></div>';

export function pintarEscuadron() {
  if (mode !== 'menu') return;
  const s = vm.estado();
  $('squad').innerHTML = s.lugares.map(lugarHtml).join('');
  $('diffBtns').innerHTML = s.dificultades
    .map(
      (d, i) =>
        `<button type="button" data-df="${i}" style="--dc:${d.c}" aria-pressed="${d.elegida}" ${d.sePuede ? '' : 'disabled'}>${d.n}</button>`,
    )
    .join('');
  pintarMapas();
  pintarMochila();
  $('readyBtn').textContent = s.listo ? 'Cancelar listo' : 'Estoy listo';
  $('startBtn').disabled = !s.puedeIniciar;
  mostrarMensaje(s.mensaje);
}
export function iniciarEscuadron() {
  iniciarMapas(pintarEscuadron);
  iniciarMochila(pintarEscuadron);
  alPulsar('diffBtns', {
    df: (i) => {
      vm.elegirDificultad(+i);
      pintarEscuadron();
    },
  });
  $('readyBtn').onclick = () => {
    vm.alternarListo();
    pintarEscuadron();
    despertarAudio();
  };
  $('startBtn').onclick = () => {
    despertarAudio();
    vm.iniciar();
  };
}
