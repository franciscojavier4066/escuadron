import { WW } from '../../comun/constantes.js';
import { clamp, rnd } from '../../comun/util.js';
import { CURM, WH, gateY } from '../../mundos/mapa.js';
import { enFogata, vientoEn } from '../../mundos/terreno/viento.js';
import { MON } from '../../mundos/monstruos.js';
import { spawnMon } from '../grupos.js';
import { svEvt } from '../pasivas.js';

const LEJOS = 380,
  MAXIMO = 6; // no salen más si ya hay tantas

// Hay monstruos que aprovechan el viento para rodear al equipo.
function emboscada(h, live, t) {
  const n = 1 + Math.floor(live.length / 2);
  for (let k = 0; k < n; k++) {
    if (h.mons.filter((m) => m.t === t && m.hp > 0).length >= MAXIMO) return;
    const P = live[Math.floor(Math.random() * live.length)],
      a = rnd(0, 6.283);
    spawnMon(t);
    const m = h.mons[h.mons.length - 1];
    m.x = clamp(P.x + Math.cos(a) * LEJOS, 40, WW - 40);
    m.y = clamp(P.y + Math.sin(a) * LEJOS, Math.max(40, gateY(h.gz) + 40), WH - 40);
  }
}
// A los héroes los empuja su propia pantalla (partida/terreno.js); aquí, a los monstruos.
export function pasoViento(h, live, dt) {
  const V = vientoEn(h.mid, h.t);
  if (!V?.activa || h.ex) return;
  if (h.vt !== V.n) {
    h.vt = V.n;
    svEvt('xv', 0, 0, 0, 0);
    if (live.length && CURM.viento.trae) emboscada(h, live, CURM.viento.trae);
  }
  for (const m of h.mons) {
    if (m.fijo || m.plant || m.sal > 0 || MON[m.t].pesado || MON[m.t].boss || enFogata(h.mid, m.x, m.y)) continue;
    m.x += V.dx * CURM.viento.monstruo * dt;
    m.y += V.dy * CURM.viento.monstruo * dt;
  }
}
// El meteorito no cae si el viento no dejaría salir del círculo.
export function vientoCerca(h, segundos) {
  const V = CURM.viento && vientoEn(h.mid, h.t);
  return !!V && (V.activa || V.falta < segundos);
}
