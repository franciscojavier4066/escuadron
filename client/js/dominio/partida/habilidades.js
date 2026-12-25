import { alcanceBasico } from '../heroes/basico.js';
import { ROLES } from '../heroes/heroes.js';
import { MON } from '../mundos/monstruos.js';
import { dmgMon, heal, revive } from './dano.js';
import { AREA_REDONDA, atraer, tamanoDeArea, masAlcance } from './efectos-objetos.js';
import { pstats } from './estadisticas.js';
import { DK, H, setDK, setFC } from './estado.js';

export function spinTick(P, dt) {
  const w = P.swp;
  if (P.dead || P.left) {
    delete P.swp;
    return;
  }
  const D = 0.42;
  w.t += dt;
  const k = Math.min(1, w.t / D),
    cur = w.a0 + k * Math.PI * 2,
    S = pstats(P),
    ok = DK;
  setDK('q');
  for (const m of H.mons) {
    if (m.hp <= 0 || m.plant || w.hit.has(m.id) || m.pv === P) continue;
    const d = Math.hypot(m.x - P.x, m.y - P.y);
    if (d > 118 + m.r || d < 14) continue;
    const rel = (((Math.atan2(m.y - P.y, m.x - P.x) - w.a0) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI),
      tol = Math.asin(Math.min(1, m.r / Math.max(d, 1))) + 0.12;
    if (rel + tol >= w.last - w.a0 && rel - tol <= cur - w.a0) {
      w.hit.add(m.id);
      dmgMon(m, w.dmg, P, S);
    }
  }
  setDK(ok);
  w.last = cur;
  if (k >= 1) delete P.swp;
}
// objetivos de las definitivas de los magos (los usan el anfitrión y los efectos)
export function meteorTargets(ms, tx, ty) {
  const c = ms
    .map((m) => ({ x: m.x, y: m.y, d: Math.hypot(m.x - tx, m.y - ty) }))
    .filter((m) => m.d < 520)
    .sort((a, b) => a.d - b.d)
    .slice(0, 6);
  let n = 0;
  while (c.length < 6) {
    const a = n * 2.4,
      r = 60 + n * 25;
    c.push({ x: tx + Math.cos(a) * r, y: ty + Math.sin(a) * r });
    n++;
  }
  return c;
}
export function chainTargets(ms, px, py, tx, ty) {
  let f = null,
    fd = 1e9;
  for (const m of ms) {
    if (Math.hypot(m.x - px, m.y - py) > 760) continue;
    const d = Math.hypot(m.x - tx, m.y - ty);
    if (d < fd) {
      fd = d;
      f = m;
    }
  }
  if (!f) return [];
  const out = [f],
    hit = new Set([f]);
  let c = f;
  while (out.length < 8) {
    let nb = null,
      nd = 320;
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
    out.push(nb);
    c = nb;
  }
  return out;
}
// `blanco`: a quién eligió el básico automático. En línea ya se movió un poco cuando llega el golpe: igual le pega.
const RETRASO = 60;
export function cast(P, k, tx, ty, blanco) {
  setDK(k);
  const R = ROLES[P.rl],
    S = pstats(P),
    A = S.atk + (k !== 'b' ? S.ap : 0),
    lv = P.lvl;
  let a = Math.atan2(ty - P.y, tx - P.x);
  const hitAll = (test, mult, flat, fx) => {
    for (const m of H.mons)
      if (m.hp > 0 && test(m)) {
        fx && fx(m);
        dmgMon(m, A * mult + flat, P, S);
      }
  };
  const lejos = masAlcance(P),
    redonda = AREA_REDONDA.includes(P.rl + k),
    grande = redonda ? tamanoDeArea(P) : 1;
  let zona = null; // el último círculo que se revisó
  const circ = (x, y, r) => {
    zona = { x, y, r: r * grande };
    return (m) => Math.hypot(m.x - x, m.y - y) < r * grande + m.r;
  };
  const cone = (r, half) => (m) => {
    const d = Math.hypot(m.x - P.x, m.y - P.y);
    if (d > r + m.r) return false;
    const da = Math.abs(((Math.atan2(m.y - P.y, m.x - P.x) - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    return da < half || d < m.r + 24;
  };
  const line = (len, w) => (m) => {
    const dx = m.x - P.x,
      dy = m.y - P.y,
      u = dx * Math.cos(a) + dy * Math.sin(a),
      v = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a));
    return u > -m.r && u < len + m.r && v < w / 2 + m.r;
  };
  const stun = (t) => (m) => {
    m.stun = Math.max(m.stun, t * (MON[m.t].boss ? 0.35 : 1));
  };
  const lim = (r) => {
    const d = Math.hypot(tx - P.x, ty - P.y);
    if (d > r) {
      tx = P.x + ((tx - P.x) / d) * r;
      ty = P.y + ((ty - P.y) / d) * r;
    }
  };
  if (k === 'b') {
    if (P.rl === 'luchador') {
      P.stk = Math.min(5, (P.bf.stk > 0 ? P.stk || 0 : 0) + 1);
      P.bf.stk = 3;
    }
    const alcance = alcanceBasico(P.rl, P.auto, lejos);
    let bm = 1;
    if (P.rs?.has('triada')) {
      P.tri = (P.tri || 0) + 1;
      if (P.tri % 3 === 0) bm += 0.5;
    }
    if (P.rafN > 0) {
      P.rafN--;
      bm += 0.6;
    }
    const elegido = blanco && Math.hypot(blanco.x - P.x, blanco.y - P.y) < alcance + blanco.r + RETRASO ? blanco : null,
      enCono = cone(alcance, 0.9);
    if (R.melee) hitAll((m) => m === elegido || enCono(m), bm, 0);
    else {
      let best = elegido,
        bu = elegido ? Math.hypot(elegido.x - P.x, elegido.y - P.y) : 1e9;
      const t = line(alcance, 26);
      for (const m of H.mons)
        if (m.hp > 0 && t(m)) {
          const u = (m.x - P.x) * Math.cos(a) + (m.y - P.y) * Math.sin(a);
          if (u < bu) {
            bu = u;
            best = m;
          }
        }
      if (best) {
        if (P.rl === 'tirador') {
          P.cnt = (P.cnt || 0) + 1;
          if (P.cnt % 4 === 0) setFC(1);
        }
        dmgMon(best, A * bm, P, S);
        setFC(0);
        if (P.rl === 'voltra') {
          P.vc = (P.vc || 0) + 1;
          if (P.vc % 3 === 0) {
            const hit = new Set([best]);
            let c = best;
            for (let n = 0; n < 2; n++) {
              let nb = null,
                nd = 260;
              for (const m of H.mons)
                if (m.hp > 0 && !hit.has(m)) {
                  const d = Math.hypot(m.x - c.x, m.y - c.y);
                  if (d < nd) {
                    nd = d;
                    nb = m;
                  }
                }
              if (!nb) break;
              hit.add(nb);
              dmgMon(nb, A * bm * 0.6, P, S);
              c = nb;
            }
          }
        }
      }
    }
    return;
  }
  switch (P.rl + k) {
    case 'luchadorq':
      P.swp = { t: 0, a0: a, last: a, dmg: A * 1.5 + 45 + 9 * lv, hit: new Set() };
      break;
    case 'luchadorw':
      heal(P, S.maxhp * 0.12, true);
      P.bf.war = 4;
      break;
    case 'luchadore':
      hitAll(cone(190, 0.7), 1.1, 30 + 6 * lv, stun(1));
      break;
    case 'luchadorr':
      hitAll(circ(P.x, P.y, 280), 3, 180 + 25 * lv, stun(1.5));
      break;
    case 'tanqueq':
      hitAll(line(240, 70), 1.2, 30 + 6 * lv, stun(0.8));
      break;
    case 'tanquew':
      P.tsh = S.maxhp * 0.25;
      P.bf.tsh = 5;
      break;
    case 'tanquee':
      P.bf.taunt = 3;
      for (const m of H.mons)
        if (Math.hypot(m.x - P.x, m.y - P.y) < 320) {
          m.taunt = 3;
          m.tp = P;
        }
      break;
    case 'tanquer':
      P.bf.bast = 6;
      break;
    case 'soporteq':
      lim(520);
      for (const Q of H.pl)
        if (!Q.dead && !Q.left && Math.hypot(Q.x - tx, Q.y - ty) < 140) {
          heal(Q, 60 + 18 * lv, true);
          Q.bf.lum = 2;
          P.bf.lum = 2;
        }
      hitAll(circ(tx, ty, 140), 0.6, 30 + 8 * lv);
      break;
    case 'soportew': {
      lim(600);
      let best = P,
        bd = 1e9;
      for (const Q of H.pl)
        if (!Q.dead && !Q.left) {
          const d = Math.hypot(Q.x - tx, Q.y - ty);
          if (d < bd) {
            bd = d;
            best = Q;
          }
        }
      best.tsh = 90 + 24 * lv;
      best.bf.lum = 2;
      P.bf.lum = 2;
      best.bf.tsh = 4;
      break;
    }
    case 'soportee':
      lim(560);
      for (const m of H.mons) if (circ(tx, ty, 170)(m)) m.slow = 3;
      hitAll(circ(tx, ty, 170), 0.3, 10 + 3 * lv);
      break;
    case 'soporter':
      for (const Q of H.pl) {
        if (Q.left) continue;
        if (Q.dead) revive(Q, 0.5);
        else heal(Q, pstats(Q).maxhp * 0.4, true);
      }
      break;
    case 'tiradorq':
      hitAll(line(680 * lejos, 36), 1.5, 40 + 9 * lv);
      break;
    case 'tiradorw':
      P.bf.rap = 4;
      break;
    case 'tiradore':
      lim(600);
      hitAll(circ(tx, ty, 150), 1.2, 45 + 9 * lv);
      break;
    case 'kaelq':
      hitAll(circ(P.x, P.y, 140), 1.3, 35 + 8 * lv);
      break;
    case 'kaelw':
      P.bf.war = 4;
      break;
    case 'kaele':
      for (const m of H.mons) if (m.hp > 0 && cone(200, 0.6)(m)) m.slow = 2;
      hitAll(cone(200, 0.6), 1.2, 30 + 6 * lv);
      break;
    case 'kaelr':
      P.bf.pact = 5;
      P.pdmg = 0;
      P.pon = 1;
      break;
    case 'gorrakq':
      hitAll(cone(160, 0.7), 1.2, 30 + 6 * lv, stun(0.6));
      break;
    case 'gorrakw':
      P.tsh = S.maxhp * 0.2;
      P.bf.tsh = 5;
      break;
    case 'gorrake':
      for (const m of H.mons) if (circ(P.x, P.y, 220)(m)) m.slow = 2.5;
      hitAll(circ(P.x, P.y, 220), 0.6, 20 + 4 * lv);
      break;
    case 'gorrakr':
      lim(600);
      P.bf.inv = 0.6;
      H.aw.push({ x: tx, y: ty, r: 200 * grande, t: 0.4, m: 0.4, own: P, dmg: A * 2.5 + 200 + 25 * lv, ally: 1, st: 1.5 });
      break;
    case 'tempoq':
      lim(560);
      for (const m of H.mons) if (circ(tx, ty, 130)(m)) m.slow = 1.5;
      hitAll(circ(tx, ty, 130), 0.9, 35 + 8 * lv);
      break;
    case 'tempow': {
      lim(600);
      let best = P,
        bd = 1e9;
      for (const Q of H.pl)
        if (!Q.dead && !Q.left) {
          const d = Math.hypot(Q.x - tx, Q.y - ty);
          if (d < bd) {
            bd = d;
            best = Q;
          }
        }
      heal(best, 70 + 20 * lv, true);
      best.bf.inv = Math.max(best.bf.inv || 0, 0.8);
      break;
    }
    case 'tempoe':
      for (const Q of H.pl)
        if (!Q.dead && !Q.left && Math.hypot(Q.x - P.x, Q.y - P.y) < 420) {
          Q.bf.fast = 2;
          Q.bf.lag = 4;
        }
      break;
    case 'tempor':
      lim(700);
      hitAll(circ(tx, ty, 260), 0.8, 60 + 12 * lv, stun(2.5));
      break;
    case 'sableq':
      hitAll(line(900 * lejos, 30), 1.8, 50 + 10 * lv);
      break;
    case 'sablew':
      P.bf.rap = 2.5;
      break;
    case 'sablee':
      lim(600);
      H.aw.push({ x: tx, y: ty, r: 120 * grande, t: 0.6, m: 0.6, own: P, dmg: A * 1.3 + 50 + 9 * lv, ally: 1, st: 0.5 });
      break;
    case 'sabler':
      H.sq = H.sq || [];
      for (let n = 0; n < 3; n++) H.sq.push({ P, a, t: 0.35 * n + 0.15, d: A * 2.2 + 120 + 18 * lv });
      break;
    case 'tiradorr':
      lim(900);
      H.aw.push({ x: tx, y: ty, r: 300 * grande, t: 0.8, m: 0.8, own: P, dmg: A * 4 + 300 + 30 * lv, ally: 1 });
      break;
    case 'magoq':
      lim(620);
      hitAll(circ(tx, ty, 110), 1.3, 40 + 9 * lv);
      break;
    case 'magow':
      for (const m of H.mons) if (m.hp > 0 && cone(220, 0.65)(m)) m.slow = Math.max(m.slow, 2);
      hitAll(cone(220, 0.65), 1, 30 + 7 * lv);
      break;
    case 'magoe':
      lim(600);
      H.aw.push({ x: tx, y: ty, r: 130 * grande, t: 0.7, m: 0.7, own: P, dmg: A * 1.6 + 60 + 10 * lv, ally: 1, st: 1 });
      break;
    case 'magor': {
      lim(700);
      const T = meteorTargets(
        H.mons.filter((m) => m.hp > 0),
        tx,
        ty,
      );
      T.forEach((p, n) =>
        H.aw.push({
          x: p.x,
          y: p.y,
          r: 110 * grande,
          t: 0.5 + 0.18 * n,
          m: 0.5 + 0.18 * n,
          own: P,
          dmg: A * 2.2 + 140 + 20 * lv,
          ally: 1,
        }),
      );
      break;
    }
    case 'voltraq':
      hitAll(line(720 * lejos, 28), 1.4, 40 + 9 * lv);
      break;
    case 'voltraw':
      lim(560);
      hitAll(circ(tx, ty, 130), 0.8, 30 + 7 * lv, stun(0.7));
      break;
    case 'voltrae':
      P.bf.fast = 1;
      break;
    case 'voltrar': {
      const ch = chainTargets(
        H.mons.filter((m) => m.hp > 0),
        P.x,
        P.y,
        tx,
        ty,
      );
      for (const m of ch) {
        stun(0.5)(m);
        dmgMon(m, A * 2 + 120 + 18 * lv, P, S);
      }
      break;
    }
  }
  // Las que caen un momento después atraen al caer (pasoAreas).
  if (redonda && zona) atraer(P, zona.x, zona.y, zona.r);
  if (P.rs?.has('eco')) hitAll(circ(P.x, P.y, 140), 0.4, 0);
}
