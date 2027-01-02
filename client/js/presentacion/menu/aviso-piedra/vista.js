import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { gemSvg } from '../../graficos/iconos.js';
import { itemSvg } from '../../graficos/objetos-iconos.js';
import { sonarMejora, sonarRotura } from '../../sonido/fragua.js';
import { mostrarMensaje } from '../mensaje.js';
import { perfil } from '../perfil.js';
import { crearAvisoPiedraVM } from './viewmodel.js';

const vm = crearAvisoPiedraVM(perfil);

const dibujoHtml = ({ it, piedra, sale }) =>
  `<div class="ap-dibujo ${sale ? 'sale' : ''}">${piedra ? `${gemSvg(piedra.k, 44)}<i>→</i>` : ''}${itemSvg(it, 56)}</div>`;
const riesgoHtml = (r) =>
  `<div class="ap-barra" aria-hidden="true"><i style="width:${r.exito}%"></i></div><div class="ap-riesgo"><p class="bien"><b>${r.exito} % sale bien</b>${r.siSale}</p><p class="mal"><b>${r.falla} % falla</b>${r.siFalla}</p></div>`;
const preguntaHtml = (s) =>
  `<h2 id="avisoPiedraT">${s.titulo}</h2>${dibujoHtml(s)}${s.texto ? `<p>${s.texto}</p>` : ''}${s.riesgo ? riesgoHtml(s.riesgo) : ''}${s.precio ? `<p class="ap-precio">Cuesta <b>${s.precio} de oro</b>.${s.falta ? ` <span>Te faltan ${s.falta}.</span>` : ''}</p>` : ''}<div class="rowc"><button type="button" class="btn" data-cancelar="1">Cancelar</button><button type="button" class="btn pri" data-aceptar="1" ${s.falta ? 'disabled' : ''}>Aceptar</button></div>`;
const resultadoHtml = (s) =>
  `<div class="ap-final ${s.exito ? 'bien' : 'mal'}" role="alert">${dibujoHtml(s)}<h2 id="avisoPiedraT">${s.exito ? '¡COLOCADA!' : '¡SE ROMPIÓ LA PIEDRA!'}</h2><p>${s.texto}</p></div><div class="rowc"><button type="button" class="btn pri" data-cancelar="1">Continuar</button></div>`;

function pintar() {
  const s = vm.estado(),
    aviso = $('avisoPiedra');
  aviso.hidden = !s;
  $('menu').inert = !!s;
  aviso.innerHTML = s ? `<div class="ap-caja">${s.fase === 'resultado' ? resultadoHtml(s) : preguntaHtml(s)}</div>` : '';
  // El foco empieza en lo que no gasta nada.
  aviso.querySelector('[data-cancelar]')?.focus({ preventScroll: true });
}
function cerrar() {
  vm.cancelar();
  pintar();
}
// Lo llaman la sección de piedras y «Tus objetos». `tipo`: 'colocar', 'quitar', 'limpiar' o 'abrir'.
export function preguntar(tipo, id, codigo) {
  if (vm.preguntar(tipo, id, codigo)) pintar();
}
function aceptar() {
  const r = vm.aceptar();
  if (!r) return;
  pintar();
  if (r.mensaje) return mostrarMensaje(r.mensaje);
  (r.exito ? sonarMejora : sonarRotura)();
}
export function iniciarAvisoPiedra() {
  alPulsar('avisoPiedra', { aceptar, cancelar: cerrar });
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || $('avisoPiedra').hidden) return;
    e.preventDefault(); // la app de Android sabe así que «atrás» ya sirvió para cerrar algo
    cerrar();
  });
}
