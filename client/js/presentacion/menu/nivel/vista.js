import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { alCambiarPerfil, perfil } from '../perfil.js';
import { crearNivelVM } from './viewmodel.js';

const vm = crearNivelVM(perfil);

const barraHtml = (s) =>
  `<b>Nivel ${s.nivel}</b><span class="nvb"><i style="width:${s.porcentaje}%"></i></span><span class="nve">${s.experiencia}</span><span class="nvp ${s.libres ? 'hay' : ''}">${s.aviso}</span>`;
const fichaHtml = (f) =>
  `<div class="nvf" style="--c:${f.c}"><div class="nvt"><b>${f.n}</b><strong>${f.total}</strong></div><small>${f.cadaPunto}${f.nota ? ` · ${f.nota}` : ''}</small><div class="nvm"><button type="button" class="btn" data-quita="${f.id}" aria-label="Quitar un punto de ${f.n}" ${f.puedeQuitar ? '' : 'disabled'}>−</button><span><b>${f.puntos}</b> de ${f.maximo}</span><button type="button" class="btn sec" data-suma="${f.id}" aria-label="Poner un punto en ${f.n}" ${f.puedeSumar ? '' : 'disabled'}>+</button></div><small class="nvg">${f.gana}</small></div>`;
const energiaHtml = (e) =>
  `<div class="nvn"><h4>${e.titulo}</h4><p>${e.intro}</p><ul>${e.formas.map((f) => `<li><b>${f.n}:</b> ${f.d}</li>`).join('')}</ul></div>`;

export function pintarNivel() {
  const s = vm.estado();
  $('nivelBarra').innerHTML = barraHtml(s);
  $('nivel').innerHTML =
    `<p class="nvl ${s.libres ? 'hay' : ''}" role="status">${s.puntos}</p><div class="nvs">${s.fichas.map(fichaHtml).join('')}</div><p class="nota">Los números son de <b>${s.heroe}</b> al empezar la misión, sin objetos ni runas.</p>${energiaHtml(s.energia)}`;
}
// Al repintar se pierde el foco del teclado: vuelve al mismo botón, o al otro si ese ya no se puede usar.
function mover(id, cuanto) {
  vm.mover(id, cuanto);
  const [mismo, otro] = cuanto > 0 ? ['suma', 'quita'] : ['quita', 'suma'];
  ($('nivel').querySelector(`[data-${mismo}=${id}]:enabled`) ?? $('nivel').querySelector(`[data-${otro}=${id}]`))?.focus();
}
export function iniciarNivel() {
  alPulsar('nivel', { suma: (id) => mover(id, 1), quita: (id) => mover(id, -1) });
  alCambiarPerfil(pintarNivel);
}
