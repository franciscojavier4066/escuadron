import { alPulsar } from '../../comun/clics.js';
import { $, esc, pintarSiCambia } from '../../comun/dom.js';
import { mode } from '../../comun/modo.js';
import { SLOTC } from '../../graficos/figuras.js';
import { heroImgConRayos } from '../../graficos/heroes-sprites.js';
import { despertarAudio } from '../../sonido/efectos.js';
import { pintarEncargos } from '../encargos/vista.js';
import { iniciarMapas, pintarMapas } from '../mapas/vista.js';
import { avisoMochila, iniciarMochila, pintarMochila } from '../mochila/vista.js';
import { sala } from './estado-sala.js';
import { crearEscuadronVM } from './viewmodel.js';

const vm = crearEscuadronVM(sala);

const lugarHtml = (l, i) =>
  `<li class="mem${l.listo ? '' : ' empty'}" style="--c:${l.listo ? SLOTC[i] : 'transparent'}"><i></i><span>${esc(l.nombre)}${l.soyYo ? ' (tú)' : ''}${l.anfitrion ? '<span class="tag">Anfitrión</span>' : ''}${l.enResumen ? '<span class="tag">Viendo el resumen</span>' : ''}<small>${esc(l.heroe)}</small></span>${l.listo ? '<b>✓ Listo</b>' : ''}</li>`;

function equipoHtml(s) {
  if (!s.hayEquipo) return '';
  const ocupados = s.lugares.filter(Boolean),
    libres = s.lugares.length - ocupados.length;
  return `<h4 class="wsh">Tu equipo</h4><ul class="squad">${ocupados.map(lugarHtml).join('')}</ul>${libres ? `<p class="nota">${libres === 1 ? 'Queda 1 lugar libre.' : `Quedan ${libres} lugares libres.`}</p>` : ''}${s.aviso ? `<p class="nota ojo">${esc(s.aviso)}</p>` : ''}`;
}
const resumenHtml = (r) =>
  `<button type="button" data-ir="heroe" title="Cambiar de héroe">${heroImgConRayos(r.heroe, 1.4, r.aspecto, r.rayos)}<span>${r.nombre}</span></button><button type="button" data-ir="jugar" title="Cambiar de mapa o dificultad"><span>${r.mision}</span></button>`;

function pintarBoton(id, texto) {
  $(id).textContent = texto;
  $(id).hidden = !texto;
}
export function pintarEscuadron() {
  if (mode !== 'menu') return;
  const s = vm.estado();
  pintarSiCambia('squad', equipoHtml(s));
  pintarSiCambia(
    'diffBtns',
    s.dificultades
      .map(
        (d, i) =>
          `<button type="button" data-df="${i}" style="--dc:${d.c}" aria-pressed="${d.elegida}" ${d.sePuede ? '' : 'disabled'}>${d.n}</button>`,
      )
      .join(''),
  );
  $('diffTxt').textContent = s.textoDificultad;
  pintarMapas();
  pintarEncargos();
  pintarMochila();
  pintarSiCambia('resumenMision', resumenHtml(s.resumen));
  pintarBoton('readyBtn', s.botones.listo);
  pintarBoton('startBtn', s.botones.iniciar);
  $('readyBtn').classList.toggle('ok', !s.listo);
  const mochila = avisoMochila();
  pintarSiCambia('lobbyMsg', `${mochila ? `<b class="ojo">⚠ ${esc(mochila)}</b> ` : ''}${esc(s.mensaje)}`);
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
