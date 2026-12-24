import { alAvisar } from '../../../datos/avisos.js';
import { MODO } from '../../../datos/conexion/configuracion.js';
import { crearCodigo, me, push, rcode, room0, roomState, setNet, setRcode } from '../../../datos/sala.js';
import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { mode } from '../../comun/modo.js';
import { pintarEscuadron } from '../escuadron/vista.js';
import { crearSalaVM } from './viewmodel.js';

const ESPERA_SALA = 9000, // lo que se espera la sala en línea antes de decir que no hay
  ENTRE_LISTAS = 250; // la lista de jugadores se pinta, como mucho, cada tanto

const vm = crearSalaVM({
  leer: () => ({ codigo: rcode, modo: MODO, hayRed: !!room0, enMenu: mode === 'menu' }),
  crearCodigo,
  cambiarCodigo(c) {
    setRcode(c);
    me.rdy = 0;
    push(true);
    setNet(roomState);
    pintarSala();
    pintarEscuadron();
  },
});

const parrafo = (t) => `<p class="sub rcs">${t}</p>`;
const PANTALLAS = {
  buscando: () => parrafo('Conectando a la sala en línea…'),
  'sin-red': (s) =>
    parrafo(
      s.enClaude
        ? 'No estás conectado al juego en línea, así que puedes practicar solo pero no entrar a salas. Para jugar con amigos, cada uno debe entrar con su cuenta de Claude y el dueño del juego debe invitarlo por correo desde «Compartir». Si ya te invitaron, recarga la página.'
        : 'No hay conexión con el servidor del juego, así que puedes practicar solo pero no entrar a salas. Revisa tu internet y recarga la página.',
    ),
  dentro: (s) =>
    `<div class="rcode"><span>Sala privada</span><b>${s.codigo}</b><button type="button" class="btn" data-rc="copy">Copiar código</button><button type="button" class="btn" data-rc="leave">Salir de la sala</button></div>${parrafo('Pásale este código a tus amigos. Ellos abren el juego, lo escriben en «Unirse», eligen su héroe y pulsan «Estoy listo». Cuando estén todos, el anfitrión inicia la misión.')}<p class="sub rcs" id="rcMsg">${s.aviso}</p>`,
  fuera: (s) =>
    `<div class="rjoin"><button type="button" class="btn pri" data-rc="new">Crear sala</button><span class="sub">o</span><input id="rcIn" maxlength="6" placeholder="CÓDIGO" autocomplete="off" spellcheck="false"><button type="button" class="btn" data-rc="join">Unirse</button></div>${parrafo(`${s.haySalaPublica ? 'Estás en la sala pública. ' : ''}Crea una sala privada y comparte su código con tus amigos, o escribe el código que te pasaron.`)}<p class="sub rcs" id="rcMsg">${s.aviso}</p>`,
};
function pintarSala() {
  const s = vm.estado();
  $('roomBox').innerHTML = PANTALLAS[s.pantalla](s);
}
function pintarAviso(t) {
  if ($('rcMsg')) $('rcMsg').textContent = t;
}
function unirse() {
  const motivo = vm.unirse($('rcIn')?.value);
  if (motivo) pintarAviso(motivo);
}
async function copiar(b) {
  try {
    await navigator.clipboard.writeText(rcode);
    b.textContent = '¡Copiado!';
    setTimeout(() => (b.textContent = 'Copiar código'), 1500);
  } catch (_) {
    pintarAviso('Cópialo a mano: ' + rcode);
  }
}
const ACCIONES = { new: vm.crear, join: unirse, leave: vm.salir, copy: copiar };

let espera = 0,
  ultimaLista = 0;
function pintarJugadores() {
  if (mode !== 'menu') return;
  const ahora = performance.now();
  if (ahora - ultimaLista > ENTRE_LISTAS) {
    ultimaLista = ahora;
    pintarEscuadron();
    return;
  }
  clearTimeout(espera);
  espera = setTimeout(() => {
    ultimaLista = performance.now();
    pintarEscuadron();
  }, ENTRE_LISTAS + 10);
}
export function iniciarSala() {
  alPulsar('roomBox', { rc: (accion, b) => ACCIONES[accion]?.(b) });
  $('roomBox').addEventListener('keydown', (e) => {
    if (e.target.id === 'rcIn' && e.key === 'Enter') {
      e.preventDefault();
      unirse();
    }
    e.stopPropagation();
  });
  alAvisar('red', (estado) => {
    $('netPill').textContent = vm.textoRed(estado);
    pintarEscuadron();
  });
  alAvisar('problema', (motivo) => pintarAviso(vm.problema(motivo)));
  alAvisar('jugadores', pintarJugadores);
  alAvisar('sala', (termino) => {
    if (termino) vm.terminarBusqueda();
    pintarSala();
  });
  setTimeout(() => {
    vm.terminarBusqueda();
    pintarSala();
  }, ESPERA_SALA);
}
