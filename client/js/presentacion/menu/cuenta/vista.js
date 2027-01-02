import { alAvisar } from '../../../datos/avisos.js';
import { abrirCuenta } from '../../../datos/nube/index.js';
import { alPulsar } from '../../comun/clics.js';
import { $, esc, pintarSiCambia } from '../../comun/dom.js';
import { mode } from '../../comun/modo.js';
import { mostrarMensaje } from '../mensaje.js';
import { crearCuentaVM } from './viewmodel.js';

let vm, cuenta;
const enMenu = () => mode === 'menu' && $('menu').style.display !== 'none';

const boton = (dato, texto, clase = '', apagado = false) =>
  `<button type="button" class="btn ${clase}" data-${dato} ${apagado ? 'disabled' : ''}>${texto}</button>`;
const progresoHtml = (titulo, p, nota, cual, ocupado) =>
  `<div class="ct-progreso"><h3>${titulo}</h3><p class="ct-nota">${esc(nota)}</p>${p ? `<b>${esc(p.nombre)}</b><dl>${p.datos.map(([n, v]) => `<div><dt>${n}</dt><dd>${v}</dd></div>`).join('')}</dl>` : '<b>Empezar de cero</b>'}${boton(`elegir="${cual}"`, p ? 'Usar este' : 'Empezar de cero', 'pri', ocupado)}</div>`;
const elegirHtml = ({ elegir: { aqui, nube }, ocupado }) =>
  `<h2 id="avisoCuentaT">¿Con cuál progreso sigues?</h2><p>${nube ? 'Este dispositivo y tu cuenta tienen avances distintos.' : 'El progreso de este dispositivo es de otra cuenta.'} Del que no elijas guardamos una copia en este dispositivo.</p><div class="ct-dos">${progresoHtml('Este dispositivo', aqui, 'Lo que tienes aquí', 'aqui', ocupado)}${progresoHtml('Tu cuenta', nube, nube ? `Guardado: ${nube.cuando}` : 'Todavía no tiene progreso', 'nube', ocupado)}</div><div class="rowc">${boton('cerrar', 'Decidir después')}</div>`;
const campoCorreo = `<label class="f">Correo<input type="email" name="correo" autocomplete="username" required maxlength="120"></label>`;
const campoClave = (uso) =>
  `<label class="f">Contraseña<input type="password" name="clave" autocomplete="${uso}" required minlength="6" maxlength="100"></label>`;
const enviar = (texto, clase, s) => `<button type="submit" class="btn ${clase}" ${s.ocupado ? 'disabled' : ''}>${texto}</button>`;
const enlace = (dato, texto) => `<button type="button" class="enlace" data-${dato}>${texto}</button>`;

const borrarHtml = (s) =>
  `<h2 id="avisoCuentaT">¿Borrar tu cuenta?</h2><p>Se borra el progreso guardado en la nube y no se puede recuperar. Lo que hay en este dispositivo se queda. ${s.conClave ? 'Escribe tu contraseña para confirmar que eres tú.' : 'Google te pedirá confirmar que eres tú.'}</p><form data-forma="borrar">${s.conClave ? campoClave('current-password') : ''}<div class="rowc">${boton('no-borrar', 'Cancelar')}${enviar('Borrar mi cuenta', 'ct-mal', s)}</div></form>`;
const salirHtml = (s) =>
  `<h2 id="avisoCuentaT">¿Este dispositivo es tuyo?</h2><p>Tu progreso está en tu cuenta. Si usas una computadora o teléfono de otra persona, quítalo de aquí antes de irte.</p><div class="rowc">${boton('salir="quitar"', 'No es mío: quitar mi progreso', 'pri', s.ocupado)}${boton('salir="dejar"', 'Es mío: solo salir', '', s.ocupado)}</div><p>${enlace('no-salir', 'Cancelar')}</p>`;
const dentroHtml = (s) =>
  `<h2 id="avisoCuentaT">Mi cuenta</h2><p>Entraste como <b>${esc(s.correo)}</b></p><p role="status">${s.texto}</p>${s.copia ? `<p class="ct-nota">Hay una copia del progreso que no elegiste. Si la usas, el de ahora queda como copia.</p>${boton('recuperar', 'Usar la copia')}` : ''}<div class="rowc">${boton('cerrar', 'Cerrar')}${boton('preguntar-salir', 'Salir de la cuenta')}</div><p>${enlace('preguntar', 'Borrar mi cuenta')}</p>`;

