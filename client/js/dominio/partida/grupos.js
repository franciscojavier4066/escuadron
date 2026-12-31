import { WW } from '../comun/constantes.js';
import { clamp, rnd } from '../comun/util.js';
import { DIF } from '../mundos/dificultad.js';
import { CURM, WH, ZH, ZN, gateY, mapOf, pushOut, zi } from '../mundos/mapa.js';
import { cercaDeFranja } from '../mundos/terreno/losas.js';
import { grupoDe, subjefeDe } from '../mundos/poblacion.js';
import { MON, ZTY } from '../mundos/monstruos.js';
import { inRiver } from '../mundos/rios.js';
import { H, ht } from './estado.js';
import { meteoritoOcupado } from './meteorito.js';
import { enemigosConPacto } from './pacto.js';
import { svEvt } from './pasivas.js';
import { brotar } from './peste/brotes.js';
import { fisurasRotas } from './vacio/fisuras.js';
import { avanceSemilla, juntoASemilla } from './peste/semilla.js';

export function makePacks(h) {
  if (CURM.pvp || CURM.arena || CURM.vigilia) {
    h.pk = [];
    return;
  }
  if (CURM.tower) {
    h.pk = [{ x: WW / 2, y: 360, z: ZN - 1, s: 0, boss: 1 }];
    h.tw = { z: -1 };
    return;
  }
  const R = Math.random,
    ob = mapOf(h.mid),
    pk = [];
  for (let z = 0; z < ZN; z++) {
    const y0 = WH - (z + 1) * ZH,
      y1 = WH - z * ZH;
    for (let k = 0; k < (CURM.semilla || CURM.fisuras ? 5 : 8); k++) {
      let x,
        y,
        t = 0;
      do {
        x = rnd(200, WW - 200);
        y = rnd(y0 + 200, y1 - 200);
        t++;
      } while (
        t < 60 &&
        (ob.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + 90) ||
          pk.some((p) => Math.hypot(p.x - x, p.y - y) < 380) ||
          (z === 0 && y > WH - 700) ||
          inRiver(x, y) ||
          juntoASemilla(h, x, y) ||
          cercaDeFranja(y, 40))
      );
      pk.push({ x, y, z, s: 0 });
    }
    if (z < ZN - 1) pk.push({ x: WW / 2, y: y0 + 260, z, s: 0, sub: 1 });
    else pk.push({ x: WW / 2, y: 360, z, s: 0, boss: 1 });
  }
  h.pk = pk;
}
// Nivel de los monstruos de una zona. `mas`: cuánto más llevan los subjefes y el jefe.
export function nivelDeZona(z, mas = 0) {
  const w = 1 + Math.round((12 * z) / Math.max(1, ZN - 1)) + mas;
  if (CURM.drag) return Math.max(w, 11 + z * 2);
  return CURM.mon ? Math.max(w, 1 + z * 5) : w;
}
export function zoneInfo(h, z) {
  if (h.semillas) return avanceSemilla(h, z);
  if (CURM.fisuras) return fisurasRotas(h, z);
  const ps = h.pk.filter((p) => p.z === z && !p.sub && !p.boss);
  return [ps.filter((p) => p.s).length, Math.ceil(ps.length * 0.6)];
}
export function hordeTick(h, live, dt) {
  if (CURM.tower || CURM.pvp || CURM.arena || CURM.vigilia || h.st !== 'play' || h.hd === 2) return;
  if (!h.hd) {
    if (h.t > 8 && !meteoritoOcupado(h, live) && live.some((P) => !P.dead && P.y < WH / 2)) {
      h.hd = 1;
      h.hdt = 1.3;
      const P0 = live.find((P) => P.y < WH / 2);
      svEvt('hd', P0.x, P0.y, 0, 0);
    }
    return;
  }
  h.hdt -= dt;
  if (h.hdt > 0) return;
  h.hd = 2;
  const al = live.filter((P) => !P.dead);
  if (!al.length) return;
  const cx0 = al.reduce((a, P) => a + P.x, 0) / al.length,
    cy0 = al.reduce((a, P) => a + P.y, 0) / al.length,
    n = h.pl.filter((P) => !P.left).length,
    z = clamp(Math.floor((WH - cy0) / ZH), 0, ZN - 1);
  const ty = CURM.drag ? ['w', 'b', 'h', 'w', 'e'] : CURM.horda || ZTY[zi(z)],
    cnt = Math.round((10 + 5 * n) * DIF[h.df | 0].cnt * enemigosConPacto(h)),
    ow = h.w;
  h.w = Math.max(1, Math.round(1 + (12 * z) / Math.max(1, ZN - 1)));
  for (let i = 0; i < cnt; i++) {
    let tt = ty[Math.floor(Math.random() * ty.length)];
    if (tt === 'z') tt = 'r';
    spawnMon(tt);
    const m = h.mons[h.mons.length - 1],
      a = (i / cnt) * 6.283 + rnd(-0.2, 0.2),
      d = rnd(430, 600);
    m.x = clamp(cx0 + Math.cos(a) * d, 40, WW - 40);
    m.y = clamp(cy0 + Math.sin(a) * d, Math.max(40, gateY(h.gz) + 40), WH - 40);
    pushOut(m, m.r, h.mid);
    m.hd = 1;
  }
  h.w = Math.max(ow, h.w);
  svEvt('hs', cx0, cy0, cnt, 0);
}
function zoneReady(h, z) {
  const [a, b] = zoneInfo(h, z);
  return a >= b;
}
export function wakePacks(h, live) {
  if (h.t < 4.5) return;
  for (const p of h.pk) {
    if (p.s || p.z > h.gz) continue;
    if ((p.sub || p.boss) && !zoneReady(h, p.z)) continue;
    if (!live.some((P) => Math.hypot(P.x - p.x, P.y - p.y) < (p.boss || p.sub ? 560 : CURM.mon ? 470 : 680))) continue;
    p.s = 1;
    if (h.t < 4.5) return;
    const ow = h.w;
    h.w = nivelDeZona(p.z, p.boss ? 2 : p.sub ? 1 : 0);
    const n = h.pl.filter((P) => !P.left).length;
    if (p.boss || p.sub) {
      const fj = p.boss && CURM.boss;
      spawnMon(
        p.boss && CURM.drag ? 'D' : p.boss && fj ? CURM.bt || 'J' : subjefeDe(CURM, p.z),
        0,
        0,
        0,
        p.boss && CURM.drag ? 1 : p.boss && !fj ? 1.7 : p.sub && p.z === 0 && !CURM.drag ? 0.75 : 1,
      );
      const m = h.mons[h.mons.length - 1];
      m.x = p.x;
      m.y = p.y;
      if (p.sub) m.zb = p.z;
      if (p.boss) {
        m.fin = 1;
        if (!fj) m.r = MON[m.t].r * 1.3;
      }
      if (m.t !== 'S' && !fj && CURM.mon && !CURM.drag) ht(p.x, p.y - 90, Object.keys(MON).indexOf(m.t), 54);
      else ht(p.x, p.y - 90, p.boss ? (CURM.drag ? 3 : fj ? 1 : 2) : 0, 21);
    } else {
      const cnt = Math.max(
          3,
          Math.round(rnd(4, 7) * (0.6 + 0.22 * n) * DIF[h.df | 0].cnt * enemigosConPacto(h) * (1 + 0.12 * p.z)),
        ),
        ty = CURM.drag ? ['w', 'b', 'h', 'w', 'e'] : ZTY[zi(p.z)],
        propios = CURM.mon ? grupoDe(CURM.mon, p.z, cnt) : null;
      for (let i = 0; i < cnt; i++) {
        const tt = propios ? propios[i] : ty[Math.floor(Math.random() * ty.length)],
          k2 = tt === 'z' ? 4 : 1;
        i += k2 - 1;
        for (let q = 0; q < k2; q++) {
          spawnMon(tt);
          const m = h.mons[h.mons.length - 1],
            a = rnd(0, 6.3),
            d = rnd(0, 130);
          m.x = clamp(p.x + Math.cos(a) * d, 30, WW - 30);
          m.y = clamp(p.y + Math.sin(a) * d, 30, WH - 30);
        }
      }
    }
    if (CURM.brotes && !p.boss && !p.sub) brotar(h, p.x, p.y);
    h.w = Math.max(ow, h.w);
  }
}
// Monstruo que no se mueve de su lugar.
export function dejarFijo(h, t, x, y) {
  spawnMon(t);
  return Object.assign(h.mons[h.mons.length - 1], { x, y, px: x, py: y, fijo: 1 });
}
export function spawnMon(t, gx, gy, gd, hm) {
  const D = MON[t],
    n = H.pl.filter((P) => !P.left).length,
    side = Math.floor(Math.random() * 4),
    wv = Math.max(1, H.w);
  hm = hm || 1;
  const x = gd ? clamp(gx, 30, WW - 30) : side === 0 ? 30 : side === 1 ? WW - 30 : rnd(30, WW - 30),
    y = gd ? clamp(gy, 30, WH - 30) : side === 2 ? 30 : side === 3 ? WH - 30 : rnd(30, WH - 30);
  const DF = DIF[H.df | 0];
  const hp = DF.hp * D.hp * (1 + 0.2 * (wv - 1)) * (D.boss ? 0.5 + 0.5 * n : 0.65 + 0.25 * n) * hm * (H.mm || 1);
  H.mons.push({
    id: H.id++,
    t,
    x,
    y,
    hp,
    mh: hp,
    r: D.r,
    sp: D.sp,
    dmg: DF.dmg * D.dmg * (1 + 0.1 * (wv - 1)) * (1 + (hm - 1) * 0.4) * (H.mmd || 1) * (1 + 0.06 * (n - 1)),
    cd: rnd(0.6, 1.6),
    stun: 0,
    slow: 0,
    taunt: 0,
    tp: null,
    spc: 5,
    gd: gd || 0,
  });
}
