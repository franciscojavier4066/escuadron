import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { matSvg } from '../../graficos/iconos.js';
import { sala } from '../escuadron/estado-sala.js';
import { perfil } from '../perfil.js';
import { crearMochilaVM } from './viewmodel.js';

const vm = crearMochilaVM({ ...perfil, leerSala: sala.leer });

const materialHtml = (m, i) =>
  `<div class="bagr">${matSvg(i, 20)}<span>${m.n} <small>(tienes ${m.tengo})</small></span><button type="button" data-bag="${i}:-5">−5</button><button type="button" data-bag="${i}:-1">−</button><b>${m.llevo}</b><button type="button" data-bag="${i}:1">+</button><button type="button" data-bag="${i}:5">+5</button></div>`;

let pintado = '';
export function pintarMochila() {
  const s = vm.estado(),
    html = s.visible
      ? `<div class="bagbox"><h4 class="wsh">Mochila para la torre · ${s.usados}/${s.espacios} espacios (10 por espacio)</h4><p class="sub" style="font-size:13px;margin:0 0 6px">El herrero solo puede usar lo que lleves aquí más lo que consigas en la torre. Lo que no uses se queda en tu perfil.</p>${s.materiales.map(materialHtml).join('')}</div>`
      : '';
  if (html === pintado) return;
  pintado = html;
  $('bagBox').innerHTML = html;
}
export function iniciarMochila(alElegir) {
  alPulsar('bagBox', {
    bag: (v) => {
      vm.cargar(...v.split(':').map(Number));
      alElegir();
    },
  });
}
