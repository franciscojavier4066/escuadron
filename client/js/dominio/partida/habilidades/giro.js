import { sangrar } from './control.js';

const VUELTA = Math.PI * 2,
  SANGRADO = 0.12; // parte del ataque por segundo

// Q de Brannor: la hoja da una vuelta y pega a cada enemigo una vez, cuando pasa sobre él.
export function spinTick(P, dt) {
  const w = P.swp;
  if (P.dead || P.left) {
    delete P.swp;
    return;
  }
  const { kit, S } = w.c;
  w.t += dt;
  const k = Math.min(1, w.t / kit.gira),
    cur = w.a0 + k * VUELTA;
  for (const m of w.c.enemigos()) {
    if (w.hit.has(m)) continue;
    const d = Math.hypot(m.x - P.x, m.y - P.y);
    if (d > kit.radio + m.r) continue;
    const rel = (((Math.atan2(m.y - P.y, m.x - P.x) - w.a0) % VUELTA) + VUELTA) % VUELTA,
      tol = Math.asin(Math.min(1, m.r / Math.max(d, 1))) + 0.12;
    if (rel + tol >= w.last - w.a0 && rel - tol <= cur - w.a0) {
      w.hit.add(m);
      sangrar(m, P, kit.sangra, S.atk * SANGRADO);
      w.c.danar([m]);
    }
  }
  w.last = cur;
  if (k >= 1) delete P.swp;
}
