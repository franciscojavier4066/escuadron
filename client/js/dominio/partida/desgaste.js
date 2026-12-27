import { CURM } from '../mundos/mapa.js';
import { ITEM, ITEMS } from '../objetos/catalogo.js';
import { codificarDesgaste, desgastePorUso } from '../objetos/desgaste.js';
import { mkIt } from '../objetos/equipo.js';
import { H } from './estado.js';

const TRAMO_MAX = 400; // px por paso: más que eso es un traslado, no una caminata

// Gasta las piezas que `P` está usando. `P.dg` guarda los puntos perdidos en esta misión por objeto.
// No se gastan en la práctica ni en Enfrentamiento, ni las que aún no llegan a su nivel o ya están en 0 %.
export function gastar(P, uso, cuanto = 1) {
  if (CURM.pvp || H?.tt || !(cuanto > 0)) return;
  let cambio = false;
  P.dg = P.dg || {};
  for (const { id, lv } of P.it || []) {
    const puntos = desgastePorUso(id, uso) * cuanto;
    if (!puntos || lv > P.lvl) continue;
    const antes = P.dg[id] || 0;
    P.dg[id] = antes + puntos;
    cambio ||= Math.floor(P.dg[id]) > Math.floor(antes);
  }
  if (cambio) mkIt(P); // sus estadísticas bajan un punto a la vez
}
export const gastarAlCaminar = (P, x, y) => gastar(P, 'camino', Math.min(TRAMO_MAX, Math.hypot(P.x - x, P.y - y)) / 1000);

// Lo que viaja en el resumen: solo las piezas que ya perdieron al menos un punto (0 si ninguna).
export function infoDesgaste(P) {
  const L = Object.entries(P.dg || {})
    .filter(([, puntos]) => puntos >= 1)
    .map(([id, puntos]) => codificarDesgaste(ITEMS.indexOf(ITEM[id]), puntos));
  return L.length ? L : 0;
}
