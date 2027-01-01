import { prof, saveProf } from '../../../datos/perfil-repositorio.js';
import { publicarAuto } from '../../../datos/sala.js';
import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { tactil } from '../../comun/tactil.js';
import { toast } from '../../comun/toast.js';
import { abrirVentana, cerrarVentana, subirVentana } from '../../comun/ventana.js';
import { pintarBotonAuto } from '../../hud/barra/armar.js';
import { KEYS, kbMode } from '../../partida/controles.js';
import { L } from '../../partida/estado.js';
import { ofrecerTutorial } from '../../tutorial/tutorial.js';
import { crearControlesVM } from './viewmodel.js';

const vm = crearControlesVM({ leer: () => prof, guardar: saveProf, tactil });

const opcionHtml = (m) =>
  `<button type="button" class="ach ${m.elegido ? 'ok' : ''}" data-ctl="${m.id}" style="text-align:left;cursor:pointer;flex-direction:column;align-items:flex-start;gap:4px"><b>${m.elegido ? '✔ ' : ''}${m.n}</b><small>${m.d}</small></button>`;
const autoHtml = (a) =>
  `<button type="button" class="ach ctlauto ${a.prendido ? 'ok' : ''}" data-auto="1" aria-pressed="${a.prendido}"><span><b>${a.n}</b><small>${a.d}</small></span><em>${a.prendido ? 'Sí' : 'No'}</em></button>`;
const tactilHtml = ({ automatico }) =>
  `<p class="in">Apoya el pulgar en la <b>mitad izquierda</b> y arrástralo para caminar. A la derecha: ${automatico.prendido ? '' : '<b>⚔</b> ataca, '}<b>Q W E R</b> son tus habilidades y <b>D</b> es el destello. Todo apunta solo al enemigo más cercano.</p>${autoHtml(automatico)}`;
const pcHtml = ({ modos, automatico, primeraVez }) =>
  `<p class="in">Elige cómo quieres controlar a tu héroe. Se guarda en tu perfil y lo puedes cambiar también dentro de la partida con el botón ⚙.</p><div class="achg">${modos.map(opcionHtml).join('')}</div>${autoHtml(automatico)}<p class="in" style="margin-top:10px">En los dos modos: 1 2 3 pociones · A ataque automático · T tienda · I inventario · M música · F herrero · Esc menú.</p>${primeraVez ? '<button type="button" class="btn pri" data-ctl="">Jugar así</button>' : ''}`;

const opcionesHtml = (s) => (s.tactil ? tactilHtml(s) : pcHtml(s));

export function abrirControles(primeraVez = false) {
  vm.abrir(primeraVez);
  const s = vm.estado();
  abrirVentana(
    s.titulo,
    (s.primeraVez
      ? '<p class="in"><b>¡Bienvenido!</b> Ya dejamos elegido lo más fácil: <b>Teclado</b> y ataque automático. Puedes cambiarlo aquí o pulsar «Jugar así».</p>'
      : '') + opcionesHtml(s),
  );
  subirVentana();
}
function soltarTeclas() {
  KEYS.clear();
  if (!L) return;
  L.mv = false;
  L.atk = false;
}
function elegir(id) {
  const { aviso, eraPrimeraVez } = vm.elegir(id);
  if (eraPrimeraVez)
    setTimeout(() => {
      cerrarVentana();
      ofrecerTutorial();
    }, 350);
  soltarTeclas();
  if ($('ctln')) $('ctln').textContent = kbMode() ? 'Teclado' : 'Ratón';
  $('encC').innerHTML = opcionesHtml(vm.estado());
  toast(aviso, 3);
}
// Desde la ventana de Controles, el botón «Auto» de la partida o la tecla A.
export function alternarAuto() {
  const aviso = vm.alternarAuto();
  publicarAuto();
  if ($('encC').querySelector('[data-auto]')) $('encC').innerHTML = opcionesHtml(vm.estado());
  pintarBotonAuto(prof.auto);
  toast(aviso, 3);
}
export function iniciarControles() {
  $('cfgBtn').addEventListener('click', () => abrirControles());
  alPulsar('enc', { ctl: elegir, auto: alternarAuto });
}
