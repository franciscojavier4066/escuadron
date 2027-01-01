import { guaridaDe } from '../../../dominio/mundos/guaridas.js';
import { puntoDeBajada } from '../../../dominio/partida/abordar.js';
import { me } from '../../../datos/sala.js';
import { $, pintarSiCambia } from '../../comun/dom.js';
import { conTecla } from '../../comun/tactil.js';
import { pushAct } from '../../partida/acciones.js';
import { G, L, idx } from '../../partida/estado.js';
import { sfx } from '../../sonido/efectos.js';
import { crearBajarVM } from './viewmodel.js';

const A_BORDO = 4096;
const vm = crearBajarVM({
  leer() {
    const st = G?.pl[idx];
    return st && L
      ? { nave: G.ex, portal: G.pt && guaridaDe(G.wd)?.la, aBordo: st[14] & A_BORDO, jugando: G.st === 'play' }
      : null;
  },
  // Su posición la manda cada jugador: sale del círculo antes de avisar, para no volver a subir sin querer.
  enviar() {
    const { x, y } = puntoDeBajada({ x: G.ex[0], y: G.ex[1] }, G.pt, G.mid);
    Object.assign(L, { x, y, tx: x, ty: y, mv: false });
    Object.assign(me, { x, y });
    pushAct('n');
  },
});
export const puedeBajar = vm.puede;

const ocultar = () => ($('bajar').style.display = 'none');
export function pintarBajar() {
  const e = vm.estado();
  if (!e) return ocultar();
  pintarSiCambia(
    'bajar',
    `<b>${e.titulo}</b><p>${e.texto}</p><div class="rowc"><button type="button" class="btn pri" data-bajar="1">${conTecla('Salir de la nave', 'Enter')}</button></div>`,
  );
  $('bajar').style.display = 'block';
}
export function bajarDeLaNave() {
  if (!vm.bajar()) return;
  ocultar();
  sfx('ab');
}
// `donde`: lo que se pulsó dentro del aviso, con el ratón o con el dedo.
export function responderBajar(donde) {
  if (donde.closest('[data-bajar]')) bajarDeLaNave();
}
export function iniciarBajar() {
  $('bajar').addEventListener('mousedown', (e) => {
    e.stopPropagation();
    if (e.button === 0) responderBajar(e.target);
  });
}
