import { rnd } from '../../dominio/comun/util.js';
import { alcanceBasico } from '../../dominio/heroes/basico.js';
import { CLS, ROLES } from '../../dominio/heroes/heroes.js';
import { alcanceTotal, rapidezDeBasico } from '../../dominio/partida/refuerzos/visibles.js';
import { PAL } from './paletas.js';
import { SLOTC } from '../graficos/figuras.js';
import { aspectoJugador } from '../partida/aspecto.js';
import { ANIM, FX, G, PART, VC, mvList } from '../partida/estado.js';

export function bolt(x1, y1, x2, y2, c = '#e0f2fe', t = 0.22) {
  const pts = [[x1, y1]],
    n = 6;
  for (let k = 1; k < n; k++) {
    const f = k / n;
    pts.push([x1 + (x2 - x1) * f + rnd(-14, 14), y1 + (y2 - y1) * f + rnd(-14, 14)]);
  }
  pts.push([x2, y2]);
  FX.push({ k: 'bolt', pts, c, t, m: t });
  pxb(x2, y2, PAL.storm, 10, 140, 0.35, { dr: 3 });
}
function zapTo(x, y, tx, ty, rng, chain) {
  const a = Math.atan2(ty - y, tx - x),
    ms = mvList();
  let best = null,
    bu = 1e9;
  for (const m of ms) {
    const dx = m.x - x,
      dy = m.y - y,
      u = dx * Math.cos(a) + dy * Math.sin(a),
      v = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a));
    if (u > -20 && u < rng + 20 && v < 36 && u < bu) {
      bu = u;
      best = m;
    }
  }
  const ex = best ? best.x : x + Math.cos(a) * rng,
    ey = best ? best.y : y + Math.sin(a) * rng;
  bolt(x + Math.cos(a) * 20, y + Math.sin(a) * 20 - 10, ex, ey);
  if (chain && best) {
    const hit = new Set([best]);
    let c = best;
    for (let n = 0; n < 2; n++) {
      let nb = null,
        nd = 260;
      for (const m of ms)
        if (!hit.has(m)) {
          const d = Math.hypot(m.x - c.x, m.y - c.y);
          if (d < nd) {
            nd = d;
            nb = m;
          }
        }
      if (!nb) break;
      hit.add(nb);
      bolt(c.x, c.y, nb.x, nb.y, '#7dd3fc');
      c = nb;
    }
  }
}
// El ataque básico de un piloto. Las habilidades están en efectos/habilidades/.
export function spawnFx(i, rl, x, y, tx, ty, auto) {
  const col = SLOTC[i] || '#fff',
    a = Math.atan2(ty - y, tx - x),
    R = ROLES[rl];
  if (!R) return;
  const marca = (G?.eo || [])[i],
    lejos = alcanceTotal(marca),
    rapidez = rapidezDeBasico(marca);
  ANIM[i] = performance.now() / 1000;
  const ca = Math.cos(a),
    sa = Math.sin(a),
    cl = CLS(rl),
    rng = alcanceBasico(rl, auto, lejos);
  if (cl === 'luchador') {
    FX.push({ k: 'axe', x, y, a, r: rng + 20, c: col, t: 0.32, m: 0.32, arma: aspectoJugador(i).arma?.id });
  } else if (R.melee) FX.push({ k: 'ring', x: x + ca * 34, y: y + sa * 34, r: 9, c: '#ffffff', fill: 0, t: 0.12, m: 0.12 });
  else if (rl === 'voltra') {
    VC[i] = (VC[i] || 0) + 1;
    zapTo(x, y, tx, ty, rng, VC[i] % 3 === 0);
  } else if (cl === 'mago')
    FX.push({
      k: 'orb',
      x: x + ca * 22,
      y: y + sa * 22,
      vx: ca * 950 * rapidez,
      vy: sa * 950 * rapidez,
      t: rng / (950 * rapidez),
      m: rng / (950 * rapidez),
      c: '#ff7a1a',
    });
  else if (cl === 'soporte')
    FX.push({
      k: 'orb',
      x: x + ca * 22,
      y: y + sa * 22,
      vx: ca * 900 * rapidez,
      vy: sa * 900 * rapidez,
      t: rng / (900 * rapidez),
      m: rng / (900 * rapidez),
      c: '#4ade80',
    });
  else {
    FX.push({
      k: 'shot',
      x: x + ca * 24,
      y: y + sa * 24,
      vx: ca * 1500 * rapidez,
      vy: sa * 1500 * rapidez,
      t: rng / (1500 * rapidez),
      c: col,
    });
    FX.push({ k: 'ring', x: x + ca * 24, y: y + sa * 24, r: 7, c: '#ffffff', fill: 1, t: 0.08, m: 0.08 });
  }
}
export function pxb(x, y, pal, n, sp, life, o = {}) {
  for (let j = 0; j < n; j++) {
    const a = o.a != null ? o.a + rnd(-(o.h || 0.4), o.h || 0.4) : rnd(0, 6.283),
      v = rnd(sp * 0.3, sp),
      r0 = o.r ? rnd(o.r * 0.85, o.r) : 0;
    PART.push({
      x: x + Math.cos(a) * r0,
      y: y + Math.sin(a) * r0,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - (o.up || 0),
      g: o.g || 0,
      dr: o.dr ?? 2.5,
      t: rnd(life * 0.5, life),
      m: life,
      c: pal[Math.floor(Math.random() * pal.length)],
      s: o.s || 6,
    });
  }
}
export function burst(x, y, c, n, sp = 160, life = 0.6) {
  for (let j = 0; j < n; j++) {
    const a = rnd(0, 7),
      v = rnd(20, sp);
    PART.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: rnd(0.25, life), m: life, c });
  }
}
