import { prof } from '../../datos/perfil-repositorio.js';
import { BAGMAX, BAGST, MATS } from '../../dominio/objetos/mejora.js';
import { matSvg } from '../graficos/iconos.js';

export function bagHtml() {
  const used = prof.bag.reduce((a, n) => a + Math.ceil(n / BAGST), 0);
  return `<div class="bagbox"><h4 class="wsh">Mochila para la torre · ${used}/${BAGMAX} espacios (10 por espacio)</h4><p class="sub" style="font-size:13px;margin:0 0 6px">El herrero solo puede usar lo que lleves aquí más lo que consigas en la torre. Lo que no uses se queda en tu perfil.</p>${MATS.map((m, i) => `<div class="bagr">${matSvg(i, 20)}<span>${m.n} <small>(tienes ${prof.mat[i]})</small></span><button type="button" data-bag="${i}:-5">−5</button><button type="button" data-bag="${i}:-1">−</button><b>${Math.min(prof.bag[i], prof.mat[i])}</b><button type="button" data-bag="${i}:1">+</button><button type="button" data-bag="${i}:5">+5</button></div>`).join('')}</div>`;
}
