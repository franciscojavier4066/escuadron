import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { SVI } from '../../graficos/iconos.js';
import { mostrarMensaje } from '../mensaje.js';
import { alCambiarPerfil, perfil } from '../perfil.js';
import { crearPasivasVM } from './viewmodel.js';

const vm = crearPasivasVM(perfil);

const puestaHtml = (f) =>
  `<button type="button" data-lleva="${f.id}" style="--c:${f.c}" title="Quitar ${f.n}">${SVI[f.i]}<span><b>${f.n}</b>Nivel ${f.romano} · quitar</span></button>`;
const siguienteHtml = (s) =>
  s
    ? `<button type="button" class="pse" data-espacio="1" ${s.falta ? 'disabled' : ''}><span><b>+ Espacio ${s.numero} · ${s.costo} oro</b>${s.falta ? `Te faltan ${s.falta} de oro` : 'Lleva una pasiva más'}</span></button>`
    : '';
const llevasHtml = ({ llevas, espacios, siguiente, oro }) =>
  `<div class="psl"><b>Empiezas con <small>${llevas.length} de ${espacios}</small></b>${llevas.map(puestaHtml).join('')}${'<div class="psv">Espacio libre</div>'.repeat(espacios - llevas.length)}${siguienteHtml(siguiente)}<span class="pso">${oro} oro</span></div>`;
const fichaHtml = (f) =>
  `<div class="psf ${f.seLleva ? 'on' : ''}" style="--c:${f.c}"><div class="psc">${SVI[f.i]}<div><b>${f.n}</b><span class="psn" role="img" aria-label="Nivel ${f.nivel} de ${f.niveles.length}">${f.niveles.map((x) => `<i class="${x ? 'on' : ''}"></i>`).join('')}</span></div></div><p>${f.riesgo ? '<em class="riesgo">⚠ Riesgo alto</em>' : ''}${f.d}</p><small>${f.poder}</small><div class="psb"><button type="button" class="btn sec" data-sube="${f.id}" ${f.sePuede ? '' : 'disabled'} title="${f.falta}">${f.boton}</button>${f.comprada ? `<button type="button" class="btn" data-lleva="${f.id}" aria-pressed="${f.seLleva}" ${f.puedeLlevar ? '' : 'disabled'}>${f.seLleva ? '✓ La llevas' : 'Llevar'}</button>` : ''}</div></div>`;

export function pintarPasivas() {
  const s = vm.estado();
  $('pasivas').innerHTML = `${llevasHtml(s)}<div class="psg">${s.fichas.map(fichaHtml).join('')}</div>`;
}
export function iniciarPasivas() {
  alPulsar('pasivas', {
    sube: (id) => mostrarMensaje(vm.mejorar(id)),
    espacio: () => mostrarMensaje(vm.comprarEspacio()),
    lleva: (id) => mostrarMensaje(vm.alternar(id)),
  });
  alCambiarPerfil(pintarPasivas);
}
