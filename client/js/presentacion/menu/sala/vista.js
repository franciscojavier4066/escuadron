import { alAvisar } from '../../../datos/avisos.js';
import { MODO } from '../../../datos/conexion/configuracion.js';
import { crearCodigo, me, push, rcode, room0, roomState, setNet, setRcode } from '../../../datos/sala.js';
import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { copiarTexto } from '../../comun/portapapeles.js';
import { mode } from '../../comun/modo.js';
import { pintarEscuadron } from '../escuadron/vista.js';
import { crearSalaVM } from './viewmodel.js';

const ESPERA_SALA = 9000, // lo que se espera la sala en línea antes de decir que no hay
  ENTRE_LISTAS = 250; // la lista de jugadores se pinta, como mucho, cada tanto

const vm = crearSalaVM({
  leer: () => ({ codigo: rcode, modo: MODO, hayRed: !!room0, enMenu: mode === 'menu' }),
  crearCodigo,
  // Quien crea la sala queda listo de una vez: así es el anfitrión y sus amigos solo tienen que entrar.
  cambiarCodigo(c, laCree = false) {
    setRcode(c);
    me.rdy = laCree ? 1 : 0;
    me.rt = laCree ? Date.now() : 0;
    push(true);
    setNet(roomState);
    pintarSala();
    pintarEscuadron();
  },
});

const parrafo = (t) => `<p class="nota">${t}</p>`;
const avisoHtml = (s) => `<p class="nota ojo" id="rcMsg" role="status">${s.aviso}</p>`;
const PANTALLAS = {
  buscando: () => parrafo('Buscando la conexión en línea… Mientras tanto puedes jugar solo.'),
  'sin-red': (s) =>
    parrafo(
      s.enClaude
        ? '<b>Por ahora solo puedes jugar solo.</b> Para jugar con amigos, cada uno entra con su cuenta de Claude y el dueño del juego lo invita por correo desde «Compartir». Si ya te invitaron, recarga la página.'
        : '<b>Por ahora solo puedes jugar solo.</b> No hay conexión con el servidor del juego: revisa tu internet y recarga la página.',
    ),
  dentro: (s) =>
    `<div class="rcode"><span>Pásales este código a tus amigos:</span><b>${s.codigo}</b><button type="button" class="btn sec" data-rc="copy">Copiar código</button><button type="button" class="btn" data-rc="leave">Salir de la sala</button></div>${avisoHtml(s)}`,
  fuera: (s) =>
    `<div class="ropc"><div><b>Solo</b><span>No hagas nada aquí: pulsa «Jugar solo» abajo.</span></div><div><b>Invitar amigos</b><span>Te damos un código para que entren contigo.</span><button type="button" class="btn sec" data-rc="new">Crear sala</button></div><div><b>Me pasaron un código</b><span>Escríbelo para entrar a la sala de tu amigo.</span><div class="rjoin"><input type="text" id="rcIn" maxlength="6" placeholder="CÓDIGO" aria-label="Código de la sala" autocomplete="off" spellcheck="false"><button type="button" class="btn" data-rc="join">Unirse</button></div></div></div>${avisoHtml(s)}`,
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
    await copiarTexto(rcode);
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
