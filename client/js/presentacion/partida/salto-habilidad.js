import { destinoDeSalto, segundosDeSalto } from '../../dominio/heroes/desplazamiento.js';
import { KITS } from '../../dominio/heroes/kits/index.js';
import { L } from './estado.js';

// El héroe propio lo mueve su pantalla: el salto de una habilidad sale al terminar la anticipación.
export function programarSalto(rl, k, punto) {
  const { salto, prep } = KITS[rl][k];
  if (salto) L.salto = { salto, punto, t: prep };
}
export function pasoSaltoHabilidad(dt) {
  if (!L.salto || (L.salto.t -= dt) > 0) return;
  const { salto, punto } = L.salto,
    rumbo = L.mv ? Math.atan2(L.ty - L.y, L.tx - L.x) : null,
    destino = destinoDeSalto(salto, { x: L.x, y: L.y, rumbo }, punto),
    dura = segundosDeSalto(salto, L, destino);
  L.salto = null;
  if (!(dura > 0)) return;
  Object.assign(L, {
    jt: dura,
    jvx: (destino.x - L.x) / dura,
    jvy: (destino.y - L.y) / dura,
    mv: false,
    wu: 0,
    bs: 0,
  });
}
