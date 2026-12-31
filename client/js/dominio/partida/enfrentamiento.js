import { WW } from '../comun/constantes.js';
import { clamp, rnd } from '../comun/util.js';
import { CLS } from '../heroes/heroes.js';
import { giveXp } from '../heroes/niveles.js';
import { WH, mapOf } from '../mundos/mapa.js';
import { dmgPlayer } from './dano.js';
import { pstats } from './estadisticas.js';
import { DK, ht, pst } from './estado.js';
import { addCold, addFire, addPoison, frenar } from './estados-alterados.js';
import { spawnMon } from './grupos.js';
import { HERIDA, ROTURA, parteDebil } from './habilidades/control.js';

export const pvSpots = () => [
  [320, 320],
  [WW - 320, WH - 320],
  [WW - 320, 320],
  [320, WH - 320],
  [WW / 2, WH / 2],
];
const PVM = 0.55;
export function pvShadows(h) {
  for (const P of h.pl) {
    if (P.left || P.dead) continue;
    const sh = {
      id: -1 - h.pl.indexOf(P),
      pv: P,
      t: 'r',
      x: P.x,
      y: P.y,
      r: 20,
      hp: Math.max(1, P.hp),
      mh: pstats(P).maxhp,
      stun: 0,
      slow: 0,
      taunt: 0,
      cd: 0,
      spc: 0,
    };
    P.shd = sh;
    h.mons.push(sh);
  }
}
export function pvHit(m, amt, P, S) {
  const Q = m.pv;
  if (!P || Q === P || Q.dead || Q.left) return;
  if (m.stun > 0) {
    frenar(Q, Math.min(1.5, m.stun));
    m.stun = 0;
  }
  if (m.slow > 0) {
    frenar(Q, Math.min(2, m.slow));
    m.slow = 0;
  }
  // La herida, la armadura rota y la ceguera se quedan en el héroe: su sombra es nueva en cada paso.
  for (const [k, veces] of [
    ['her', HERIDA],
    ['rota', ROTURA],
  ]) {
    if (m[k] > 0) Q.bf[k] = Math.max(Q.bf[k] || 0, m[k]);
    else if (Q.bf[k] > 0) amt *= veces;
    m[k] = 0;
  }
  if (m.cg > 0) Q.bf.cg = Math.max(Q.bf.cg || 0, m.cg);
  if (DK === 'b' && P.bf.cg > 0) {
    ht(Q.x, Q.y - 30, 0, 15);
    return;
  }
  const mg = CLS(P.rl) === 'soporte' || CLS(P.rl) === 'mago';
  if (S && Math.random() < S.crit) amt *= 1.75;
  amt *= PVM * parteDebil(P.bf.debil);
  pst(P)[mg ? 'm' : 'f'] += amt;
  dmgPlayer(Q, amt, mg ? 'm' : 'f', 0);
  Q.lkb = P;
  if (!Q.dead) {
    if (P.rl === 'mago' && DK !== 'b' && DK !== 'rf') addFire(Q, 0.5);
    if (DK === 'b' && P.ips?.has('quemar')) addFire(Q, 0.5);
    if (DK === 'b' && P.ips?.has('escarcha')) addCold(Q, 0.5);
    if (DK === 'b' && P.gs?.ve) addPoison(Q, 0.5);
  }
  if (Q.dead) {
    P.pk = (P.pk | 0) + 1;
    P.gold += Math.round(60 + Q.lvl * 12);
    giveXp(P, 200 + Q.lvl * 45);
    ht(Q.x, Q.y - 60, 0, 43);
    ht(P.x, P.y - 70, 0, 44);
  }
}
export function pvTick(h, live, dt) {
  const T = h.pvs || (h.pvs = { sp: 2, mt: 12, bt: 22 }),
    pf = Math.min(0.4, 0.22 + h.t / 1300);
  h.w = 1 + Math.floor(h.t / 40);
  const n = h.pl.filter((P) => !P.left).length,
    tgt = 8 + 4 * n,
    ms = h.mons.filter((m) => !m.pv && !m.gd);
  T.sp -= dt;
  if (T.sp <= 0 && ms.length < tgt) {
    T.sp = 3.5;
    const ty = h.t < 60 ? ['r', 'e', 'z'] : h.t < 150 ? ['r', 'e', 'z', 'b', 'h'] : ['b', 'h', 'e', 'k', 'm', 'z'];
    for (let k = 0; k < 20; k++) {
      const x = rnd(150, WW - 150),
        y = rnd(150, WH - 150);
      if (live.some((P) => Math.hypot(P.x - x, P.y - y) < 650)) continue;
      if (mapOf(h.mid).some((o) => Math.hypot(o.x - x, o.y - y) < o.r + 40)) continue;
      for (let i = 0; i < 3; i++) {
        spawnMon(ty[Math.floor(Math.random() * ty.length)]);
        const q = h.mons[h.mons.length - 1];
        q.x = clamp(x + rnd(-80, 80), 40, WW - 40);
        q.y = clamp(y + rnd(-80, 80), 40, WH - 40);
        q.pvh = 1;
      }
      break;
    }
  }
  T.mt -= dt;
  if (T.mt <= 0 && live.length) {
    T.mt = Math.max(1.6, 6 - h.t / 50);
    const k = 1 + Math.floor(h.t / 90);
    for (let i = 0; i < k; i++) {
      const P = live[Math.floor(Math.random() * live.length)];
      h.aw.push({
        x: clamp(P.x + rnd(-240, 240), 60, WW - 60),
        y: clamp(P.y + rnd(-240, 240), 60, WH - 60),
        r: 115,
        t: 1.5,
        m: 1.5,
        dmg: 0,
        pct: pf,
        met: 1,
      });
    }
  }
  T.bt -= dt;
  if (T.bt <= 0 && live.length) {
    T.bt = Math.max(4.5, 11 - h.t / 40);
    const P = live[Math.floor(Math.random() * live.length)],
      sd = Math.floor(Math.random() * 4);
    let x, y;
    if (sd === 0) {
      x = -30;
      y = P.y + rnd(-300, 300);
    } else if (sd === 1) {
      x = WW + 30;
      y = P.y + rnd(-300, 300);
    } else if (sd === 2) {
      x = P.x + rnd(-300, 300);
      y = -30;
    } else {
      x = P.x + rnd(-300, 300);
      y = WH + 30;
    }
    const a = Math.atan2(P.y - y, P.x - x);
    h.ep.push({ x, y, vx: Math.cos(a) * 400, vy: Math.sin(a) * 400, t: 14, dmg: 0, pct: pf + 0.08, big: 1, hit: [] });
  }
}
