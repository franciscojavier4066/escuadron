import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { iconoHechizo } from '../../graficos/hechizos-iconos.js';
import { mostrarMensaje } from '../mensaje.js';
import { alCambiarPerfil, perfil } from '../perfil.js';
import { crearHechizosVM } from './viewmodel.js';

const vm = crearHechizosVM(perfil);

const espacioHtml = (e) =>
  `<div class="hes ${e.abierto ? 'on' : ''}"><kbd>${e.tecla}</kbd><i class="heq">${e.id ? iconoHechizo(e.id) : '🔒'}</i><span><b>${e.n}</b><small>${e.falta || e.nota}</small></span>${e.abierto ? '' : `<button type="button" class="btn" data-abre="${e.k}" ${e.puede ? '' : 'disabled'}>${e.id ? 'Poder cambiarlo' : 'Abrir'} · ${e.costo} oro</button>`}</div>`;
const hechizoHtml = (a) =>
  `<div class="hef ${a.va ? 'on' : ''}" style="--c:${a.c}"><div class="hec"><i class="heq">${iconoHechizo(a.id)}</i><div><b>${a.n}</b><small>${a.recarga}</small></div></div><p>${a.d}</p><div class="heb">${a.botones
    .map(
      (b) =>
        `<button type="button" class="btn sec" data-pon="${b.k}" data-id="${a.id}" aria-pressed="${b.puesto}" ${b.puede ? '' : 'disabled'}>${b.texto}</button>`,
    )
    .join('')}</div></div>`;

export function pintarHechizos() {
  const s = vm.estado();
  $('hechizos').innerHTML =
    `<div class="hel">${s.espacios.map(espacioHtml).join('')}</div><div class="heg">${s.hechizos.map(hechizoHtml).join('')}</div>`;
}
export function iniciarHechizos() {
  alPulsar('hechizos', {
    abre: (k) => mostrarMensaje(vm.abrir(k)),
    pon: (k, boton) => mostrarMensaje(vm.poner(k, boton.dataset.id)),
  });
  alCambiarPerfil(pintarHechizos);
}