const MODOS = {
  entrar: {
    boton: 'Entrar',
    clave: 'current-password',
    otros: [
      ['crear', 'Crear cuenta'],
      ['olvide', 'Olvidé mi contraseña'],
    ],
  },
  crear: { boton: 'Crear cuenta', clave: 'new-password', otros: [['entrar', 'Ya tengo cuenta']] },
  olvide: { boton: 'Enviarme un enlace', clave: '', otros: [['entrar', 'Volver']] },
};
function entrarHtml(s) {
  const m = MODOS[s.modo];
  return `${boton('entrar', 'Entrar con Google', 'pri', s.ocupado)}<p class="ct-nota">o con tu correo</p><form data-forma="correo">${campoCorreo}${m.clave ? campoClave(m.clave) : ''}${enviar(m.boton, '', s)}</form><p class="ct-enlaces">${m.otros.map(([id, n]) => enlace(`modo="${id}"`, n)).join('')}${enlace('cerrar', 'Ahora no')}</p>`;
}
const fueraHtml = (s) =>
  `<h2 id="avisoCuentaT">${s.modo === 'olvide' ? 'Cambia tu contraseña' : 'Guarda tu progreso en la nube'}</h2><p>Sigue donde te quedaste en cualquier computadora o teléfono. Es opcional.</p>${
    s.fase === 'fuera'
      ? entrarHtml(s)
      : `${s.fase === 'falla' ? '<p class="ct-falla">No se pudo conectar. Revisa tu conexión e inténtalo otra vez.</p>' : '<p>Conectando…</p>'}<div class="rowc">${boton('cerrar', 'Ahora no')}${s.fase === 'falla' ? boton('reintentar', 'Reintentar', 'pri') : ''}</div>`
  }`;
function cuerpoHtml(s) {
  if (s.elegir) return elegirHtml(s);
  if (s.fase !== 'dentro') return fueraHtml(s);
  if (s.borrando) return borrarHtml(s);
  return s.saliendo ? salirHtml(s) : dentroHtml(s);
}
// Al repintar no se pierde lo que se estaba escribiendo.
function conservarCampos(repintar) {
  const campos = () => [...$('avisoCuenta').querySelectorAll('input')],
    antes = Object.fromEntries(campos().map((c) => [c.name, c.value])),
    foco = document.activeElement?.name;
  repintar();
  for (const c of campos()) {
    c.value = antes[c.name] ?? '';
    if (c.name === foco) c.focus({ preventScroll: true });
  }
}

function pintar() {
  const s = vm.estado(),
    aviso = $('avisoCuenta'),
    ver = s.visible && enMenu(),
    abre = ver && aviso.hidden;
  $('cuentaBtn').textContent = s.boton;
  if (!ver && aviso.hidden) return;
  aviso.hidden = !ver;
  $('menu').inert = ver || !$('subida').hidden;
  conservarCampos(() =>
    pintarSiCambia(
      'avisoCuenta',
      `<div class="ap-caja ct-caja">${cuerpoHtml(s)}${s.aviso ? `<p class="ct-bien" role="status">${esc(s.aviso)}</p>` : ''}${s.falla ? `<p class="ct-falla" role="alert">${s.falla}</p>` : ''}</div>`,
    ),
  );
  if (abre) aviso.querySelector('[data-cerrar]')?.focus({ preventScroll: true });
}
// Hace algo del ViewModel y pinta antes y después de la espera.
async function hacer(f) {
  const espera = f();
  pintar();
  await espera;
  pintar();
}
export function iniciarCuenta() {
  cuenta = abrirCuenta({ puedeReemplazar: () => mode === 'menu' });
  if (!cuenta) return;
  vm = crearCuentaVM(cuenta);
  $('cuentaBtn').hidden = false;
  $('cuentaBtn').addEventListener('click', () => hacer(vm.abrir));
  alPulsar('avisoCuenta', {
    elegir: (cual) => hacer(() => vm.elegir(cual)),
    entrar: () => hacer(vm.entrar),
    reintentar: () => hacer(vm.abrir),
    modo: (m) => hacer(() => vm.cambiarModo(m)),
    'preguntar-salir': () => hacer(() => vm.preguntarSalir(true)),
    'no-salir': () => hacer(() => vm.preguntarSalir(false)),
    salir: (que) => hacer(() => vm.salir(que === 'dejar')),
    recuperar: () => {
      hacer(vm.recuperar);
      mostrarMensaje('Listo: ahora usas la copia.');
    },
    preguntar: () => hacer(() => vm.preguntarBorrar(true)),
    'no-borrar': () => hacer(() => vm.preguntarBorrar(false)),
    cerrar: () => hacer(vm.cerrar),
  });
  $('avisoCuenta').addEventListener('submit', (e) => {
    e.preventDefault();
    const { correo, clave } = e.target.elements;
    if (e.target.dataset.forma === 'borrar') hacer(() => vm.borrar(clave?.value));
    else hacer(() => vm.enviar(correo.value, clave?.value));
  });
  alAvisar('cuenta', pintar);
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || $('avisoCuenta').hidden) return;
    e.preventDefault(); // la app de Android sabe así que «atrás» ya sirvió para cerrar algo
    hacer(vm.cerrar);
  });
  // El menú aparece al cerrar la portada y al terminar una misión.
  new MutationObserver(() => {
    if (enMenu()) hacer(vm.volverAlMenu);
  }).observe($('menu'), { attributes: true, attributeFilter: ['style'] });
  // Al dejar la página se sube lo pendiente; al volver se trae lo que se haya jugado en otro aparato.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden ? cuenta.hayCambios() : enMenu()) hacer(document.hidden ? cuenta.sincronizar : vm.volverAlMenu);
  });
  addEventListener('online', () => cuenta.hayCambios() && cuenta.sincronizar());
  cuenta.iniciar();
  pintar();
}
