import { alPulsar } from '../../comun/clics.js';
import { pintarSiCambia } from '../../comun/dom.js';
import { sala } from '../escuadron/estado-sala.js';
import { mostrarMensaje } from '../mensaje.js';
import { alCambiarPerfil, perfil } from '../perfil.js';
import { crearEncargosVM } from './viewmodel.js';

const vm = crearEncargosVM({ ...perfil, leerSala: sala.leer });

const estrellas = (n) => `<i class="ees" role="img" aria-label="Nivel ${n} de 4">${'★'.repeat(n)}<u>${'★'.repeat(4 - n)}</u></i>`;
const cartaHtml = (c) =>
  `<li class="enca n${c.nivel}${c.tomada ? ' on' : ''}"><div><b>${c.n} ${estrellas(c.nivel)}</b><p>${c.texto}</p><p class="epr">${c.premios.map((t) => `<span>${t}</span>`).join('')}</p>${c.nota ? `<small>${c.nota}</small>` : ''}${c.aviso ? `<small class="ojo">⚠ ${c.aviso}</small>` : ''}</div><button type="button" class="btn sec" data-toma="${c.id}" aria-pressed="${c.tomada}">${c.tomada ? '✓ Aceptado' : 'Aceptar'}</button></li>`;

export function pintarEncargos() {
  const s = vm.estado();
  pintarSiCambia(
    'encargos',
    `<ul class="encs">${s.cartas.map(cartaHtml).join('')}</ul><div class="epie"><small>Encargos cumplidos: <b>${s.hechos}</b></small><button type="button" class="btn" data-otros="1" ${s.cambiar.puede ? '' : 'disabled'}>↻ Ver otros · ${s.cambiar.costo} oro</button></div>`,
  );
}
export function iniciarEncargos() {
  alPulsar('encargos', {
    toma: (id) => mostrarMensaje(vm.alternar(id)),
    otros: () => mostrarMensaje(vm.cambiar()),
  });
  alCambiarPerfil(pintarEncargos);
}
