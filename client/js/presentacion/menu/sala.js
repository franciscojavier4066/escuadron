import { alAvisar } from '../../datos/avisos.js';
import { MODO } from '../../datos/conexion/configuracion.js';
import { me, push, rcode, room0, roomState, setNet, setRcode } from '../../datos/sala.js';
import { $ } from '../comun/dom.js';
import { mode } from '../comun/modo.js';
import { renderLobby } from './lobby.js';

let r0T = 0,
  rbGone = false,
  ultimaLista = 0,
  aviso = '';
const PROBLEMAS = {
  'sin-ruta':
    'La sala existe, pero tu red y la del anfitrión no logran conectarse. Sigo intentando. Si no entra, prueben con otra red, por ejemplo compartiendo internet del celular.',
  'sin-senal': 'No hay respuesta del servicio que conecta a los jugadores. Sigo intentando; revisa tu internet.',
  'sin-sala': 'No encontré esa sala. Revisa el código y que tu amigo siga dentro de la sala.',
  llena: 'Esa sala ya está llena (5 jugadores).',
};
// Si la sala no existe o está llena, se vuelve a la pantalla de «Crear sala / Unirse» con el motivo.
function pintarProblema(t) {
  if (t === 'sin-sala' || t === 'llena') leaveCode();
  aviso = PROBLEMAS[t] || '';
  if ($('rcMsg')) $('rcMsg').textContent = aviso;
}
export function joinCode(c) {
  if (mode !== 'menu') return;
  c = String(c || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6);
  if (c.length < 4) {
    $('rcMsg').textContent = 'Escribe el código de la sala (5 letras o números).';
    return;
  }
  setRcode(c);
  me.rdy = 0;
  push(true);
  setNet(roomState);
  renderRoomBox();
  renderLobby();
}
export function leaveCode() {
  if (!rcode || mode !== 'menu') return;
  setRcode('');
  me.rdy = 0;
  push(true);
  setNet(roomState);
  renderRoomBox();
  renderLobby();
}
function pintarRed(s) {
  $('netPill').textContent = {
    on: rcode
      ? 'Sala privada ' + rcode + ' conectada'
      : MODO === 'p2p'
        ? 'En línea: crea una sala o únete con un código'
        : 'Sala pública conectada',
    wait: 'Conectando a la sala…',
    off: 'Sin sala en línea: puedes practicar solo',
  }[s];
}
function pintarJugadores() {
  if (mode !== 'menu') return;
  const now = performance.now();
  if (now - ultimaLista > 250) {
    ultimaLista = now;
    renderLobby();
  } else {
    clearTimeout(r0T);
    r0T = setTimeout(() => {
      ultimaLista = performance.now();
      renderLobby();
    }, 260);
  }
}
function renderRoomBox() {
  const el = $('roomBox');
  if (!el) return;
  if (!room0 && !rbGone) {
    el.innerHTML = '<p class="sub rcs">Conectando a la sala en línea…</p>';
    return;
  }
  if (!room0) {
    el.innerHTML =
      MODO === 'claude'
        ? '<p class="sub rcs">No estás conectado al juego en línea, así que puedes practicar solo pero no entrar a salas. Para jugar con amigos, cada uno debe entrar con su cuenta de Claude y el dueño del juego debe invitarlo por correo desde «Compartir». Si ya te invitaron, recarga la página.</p>'
        : '<p class="sub rcs">No hay conexión con el servidor del juego, así que puedes practicar solo pero no entrar a salas. Revisa tu internet y recarga la página.</p>';
    return;
  }
  el.innerHTML = rcode
    ? `<div class="rcode"><span>Sala privada</span><b>${rcode}</b><button type="button" class="btn" data-rc="copy">Copiar código</button><button type="button" class="btn" data-rc="leave">Salir de la sala</button></div><p class="sub rcs">Pásale este código a tus amigos. Ellos abren el juego, lo escriben en «Unirse», eligen su héroe y pulsan «Estoy listo». Cuando estén todos, el anfitrión inicia la misión.</p><p class="sub rcs" id="rcMsg">${aviso}</p>`
    : `<div class="rjoin"><button type="button" class="btn pri" data-rc="new">Crear sala</button><span class="sub">o</span><input id="rcIn" maxlength="6" placeholder="CÓDIGO" autocomplete="off" spellcheck="false"><button type="button" class="btn" data-rc="join">Unirse</button></div><p class="sub rcs">${MODO === 'p2p' ? '' : 'Estás en la sala pública. '}Crea una sala privada y comparte su código con tus amigos, o escribe el código que te pasaron.</p><p class="sub rcs" id="rcMsg">${aviso}</p>`;
}
export function iniciarSala() {
  alAvisar('red', (s) => {
    pintarRed(s);
    renderLobby();
  });
  alAvisar('problema', pintarProblema);
  alAvisar('jugadores', pintarJugadores);
  alAvisar('sala', (termino) => {
    if (termino) rbGone = true;
    renderRoomBox();
  });
  setTimeout(() => {
    rbGone = true;
    renderRoomBox();
  }, 9000);
}
