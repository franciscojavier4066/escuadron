import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { mapThumb } from '../../dibujo/escenario.js';
import { sala } from '../escuadron/estado-sala.js';
import { perfil } from '../perfil.js';
import { crearMapasVM } from './viewmodel.js';

const vm = crearMapasVM({ leer: perfil.leer, leerSala: sala.leer, cambiar: sala.cambiar });

const PREMIOS = {
  hielo: ' <span class="tag" style="border-color:#7dd3fc;color:#bae6fd">Set de Hielo</span>',
  herrero: ' <span class="tag" style="border-color:#e11d48;color:#fda4af">Herrero</span>',
  dragon: ' <span class="tag" style="border-color:#f97316;color:#fdba74">Portal al Dragón</span>',
};
const mundoHtml = (w, i) =>
  `<button type="button" class="wbtn" data-wd="${i}" style="--wc:${w.c}" aria-pressed="${w.elegido}" ${w.sePuede ? '' : 'disabled'}><b>${w.n}</b><small>${w.nota}</small></button>`;
const mapaHtml = (m, i) =>
  `<button type="button" class="mbtn" data-mp="${i}" aria-pressed="${m.elegido}" ${m.sePuede ? '' : 'disabled'}><img class="mth" src="${mapThumb(m.forma, m.conJefe ? 1 : 0, 0, 1)}" alt=""><b>${m.n}${m.conJefe ? ' <span class="tag">Jefe</span>' + PREMIOS[m.premio] : ''}</b><small>${[m.nota, ...m.detalles].join('<br>')}</small><span class="dots">${m.ganado.map((d) => `<i style="background:${d.c || '#ffffff1a'}" title="${d.n}"></i>`).join('')}</span></button>`;

export function pintarMapas() {
  const s = vm.estado();
  $('worldSel').innerHTML =
    `<h4 class="wsh">Mundo y mapa${s.puedoElegir ? '' : ' · elige el anfitrión'}</h4><div class="worlds">${s.mundos.map(mundoHtml).join('')}</div>` +
    (s.mapas.length ? `<div class="maps">${s.mapas.map(mapaHtml).join('')}</div>` : '');
}
// `alElegir` repinta el escuadrón completo: la mochila y el mensaje dependen del mapa.
export function iniciarMapas(alElegir) {
  alPulsar('worldSel', {
    wd: (i) => {
      vm.elegirMundo(+i);
      alElegir();
    },
    mp: (i) => {
      vm.elegirMapa(+i);
      alElegir();
    },
  });
}
