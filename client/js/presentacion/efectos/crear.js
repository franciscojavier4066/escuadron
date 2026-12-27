import { rnd } from '../../dominio/comun/util.js';
import { alcanceBasico } from '../../dominio/heroes/basico.js';
import { CLS, ROLES } from '../../dominio/heroes/heroes.js';
import { AREA_REDONDA, alcanceVisible, areaVisible } from '../../dominio/partida/efectos-objetos.js';
import { chainTargets, meteorTargets } from '../../dominio/partida/habilidades.js';
import { APAL, HPAL, PAL } from './paletas.js';
import { SLOTC } from '../graficos/figuras.js';
import { limPt } from '../partida/acciones.js';
import { aspectoJugador } from '../partida/aspecto.js';
import { posOf } from '../partida/actualizar.js';
import { ANIM, FX, G, PART, VC, mvList, setShake, shake } from '../partida/estado.js';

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
export function spawnFx(i, rl, k, x, y, tx, ty, auto) {
  const col = SLOTC[i] || '#fff',
    a = Math.atan2(ty - y, tx - x),
    R = ROLES[rl];
  if (!R) return;
  const lejos = alcanceVisible((G?.eo || [])[i]);
  const ring = (px, py, r, c = col, fill = 0, t = 0.45) => FX.push({ k: 'ring', x: px, y: py, r, c, fill, t, m: t });
  if (k === 'b') {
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
        vx: ca * 950,
        vy: sa * 950,
        t: rng / 950,
        m: rng / 950,
        c: '#ff7a1a',
      });
    else if (cl === 'soporte')
      FX.push({
        k: 'orb',
        x: x + ca * 22,
        y: y + sa * 22,
        vx: ca * 900,
        vy: sa * 900,
        t: rng / 900,
        m: rng / 900,
        c: '#4ade80',
      });
    else {
      FX.push({ k: 'shot', x: x + ca * 24, y: y + sa * 24, vx: ca * 1500, vy: sa * 1500, t: rng / 1500, c: col });
      FX.push({ k: 'ring', x: x + ca * 24, y: y + sa * 24, r: 7, c: '#ffffff', fill: 1, t: 0.08, m: 0.08 });
    }
    return;
  }
  const lp = (r) => limPt(x, y, tx, ty, r),
    n0 = FX.length;
  if (G && Array.isArray(G.ru) && G.ru[i] === 2) ring(x, y, 140, '#c084fc', 0, 0.4);
  switch (rl + k) {
    case 'luchadorq':
      FX.push({ k: 'spin', x, y, a, r: 100, c: col, t: 0.42, m: 0.42, pi: i });
      break;
    case 'luchadorw':
      FX.push({ k: 'wave', x, y, r: 210, t: 0.5, m: 0.5, pi: i }, { k: 'aura', x, y, r: 30, t: 1, m: 1, pi: i });
      setTimeout(() => {
        if (G) FX.push({ k: 'wave', x, y, r: 170, t: 0.45, m: 0.45, pi: i, pal: PAL.fire });
      }, 160);
      break;
    case 'luchadore':
      FX.push(
        { k: 'cone', x, y, a, r: 190, h: 0.7, c: col, t: 0.3, m: 0.3 },
        { k: 'crack', x, y, a, h: 0.6, r: 200, n: 5, t: 0.9, m: 0.9 },
      );
      setShake(0.12);
      break;
    case 'luchadorr':
      ring(x, y, 280, '#ffb066', 1, 0.6);
      FX.push({ k: 'wave', x, y, r: 300, t: 0.55, m: 0.55 }, { k: 'crack', x, y, a, h: 3.2, r: 290, n: 10, t: 1.2, m: 1.2 });
      setTimeout(() => {
        if (G) FX.push({ k: 'wave', x, y, r: 240, t: 0.5, m: 0.5, pal: PAL.fire });
      }, 180);
      setShake(0.35);
      break;
    case 'tanqueq':
      FX.push(
        { k: 'line', x, y, a, len: 240, w: 70, c: col, t: 0.3, m: 0.3 },
        { k: 'proj', x, y, a, len: 240, sp: 'shield', t: 0.22, m: 0.22 },
      );
      break;
    case 'tanquew':
      FX.push({ k: 'bubble', x, y, r: 38, t: 1.4, m: 1.4, pi: i });
      break;
    case 'tanquee':
      ring(x, y, 320, '#ff6b6b', 0, 0.5);
      FX.push({ k: 'wave', x, y, r: 320, t: 0.6, m: 0.6, pal: PAL.blood }, { k: 'bang', x, y, t: 0.9, m: 0.9, pi: i });
      break;
    case 'tanquer':
      ring(x, y, 260, col, 1, 0.7);
      break;
    case 'soporteq': {
      const p = lp(520);
      ring(p.x, p.y, 140, '#4ade80', 1, 0.5);
      FX.push({ k: 'plus', x: p.x, y: p.y, r: 130, t: 1.1, m: 1.1, pal: PAL.nature });
      break;
    }
    case 'soportew': {
      const p = lp(600);
      ring(p.x, p.y, 50, '#38bdf8', 0, 0.5);
      break;
    }
    case 'soportee': {
      const p = lp(560);
      ring(p.x, p.y, 170, '#60a5fa', 1, 0.8);
      FX.push({ k: 'bubble', x: p.x, y: p.y, r: 150, t: 1.2, m: 1.2, pal: PAL.ice });
      break;
    }
    case 'soporter':
      FX.push(
        { k: 'flash', c: '#4ade80', t: 0.6, m: 0.6 },
        { k: 'wave', x, y, r: 520, t: 0.8, m: 0.8, pal: PAL.nature },
        { k: 'plus', x, y, r: 200, t: 1.3, m: 1.3, pal: PAL.nature },
      );
      break;
    case 'tiradorq':
      FX.push(
        { k: 'line', x, y, a, len: 680 * lejos, w: 36, c: col, t: 0.3, m: 0.3 },
        { k: 'proj', x, y, a, len: 680 * lejos, sp: 'arrow', t: 0.25, m: 0.25 },
      );
      break;
    case 'tiradorw':
      FX.push({ k: 'aura', x, y, r: 26, t: 0.8, m: 0.8, pi: i, pal: PAL.storm });
      break;
    case 'tiradore': {
      const p = lp(600);
      ring(p.x, p.y, 150, col, 1, 0.5);
      for (let n = 0; n < 14; n++)
        PART.push({ x: p.x + rnd(-140, 140), y: p.y + rnd(-140, 140) - 90, vx: 0, vy: 500, t: 0.18, m: 0.18, c: col });
      break;
    }
    case 'tiradorr': {
      const p = lp(900);
      ring(p.x, p.y, 300, '#ff7a1a', 0, 0.8);
      FX.push({ k: 'rain', x: p.x, y: p.y, r: 290, t: 1.1, m: 1.1 });
      break;
    }
    case 'magoq': {
      const p = lp(620),
        d = Math.hypot(p.x - x, p.y - y),
        tt = Math.max(0.05, d / 1400);
      FX.push({ k: 'orb', x, y, vx: (p.x - x) / tt, vy: (p.y - y) / tt, t: tt, m: tt, c: '#ff7a1a' });
      setTimeout(() => {
        if (!G) return;
        const m0 = FX.length;
        ring(p.x, p.y, 110, '#ff7a1a', 1, 0.4);
        fxDress(i, rl, k, m0, p.x, p.y, a);
      }, tt * 1000);
      break;
    }
    case 'magow':
      FX.push({ k: 'cone', x, y, a, r: 220, h: 0.65, c: '#ff7a1a', t: 0.35, m: 0.35 });
      break;
    case 'magoe': {
      const p = lp(600);
      ring(p.x, p.y, 130, '#ff7a1a', 0, 0.7);
      setTimeout(() => {
        if (!G) return;
        const m0 = FX.length;
        ring(p.x, p.y, 130, '#ffd166', 1, 0.45);
        fxDress(i, rl, k, m0, p.x, p.y, a);
        pxb(p.x, p.y, PAL.fire, 40, 520, 0.7, { up: 420, g: 600, dr: 1.5, s: 8 });
        setShake(0.15);
      }, 700);
      break;
    }
    case 'magor': {
      const p = lp(700),
        T = meteorTargets(mvList(), p.x, p.y);
      ring(p.x, p.y, 520, '#ff7a1a', 0, 0.6);
      T.forEach((q, n) => {
        const d = 0.5 + 0.18 * n;
        FX.push({ k: 'ring', x: q.x, y: q.y, r: 110, c: '#ff7a1a', fill: 0, t: d, m: d });
        setTimeout(() => {
          if (!G) return;
          const m0 = FX.length;
          ring(q.x, q.y, 110, '#ffd166', 1, 0.45);
          fxDress(i, rl, k, m0, q.x, q.y, a);
          pxb(q.x, q.y - 260, PAL.fire, 14, 60, 0.25, { dr: 1 });
          pxb(q.x, q.y, PAL.fire, 30, 420, 0.6, { up: 260, g: 700, dr: 1.5, s: 8 });
          setShake(Math.max(shake, 0.18));
        }, d * 1000);
      });
      break;
    }
    case 'voltraq': {
      const ex = x + Math.cos(a) * 720 * lejos,
        ey = y + Math.sin(a) * 720 * lejos;
      bolt(x, y, ex, ey, '#e0f2fe', 0.3);
      FX.push({ k: 'line', x, y, a, len: 720 * lejos, w: 28, c: '#7dd3fc', t: 0.25, m: 0.25 });
      break;
    }
    case 'voltraw': {
      const p = lp(560);
      ring(p.x, p.y, 130, '#7dd3fc', 1, 0.5);
      for (let n = 0; n < 5; n++) {
        const b = n * 1.26;
        bolt(p.x, p.y, p.x + Math.cos(b) * 125, p.y + Math.sin(b) * 125, '#e0f2fe', 0.3);
      }
      break;
    }
    case 'voltrae': {
      const p = lp(380);
      ring(x, y, 40, '#7dd3fc', 1, 0.35);
      ring(p.x, p.y, 40, '#e0f2fe', 0, 0.45);
      bolt(x, y, p.x, p.y, '#7dd3fc', 0.2);
      break;
    }
    case 'voltrar': {
      const ch = chainTargets(mvList(), x, y, tx, ty);
      let px0 = x,
        py0 = y - 10;
      ch.forEach((m, n) => {
        const ax = px0,
          ay = py0;
        setTimeout(() => {
          if (!G) return;
          bolt(ax, ay, m.x, m.y, '#e0f2fe', 0.35);
          bolt(ax, ay, m.x, m.y, '#a5b4fc', 0.25);
          ring(m.x, m.y, 30, '#7dd3fc', 1, 0.3);
        }, n * 70);
        px0 = m.x;
        py0 = m.y;
      });
      if (!ch.length) ring(x, y, 60, '#7dd3fc', 0, 0.4);
      setShake(0.15);
      break;
    }
    case 'kaelq':
      FX.push({ k: 'slash', x, y, a, r: 120, n: 4, full: 1, t: 0.4, m: 0.4, pal: PAL.blood });
      ring(x, y, 140, '#ff3b5c', 0, 0.3);
      break;
    case 'kaelw':
      FX.push({ k: 'aura', x, y, r: 30, t: 1.2, m: 1.2, pi: i, pal: PAL.blood });
      break;
    case 'kaele':
      FX.push(
        { k: 'cone', x, y, a, r: 200, h: 0.6, c: '#ff3b5c', t: 0.3, m: 0.3 },
        { k: 'slash', x, y, a, r: 170, n: 2, t: 0.3, m: 0.3, pal: PAL.blood },
      );
      break;
    case 'kaelr':
      FX.push(
        { k: 'aura', x, y, r: 40, t: 1.6, m: 1.6, pi: i, pal: PAL.blood },
        { k: 'wave', x, y, r: 200, t: 0.5, m: 0.5, pal: PAL.blood },
      );
      setShake(0.2);
      break;
    case 'gorrakq':
      FX.push(
        { k: 'cone', x, y, a, r: 160, h: 0.7, c: col, t: 0.25, m: 0.25 },
        { k: 'slash', x, y, a, r: 150, n: 3, claw: 1, t: 0.35, m: 0.35, pal: PAL.stone },
      );
      break;
    case 'gorrakw':
      FX.push({ k: 'bubble', x, y, r: 36, t: 1.1, m: 1.1, pi: i, pal: PAL.stone });
      break;
    case 'gorrake':
      ring(x, y, 220, '#d6b98c', 1, 0.6);
      FX.push(
        { k: 'crack', x, y, a, h: 3.2, r: 230, n: 8, t: 1, m: 1, pal: PAL.stone },
        { k: 'wave', x, y, r: 240, t: 0.5, m: 0.5, pal: PAL.stone },
      );
      setShake(0.2);
      break;
    case 'gorrakr': {
      const p = lp(600);
      setTimeout(() => {
        const m0 = FX.length;
        FX.push({ k: 'ring', x: p.x, y: p.y, r: 200, c: '#d6b98c', fill: 1, t: 0.6, m: 0.6 });
        fxDress(i, rl, k, m0, p.x, p.y, a);
        pxb(p.x, p.y, PAL.stone, 40, 420, 0.8, { up: 200, g: 900, dr: 1, s: 9 });
        setShake(0.5);
      }, 380);
      break;
    }
    case 'tempoq': {
      const p = lp(560);
      ring(p.x, p.y, 130, '#a78bfa', 1, 0.5);
      FX.push({ k: 'clock', x: p.x, y: p.y, r: 120, t: 0.9, m: 0.9, pal: PAL.arcane });
      break;
    }
    case 'tempow': {
      const p = lp(600);
      FX.push({ k: 'clock', x: p.x, y: p.y, r: 50, t: 0.8, m: 0.8, pal: PAL.arcane });
      break;
    }
    case 'tempoe':
      FX.push(
        { k: 'wave', x, y, r: 420, t: 0.7, m: 0.7, pal: PAL.gold },
        { k: 'clock', x, y, r: 60, t: 0.9, m: 0.9, pal: PAL.gold, pi: i },
      );
      break;
    case 'tempor': {
      const p = lp(700);
      FX.push(
        { k: 'ring', x: p.x, y: p.y, r: 260, c: '#a78bfa', fill: 1, t: 2.5, m: 2.5 },
        { k: 'clock', x: p.x, y: p.y, r: 250, t: 2.5, m: 2.5, pal: PAL.arcane },
      );
      break;
    }
    case 'sableq':
      FX.push({ k: 'line', x, y, a, len: 900 * lejos, w: 30, c: col, t: 0.3, m: 0.3 });
      break;
    case 'sablew':
      FX.push({ k: 'aura', x, y, r: 24, t: 0.6, m: 0.6, pi: i, pal: PAL.steel });
      break;
    case 'sablee': {
      const p = lp(600);
      ring(p.x, p.y, 120, '#ff7a1a', 0, 0.7);
      FX.push({ k: 'slash', x: p.x, y: p.y, a, r: 110, n: 3, full: 1, t: 0.7, m: 0.7, pal: PAL.fire });
      break;
    }
    case 'sabler':
      for (let n = 0; n < 3; n++)
        setTimeout(
          () => {
            if (!G) return;
            const q = posOf(i);
            const m0 = FX.length;
            FX.push({ k: 'line', x: q.x, y: q.y, a, len: 2600, w: 18, c: '#ffffff', t: 0.3, m: 0.3 });
            fxDress(i, rl, k, m0, q.x, q.y, a);
            setShake(0.15);
          },
          350 * n + 150,
        );
      break;
  }
  fxDress(i, rl, k, n0, x, y, a);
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
function fxDress(i, rl, k, n0, x, y, a) {
  const pal = PAL[APAL[rl + k] || HPAL[rl]] || PAL.fire,
    grande = AREA_REDONDA.includes(rl + k) ? areaVisible((G?.eo || [])[i]) : 1;
  for (const f of FX.slice(n0)) {
    if (f.k === 'flash') continue;
    if (f.r) f.r *= grande;
    f.pal = pal;
    if (f.k === 'ring') {
      if (f.fill) {
        pxb(f.x, f.y, pal, Math.min(60, 18 + f.r / 6), f.r * 1.4, 0.55, { r: f.r * 0.25, dr: 3 });
        pxb(f.x, f.y, pal, Math.min(50, f.r / 5), 60, 0.7, { r: f.r, up: 40, dr: 1 });
      } else pxb(f.x, f.y, pal, Math.min(40, 10 + f.r / 8), 120, 0.5, { r: f.r, dr: 2 });
    } else if (f.k === 'cone') pxb(f.x, f.y, pal, 34, f.r * 2.4, 0.4, { a: f.a, h: f.h, dr: 3.5 });
    else if (f.k === 'line') {
      for (let d = 0; d < f.len; d += Math.max(30, f.len / 26)) {
        const px = f.x + Math.cos(f.a) * d,
          py = f.y + Math.sin(f.a) * d;
        pxb(px, py, pal, 2, 90, 0.45, { dr: 2 });
      }
    }
  }
}
export function burst(x, y, c, n, sp = 160, life = 0.6) {
  for (let j = 0; j < n; j++) {
    const a = rnd(0, 7),
      v = rnd(20, sp);
    PART.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: rnd(0.25, life), m: life, c });
  }
}
