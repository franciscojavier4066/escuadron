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
const borrarHtml = (s) =>
  `<h2 id="avisoCuentaT">¿Borrar tu cuenta?</h2><p>Se borra el progreso guardado en la nube y no se puede recuperar. Lo que hay en este dispositivo se queda. Google te pedirá confirmar que eres tú.</p><div class="rowc">${boton('no-borrar', 'Cancelar')}${boton('borrar', 'Borrar mi cuenta', 'ct-mal', s.ocupado)}</div>`;
const dentroHtml = (s) =>
  `<h2 id="avisoCuentaT">Mi cuenta</h2><p>Entraste como <b>${esc(s.correo)}</b></p><p role="status">${s.texto}</p>${s.copia ? `<p class="ct-nota">Hay una copia del progreso que no elegiste. Si la usas, el de ahora queda como copia.</p>${boton('recuperar', 'Usar la copia')}` : ''}<div class="rowc">${boton('cerrar', 'Cerrar')}${boton('salir', 'Salir de la cuenta', '', s.ocupado)}</div><button type="button" class="enlace ct-borrar" data-preguntar>Borrar mi cuenta</button>`;
const fueraHtml = (s) =>
  `<h2 id="avisoCuentaT">Guarda tu progreso en la nube</h2><p>Entra con tu cuenta de Google y sigue jugando donde te quedaste en otra computadora o teléfono. Es opcional: sin cuenta, el progreso se queda en este navegador.</p>${s.fase === 'falla' ? '<p class="ct-falla">No se pudo conectar. Revisa tu conexión e inténtalo otra vez.</p>' : ''}<div class="rowc">${boton('cerrar', 'Ahora no')}${s.fase === 'falla' ? boton('reintentar', 'Reintentar', 'pri') : boton('entrar', s.fase === 'fuera' ? 'Entrar con Google' : 'Conectando…', 'pri', s.fase !== 'fuera' || s.ocupado)}</div>`;

function pintar() {
  const s = vm.estado(),
    aviso = $('avisoCuenta'),
    ver = s.visible && enMenu(),
    abre = ver && aviso.hidden;
  $('cuentaBtn').textContent = s.boton;
  if (!ver && aviso.hidden) return;
  aviso.hidden = !ver;
  $('menu').inert = ver || !$('subida').hidden;
  const cuerpo = s.elegir ? elegirHtml(s) : s.fase !== 'dentro' ? fueraHtml(s) : s.borrando ? borrarHtml(s) : dentroHtml(s);
  pintarSiCambia(
    'avisoCuenta',
    `<div class="ap-caja ct-caja">${cuerpo}${s.falla ? `<p class="ct-falla" role="alert">${s.falla}</p>` : ''}</div>`,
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
    salir: () => hacer(vm.salir),
    recuperar: () => {
      hacer(vm.recuperar);
      mostrarMensaje('Listo: ahora usas la copia.');
    },
    preguntar: () => hacer(() => vm.preguntarBorrar(true)),
    'no-borrar': () => hacer(() => vm.preguntarBorrar(false)),
    borrar: () => hacer(vm.borrar),
    cerrar: () => hacer(vm.cerrar),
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
