import { $, pintarSiCambia } from '../../comun/dom.js';
import { conTecla } from '../../comun/tactil.js';
import { pushAct } from '../../partida/acciones.js';
import { G, L, idx } from '../../partida/estado.js';
import { sfx } from '../../sonido/efectos.js';
import { eligiendoPasiva } from '../eleccion/vista.js';
import { crearSubirVM } from './viewmodel.js';

const vm = crearSubirVM({
  leer() {
    const st = G?.pl[idx];
    return st && L
      ? {
          nave: G.ex,
          herrero: G.sm,
          heroe: L,
          caido: st[6],
          aBordo: st[14] & 4096,
          ocupado: G.st !== 'play' || eligiendoPasiva(),
        }
      : null;
  },
  enviar: () => pushAct('s'),
});
export const preguntandoSubir = vm.preguntando;

const html = () =>
  `<b>¿Ya te quieres ir?</b><p>Si subes, ya no podrás mejorar nada con el herrero. Para irte después, vuelve a entrar al círculo.</p><div class="rowc"><button type="button" class="btn pri" data-quedarse="1">Todavía no</button><button type="button" class="btn" data-irse="1">${conTecla('Sí, subir', 'Enter')}</button></div>`;
const ocultar = () => ($('subir').style.display = 'none');

export function pintarSubir() {
  if (!vm.estado()) return ocultar();
  pintarSiCambia('subir', html());
  $('subir').style.display = 'block';
}
export function subirALaNave() {
  if (!vm.subir()) return;
  ocultar();
  sfx('ab');
}
// `donde`: lo que se pulsó dentro de la pregunta, con el ratón o con el dedo.
export function responderSubir(donde) {
  if (donde.closest('[data-irse]')) subirALaNave();
  else if (donde.closest('[data-quedarse]') && vm.quedarse()) ocultar();
}
export function iniciarSubir() {
  $('subir').addEventListener('mousedown', (e) => {
    e.stopPropagation();
    if (e.button === 0) responderSubir(e.target);
  });
}
