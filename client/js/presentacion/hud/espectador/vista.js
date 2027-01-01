import { CURM } from '../../../dominio/mundos/mapa.js';
import { $, esc, pintarSiCambia } from '../../comun/dom.js';
import { tactil } from '../../comun/tactil.js';
import { SLOTC } from '../../graficos/figuras.js';
import { esEspectador, seguirA, seguirOtro, siguiendo } from '../../partida/espectador.js';
import { G, idx } from '../../partida/estado.js';
import { vistaEspectador } from './viewmodel.js';

const boton = (paso, signo, nombre, tecla) =>
  `<button type="button" data-otro="${paso}" aria-label="${nombre}">${signo}${tactil() ? '' : `<kbd>${tecla}</kbd>`}</button>`;
const html = (v) =>
  `<div class="fila">${boton(-1, '‹', 'Ver al anterior', '←')}<div class="quien"><b>${v.propio ? '' : '👁 '}${esc(v.titulo)}</b>${v.detalle ? `<span>${esc(v.detalle)}</span>` : ''}${v.vida === null ? '' : `<div class="hpb"><i style="width:${v.vida}%"></i></div>`}</div>${boton(1, '›', 'Ver al siguiente', '→')}</div><p>${esc(v.nota)}</p>`;

export function pintarEspectador() {
  const activo = esEspectador(),
    el = $('espectador');
  document.body.classList.toggle('espectador', activo); // abre paso a los toques en las tarjetas del equipo
  el.style.display = activo ? 'block' : 'none';
  if (!activo) return;
  const v = vistaEspectador({ G, idx, sigue: siguiendo(), pvp: CURM.pvp });
  el.style.setProperty('--c', SLOTC[v.sigue]);
  pintarSiCambia('espectador', html(v));
  $('team').children[v.sigue]?.classList.add('visto');
}
export function cerrarEspectador() {
  document.body.classList.remove('espectador');
  $('espectador').style.display = 'none';
}
// `donde`: lo que se pulsó, con el ratón o con el dedo.
export function usarEspectador(donde) {
  const otro = donde.closest('[data-otro]'),
    tarjeta = donde.closest('.tm');
  if (otro) seguirOtro(+otro.dataset.otro);
  else if (tarjeta) seguirA([...$('team').children].indexOf(tarjeta));
}
export function iniciarEspectador() {
  for (const id of ['espectador', 'team'])
    $(id).addEventListener('mousedown', (e) => {
      e.stopPropagation();
      if (e.button === 0) usarEspectador(e.target);
    });
}
