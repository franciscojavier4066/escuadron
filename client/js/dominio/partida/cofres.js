import { CHT } from '../objetos/cofres.js';
import { openChest } from './botin.js';
import { ht } from './estado.js';
import { spawnMon } from './grupos.js';

// Cofres: aparecen guardianes al acercarse y se abren al quedarse junto a ellos.
export function pasoCofres(h, live, dt) {
  for (const c of h.ch) {
    const T = CHT[c.tr];
    if (c.s === 0) {
      if (live.some((P) => Math.hypot(P.x - c.x, P.y - c.y) < 170)) {
        c.s = 1;
        ht(c.x, c.y - 50, c.tr, 12);
        T.gu.forEach((t, k) => {
          const a = (k / T.gu.length) * Math.PI * 2;
          spawnMon(t, c.x + Math.cos(a) * 110, c.y + Math.sin(a) * 110, c.id, T.hm);
        });
      }
    } else if (c.s === 1) {
      if (!h.mons.some((m) => m.gd === c.id)) c.s = 2;
    } else if (c.s === 2) {
      if (live.some((P) => Math.hypot(P.x - c.x, P.y - c.y) < 85))
        c.p += dt * (live.some((P) => P.rs?.has('cofre') && Math.hypot(P.x - c.x, P.y - c.y) < 85) ? 2 : 1);
      else c.p = Math.max(0, c.p - dt);
      if (c.p >= 1.5) openChest(c);
    } else c.life -= dt;
  }
  h.ch = h.ch.filter((c) => c.s < 3 || c.life > 0);
}
