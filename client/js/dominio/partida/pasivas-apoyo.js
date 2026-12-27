import { svEvt, svOn } from './pasivas.js';
import { MON } from '../mundos/monstruos.js';
import { dmgMon, heal } from './dano.js';
import { H } from './estado.js';

// Lugar que ocupa cada una en SVP.
const ONDA = 8,
  ESTRELLA = 9,
  DRENAJE = 10,
  LUZ = 11;
export const APOYO = {
  onda: { cada: 3.2, radio: 150, aturde: 0.4 },
  estrella: { cada: 2.6, alcance: 520, radio: 95, dano: 0.8 },
  drenaje: { cada: 1.5, alcance: 300, enemigos: 3, cura: 0.004 },
  luz: { cada: 9, dura: 4, escudo: 0.06 },
};
const lejos = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function onda(P, fuerza, { S, B, cd, cercanos }) {
  const { cada, radio, aturde } = APOYO.onda,
    tocados = cercanos.filter((m) => lejos(m, P) < radio + m.r);
  if (!tocados.length || !cd('on', cada)) return;
  svEvt('so', P.x, P.y, radio);
  for (const m of tocados) {
    if (!MON[m.t].boss && !m.gd) m.stun = Math.max(m.stun || 0, aturde);
    dmgMon(m, B * 0.9 * fuerza, P, S);
  }
}
function estrella(P, fuerza, { S, B, cd, cercanos }) {
  const { cada, alcance, radio, dano } = APOYO.estrella,
    visibles = cercanos.filter((m) => lejos(m, P) < alcance);
  if (!visibles.length || !cd('et', cada)) return;
  const grupo = (c) => cercanos.filter((m) => lejos(m, c) < radio + m.r),
    mejor = visibles.map((c) => ({ c, g: grupo(c) })).reduce((a, b) => (b.g.length > a.g.length ? b : a));
  svEvt('se', mejor.c.x, mejor.c.y, radio);
  for (const m of mejor.g) dmgMon(m, B * dano * fuerza, P, S);
}
function drenaje(P, fuerza, { S, B, cd, cercanos }) {
  const { cada, alcance, enemigos, cura } = APOYO.drenaje,
    tocados = cercanos
      .filter((m) => lejos(m, P) < alcance + m.r)
      .sort((a, b) => lejos(a, P) - lejos(b, P))
      .slice(0, enemigos);
  if (!tocados.length || !cd('dr', cada)) return;
  for (const m of tocados) {
    svEvt('sd', m.x, m.y, P.x, P.y);
    dmgMon(m, B * 0.5 * fuerza, P, S);
  }
  heal(P, S.maxhp * cura * fuerza * tocados.length, true);
}
function luz(P, fuerza, { S, cd }) {
  const { cada, dura, escudo } = APOYO.luz;
  if (!cd('lu', cada)) return;
  P.tsh = Math.max(P.tsh || 0, Math.round(S.maxhp * escudo * fuerza));
  P.bf.tsh = Math.max(P.bf.tsh || 0, dura);
  svEvt('sl', P.x, P.y, H.pl.indexOf(P));
}
// Un paso de las pasivas de área y de supervivencia. `cd(clave, segundos)` dice si ya se recargó.
export function pasivasDeApoyo(P, paso) {
  for (const [i, f] of [
    [ONDA, onda],
    [ESTRELLA, estrella],
    [DRENAJE, drenaje],
    [LUZ, luz],
  ]) {
    const fuerza = svOn(P, i);
    if (fuerza) f(P, fuerza, paso);
  }
}
