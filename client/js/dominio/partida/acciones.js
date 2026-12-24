import { clamp, rnd } from '../comun/util.js';
import { ENER, hpCost } from '../heroes/energia.js';
import { RKI, cdOf, rkArr, rkCap, rkPts } from '../heroes/habilidades.js';
import { DIF } from '../mundos/dificultad.js';
import { ITEM } from '../objetos/catalogo.js';
import { kindLo, mkIt } from '../objetos/equipo.js';
import { POT } from '../objetos/pociones.js';
import { usePot } from './dano.js';
import { alGastarEnergia, parteDeCostoEnVida } from './efectos-objetos.js';
import { pstats } from './estadisticas.js';
import { H, ht } from './estado.js';
import { cast } from './habilidades.js';
import { svPick } from './pasivas.js';

export function hostActions(P, s) {
  if (Array.isArray(s.lo)) {
    const lo = kindLo([...new Set(s.lo.filter((id) => ITEM[id]))]).slice(0, DIF[H.df | 0].sl),
      key = lo.join(',') + '|' + JSON.stringify(s.lq || []) + JSON.stringify(s.lg || []);
    if (key !== P.lok) {
      P.lok = key;
      P.lo = lo;
      P.lq = Array.isArray(s.lq) ? s.lq : [];
      P.lg = Array.isArray(s.lg) ? s.lg : [];
      mkIt(P);
    }
  }
  P.auto = s.au ? 1 : 0; // con el básico automático, el alcance es más corto
  const acts = Array.isArray(s.act) ? s.act : [];
  for (const a of acts) {
    if (!Array.isArray(a)) continue;
    const seq = +a[0],
      k = a[1];
    if (!(seq > P.seq)) continue;
    P.seq = seq;
    if (typeof k === 'string' && (k[0] === 'k' || k[0] === 'o') && POT[+k[1]] && k.length === 2) {
      const i = +k[1],
        pt = P.pot || (P.pot = [0, 0, 0]);
      if (k[0] === 'k') {
        if (!P.dead && P.lvl >= POT[i].lv && P.gold >= POT[i].p && pt[i] < 3) {
          P.gold -= POT[i].p;
          pt[i]++;
        }
      } else if (pt[i] > 0 && P.lvl >= POT[i].lv && !P.dead && !P.left) {
        pt[i]--;
        usePot(P, i);
      }
      continue;
    }
    if (typeof k === 'string' && k[0] === 'u' && RKI[k[1]] != null) {
      const rk = rkArr(P),
        i = RKI[k[1]];
      if (rkPts(P.lvl, rk) > 0 && rk[i] < rkCap(P.lvl, k[1])) rk[i]++;
      continue;
    }
    if (typeof k === 'string' && k[0] === 'v' && k.length === 2) {
      svPick(P, clamp(+k[1] | 0, 0, 2));
      continue;
    }
    if (P.dead || P.left || !['b', 'q', 'w', 'e', 'r'].includes(k)) continue;
    if (k !== 'b' && !rkArr(P)[RKI[k]]) continue;
    if (H.t - (P.cd[k] ?? -99) < cdOf(P, k) * 0.8) continue;
    if (k !== 'b') {
      const ec = ENER[P.rl].c[k],
        hc = Math.round(hpCost(P.rl, k, pstats(P).maxhp) * parteDeCostoEnVida(P));
      if (P.en < ec - 0.5 || (hc && P.hp <= hc + 1)) continue;
      P.en -= ec;
      alGastarEnergia(P, ec);
      if (hc) {
        P.hp -= hc;
        ht(P.x + rnd(-6, 6), P.y - 22, hc, 4);
      }
    }
    P.cd[k] = H.t;
    cast(P, k, Number.isFinite(+a[2]) ? +a[2] : P.x, Number.isFinite(+a[3]) ? +a[3] : P.y);
    if (P.rl === 'tempo' && k !== 'b') for (const o of ['q', 'w', 'e', 'r']) if (o !== k && P.cd[o] != null) P.cd[o] -= 1;
  }
}
