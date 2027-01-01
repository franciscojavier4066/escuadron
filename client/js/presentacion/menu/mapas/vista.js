import { alPulsar } from '../../comun/clics.js';
import { pintarSiCambia } from '../../comun/dom.js';
import { mapThumb } from '../../dibujo/escenario.js';
import { sala } from '../escuadron/estado-sala.js';
import { perfil } from '../perfil.js';
import { crearMapasVM } from './viewmodel.js';

const vm = crearMapasVM({ leer: perfil.leer, leerSala: sala.leer, cambiar: sala.cambiar });

const PREMIOS = {
  hielo: ' <span class="tag" style="border-color:#7dd3fc;color:#bae6fd">Set de Hielo</span>',
  herrero: ' <span class="tag" style="border-color:#e11d48;color:#fda4af">Herrero</span>',
  dragon: ' <span class="tag" style="border-color:#f97316;color:#fdba74">Set de Dragón</span>',
  tormenta: ' <span class="tag" style="border-color:#facc15;color:#fef08a">Cristal de escarcha</span>',
  vacio: ' <span class="tag" style="border-color:#c084fc;color:#e9d5ff">Fragmento del abismo</span>',
  carmesi: ' <span class="tag" style="border-color:#f43f5e;color:#fecdd3">Corazón de brasa</span>',
  peste: ' <span class="tag" style="border-color:#84cc16;color:#d9f99d">Corazón de brasa</span>',
};
const PORTAL = ' <span class="tag" style="border-color:#a78bfa;color:#ddd6fe">Portal al jefe mayor</span>';
const mundoHtml = (w) =>
  `<button type="button" class="wbtn" data-wd="${w.i}" style="--wc:${w.c}" aria-pressed="${w.elegido}" ${w.sePuede ? '' : 'disabled'}><b>${w.n}</b><small>${w.nota}</small></button>`;
const ganadoHtml = (m) =>
  `<span class="dots">${m.ganado.map((d) => `<i style="background:${d.c || '#ffffff1a'}" title="${d.n}${d.c ? ': ganado' : ''}"></i>`).join('')}</span>`;
const mapaHtml = (m, i) =>
  `<button type="button" class="mbtn" data-mp="${i}" aria-pressed="${m.elegido}" ${m.sePuede ? '' : 'disabled'} ${m.abierto ? '' : 'title="Gana el mapa anterior para abrirlo"'}><img class="mth" src="${mapThumb(m.forma, m.conJefe ? 1 : 0, 0, 1)}" alt=""><b>${m.abierto ? '' : '🔒 '}${m.n}</b>${ganadoHtml(m)}</button>`;
// Solo se explica el mapa elegido.
const detalleHtml = (m) =>
  `<p class="nota"><b>${m.n}</b>${m.conJefe ? ' <span class="tag">Jefe</span>' + PREMIOS[m.premio] + (m.portal ? PORTAL : '') : ''} · ${[m.nota, ...m.detalles].map((t) => t.replace(/\.$/, '')).join('. ')}</p>`;

export function pintarMapas() {
  const s = vm.estado(),
    elegido = s.mapas.find((m) => m.elegido);
  pintarSiCambia(
    'worldSel',
    (s.puedoElegir ? '' : '<p class="nota">Lo elige el anfitrión.</p>') +
      `<div class="worlds">${s.mundos.map(mundoHtml).join('')}</div>` +
      (s.mapas.length > 1 ? `<div class="maps">${s.mapas.map(mapaHtml).join('')}</div>` : '') +
      (elegido ? detalleHtml(elegido) : '') +
      (s.hayProximos ? '<p class="nota">Pronto habrá más mundos.</p>' : ''),
  );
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
