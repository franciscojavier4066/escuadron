import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { sonarPunto, sonarSubida } from '../../sonido/subida.js';
import { perfil } from '../perfil.js';
import { crearSubidaVM } from './viewmodel.js';

const vm = crearSubidaVM(perfil);
const CHISPAS = 18;

// Cada chispa sale hacia su lado; el ángulo y la distancia los usa la animación de estilos/subida.css.
const chispasHtml = Array.from(
  { length: CHISPAS },
  (_, i) => `<i style="--a:${(360 / CHISPAS) * i}deg;--d:${i % 2 ? 150 : 105}px"></i>`,
).join('');
const medallaHtml = (s) =>
  `<div class="sbm" aria-hidden="true"><div class="sbr"></div><div class="sbo"></div><div class="sbc">${chispasHtml}</div><div class="sbe"><small>Nivel</small><b class="viejo">${s.desde}</b><b class="nuevo">${s.nivel}</b></div></div>`;
const fichaHtml = (f, i, recien) =>
  `<button type="button" class="sbf ${f.id === recien ? 'recien' : ''}" style="--c:${f.c};--i:${i}" data-punto="${f.id}" ${f.puedeSumar ? '' : 'disabled'}><span>${f.n}</span><strong>${f.antes ? `<s>${f.antes}</s> ` : ''}${f.total}</strong><small>${f.detalle}${f.nota ? `<em> · ${f.nota}</em>` : ''}</small></button>`;

function pintarPuntos(recien) {
  const s = vm.estado();
  $('subidaAviso').textContent = s.aviso;
  $('subidaFichas').innerHTML = s.fichas.map((f, i) => fichaHtml(f, i, recien)).join('');
  $('subidaSalir').textContent = s.salir;
  $('subidaSalir').classList.toggle('pri', s.terminado);
}
function subir(id) {
  vm.subir(id);
  sonarPunto();
  $('subidaFichas').classList.remove('entra'); // la entrada de las fichas es solo al abrir
  pintarPuntos(id);
  // Al repintar se pierde el foco del teclado: vuelve a la misma ficha, o al botón de salir si ya no hay puntos.
  ($('subidaFichas').querySelector(`[data-punto=${id}]:enabled`) ?? $('subidaSalir')).focus({ preventScroll: true });
}
export function cerrarSubida() {
  if ($('subida').hidden) return;
  $('subida').hidden = true;
  $('subida').innerHTML = '';
  $('menu').inert = false;
}
// `desde`: el nivel de jugador que tenía antes de la misión.
export function celebrarSubida(desde) {
  vm.empezar(desde);
  const s = vm.estado();
  $('subida').innerHTML =
    `<div class="sbx">${medallaHtml(s)}<div class="sbt"><h2 id="subidaT">¡Subiste al nivel ${s.nivel}!</h2><p class="sbp">${s.premio}</p></div><div class="sbd"><p id="subidaAviso" role="status"></p><div id="subidaFichas" class="entra"></div><p class="nota">${s.nota}</p><button type="button" class="btn" id="subidaSalir" data-cierra="1"></button></div></div>`;
  pintarPuntos();
  $('subida').hidden = false;
  $('menu').inert = true;
  $('subida').scrollTop = 0;
  $('subida').focus({ preventScroll: true });
  sonarSubida();
}
export function iniciarSubida() {
  alPulsar('subida', { punto: subir, cierra: cerrarSubida });
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || $('subida').hidden) return;
    e.preventDefault(); // la app de Android sabe así que «atrás» ya sirvió para cerrar algo
    cerrarSubida();
  });
}
