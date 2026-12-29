import { WW } from '../comun/constantes.js';
import { clamp, rnd } from '../comun/util.js';
import { CURM, WH, ZN, zi } from '../mundos/mapa.js';
import { MON, ZTY } from '../mundos/monstruos.js';
import { dmgPlayer } from './dano.js';
import { H, ht } from './estado.js';
import { addCold, addFire, frenar } from './estados-alterados.js';
import { sinEnjambre } from './enjambre.js';
import { spawnMon } from './grupos.js';

// Inteligencia de los jefes. Cada función devuelve true si el monstruo ya gastó su turno (embestir, volar, soplar).
// Subjefe Acechador: embestida avisada y abanico de veneno.
export function pasoAcechador(h, m, T, live, dt) {
  const ex = T.x - m.x,
    ey = T.y - m.y;
  if (!m.ph2 && m.hp < m.mh * 0.3) {
    m.ph2 = 1;
    m.sp *= 1.15;
    m.chg = Math.min(m.chg ?? 3, 1);
    ht(m.x, m.y - m.r - 60, 0, 36);
  }
  if (m.cv > 0) {
    m.cv -= dt;
    m.x += m.cvx * dt;
    m.y += m.cvy * dt;
    for (const P of live)
      if (!m.hs.has(P) && !P.j && Math.hypot(P.x - m.x, P.y - m.y) < m.r + 20) {
        m.hs.add(P);
        dmgPlayer(P, m.dmg * 1.4, 'f', 1, 0, 0, { por: m });
        P.x += m.cvx * 0.08;
        P.y += m.cvy * 0.08;
      }
    return true;
  }
  if (m.tel > 0) {
    m.tel -= dt;
    if (m.tel <= 0) {
      m.cv = 0.55;
      m.cvx = Math.cos(m.ta) * 803;
      m.cvy = Math.sin(m.ta) * 803;
      m.hs = new Set();
    }
    return true;
  }
  m.chg = (m.chg ?? 3) - dt;
  if (m.chg <= 0 && Math.hypot(ex, ey) < 520) {
    m.chg = m.ph2 ? 4.6 : 5.34;
    m.tel = m.ph2 ? 0.76 : 0.82;
    m.ta = Math.atan2(ey, ex);
    return true;
  }
  m.spit = (m.spit ?? 2) - dt;
  if (m.spit <= 0 && Math.hypot(ex, ey) < 600) {
    m.spit = m.ph2 ? 5.8 : 6.8;
    const a0 = Math.atan2(ey, ex),
      nk = m.ph2 ? 3 : 2;
    for (let k = -nk; k <= nk; k++) {
      const a = a0 + k * 0.22;
      h.ep.push({
        x: m.x,
        y: m.y,
        vx: Math.cos(a) * 300,
        vy: Math.sin(a) * 300,
        t: 2.4,
        dmg: m.dmg * 0.45,
        el: 1,
        ps: 1,
        por: m,
      });
    }
  }
  return false;
}
// Oleadas de ayudantes que llama todo jefe cuando se queda solo.
export function llamarAyudantes(h, m, dt) {
  if (m.furia) return; // los de la furia final ya son demasiados
  const al = h.mons.reduce((c, q) => c + (q.hof === m.id && q.hp > 0 ? 1 : 0), 0);
  if (al === 0) {
    if (m.hwOn == null) {
      m.hwOn = 1;
      m.hw = 2.5;
    }
    m.hw -= dt;
    if (m.hw <= 0 && sinEnjambre(h).length < (h.vg ? 28 : 44)) {
      const n = h.pl.filter((P) => !P.left).length,
        fin = !!m.fin,
        z = m.zb != null ? m.zb : ZN - 1,
        ty =
          m.t === 'D'
            ? ['w', 'w', 'b']
            : m.t === 'Y'
              ? ['i', 'f', 'f']
              : m.t === 'Nu'
                ? ['Cr', 'Cr', 'Lc']
                : m.t === 'A'
                  ? ['m', 'm', 'k']
                  : CURM.drag
                    ? ['w', 'b', 'h']
                    : CURM.llama
                      ? CURM.llama
                      : ZTY[zi(z)].filter((x) => x !== 'z').concat(['z']),
        cnt = (m.t === 'J' ? (m.ph2 ? 6 : 4) : fin ? 4 : 3) + (z >= 2 ? 1 : 0) + Math.floor((n - 1) / 2);
      m.wv = (m.wv || 0) + 1;
      for (let k = 0; k < cnt; k++) {
        const tt = ty[Math.floor(Math.random() * ty.length)],
          k2 = tt === 'z' ? 2 : 1;
        for (let r2 = 0; r2 < k2; r2++) {
          spawnMon(tt);
          const q = h.mons[h.mons.length - 1],
            a = (k / cnt) * 6.283 + r2 * 0.3 + rnd(-0.2, 0.2);
          q.x = clamp(m.x + Math.cos(a) * (m.r + 70), 30, WW - 30);
          q.y = clamp(m.y + Math.sin(a) * (m.r + 70), 30, WH - 30);
          q.hof = m.id;
        }
      }
      ht(m.x, m.y - m.r - 40, m.wv, 27);
      m.hw = m.t === 'J' ? (m.ph2 ? 6 : 9) : fin ? 9 : 11;
    }
  }
}
// Dragón de la Catacumba y Rey Troll de Escarcha: aliento, coletazo, vuelo y lluvia.
export function pasoDragon(h, m, T, live, dt) {
  const IC = m.t === 'Y',
    ex = T.x - m.x,
    ey = T.y - m.y,
    hf = m.hp / m.mh;
  if (IC) {
    for (const P of live) if (Math.hypot(P.x - m.x, P.y - m.y) < 280) frenar(P, 0.4);
  }
  if (!m.ph2 && hf < 0.35) {
    m.ph2 = 1;
    m.sp *= 1.3;
    ht(m.x, m.y - 120, 0, 25);
  }
  if (m.ph2 || IC) {
    m.met = (m.met ?? 3) - dt;
    if (m.met <= 0) {
      m.met = IC ? (m.ph2 ? 3 : 5) : 4;
      for (const P of live)
        for (let k = 0; k < (IC ? 2 : 1); k++)
          h.aw.push({
            x: P.x + rnd(-80, 80),
            y: P.y + rnd(-80, 80),
            r: IC ? 80 : 95,
            t: 1.1,
            m: 1.1,
            dmg: m.dmg * (IC ? 0.55 : 0.7),
            el: 1,
            por: m,
            sl: IC ? 1 : 0,
          });
    }
  }
  if (m.fly > 0) {
    m.fly -= dt;
    m.x += (WW / 2 - m.x) * Math.min(1, dt * 1.5);
    m.rain = (m.rain ?? 0) - dt;
    if (m.rain <= 0) {
      m.rain = 0.38;
      for (const P of live)
        if (Math.random() < 0.8)
          h.aw.push({
            x: P.x + rnd(-90, 90),
            y: P.y + rnd(-90, 90),
            r: 85,
            t: 1.1,
            m: 1.1,
            dmg: m.dmg * 0.6,
            el: 1,
            por: m,
            sl: IC ? 1 : 0,
          });
    }
    if (m.fly <= 0) {
      h.aw.push({ x: m.x, y: m.y, r: 260, t: 0.8, m: 0.8, dmg: m.dmg * 1.1, el: 1, sl: IC ? 1 : 0, por: m });
    }
    return true;
  }
  if ((hf < 0.7 && !m.f1) || (hf < 0.45 && !m.f2) || (hf < 0.15 && !m.f3)) {
    if (hf < 0.15) m.f3 = 1;
    if (hf < 0.45) m.f2 = 1;
    m.f1 = 1;
    m.fly = 6;
    ht(m.x, m.y - 120, 0, 30);
    return true;
  }
  if (m.brt > 0) {
    m.brt -= dt;
    for (const P of live) {
      const dx2 = P.x - m.x,
        dy2 = P.y - m.y,
        d2 = Math.hypot(dx2, dy2);
      let da = Math.atan2(dy2, dx2) - m.ta;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      if (d2 < 420 && Math.abs(da) < 0.5 && !(P.brh > H.t)) {
        P.brh = H.t + 0.35;
        dmgPlayer(P, m.dmg * (IC ? 0.55 : 0.65), 'm', 1, 1, IC ? 0 : 1, { por: m });
        if (IC) frenar(P, 2.5);
        if (IC) addCold(P);
        else addFire(P);
      }
    }
    return true;
  }
  if (m.tel > 0) {
    m.tel -= dt;
    if (m.tel <= 0) m.brt = m.ph2 ? 1.4 : 1.1;
    return true;
  }
  m.brc = (m.brc ?? 3) - dt;
  if (m.brc <= 0 && Math.hypot(ex, ey) < 460) {
    m.brc = m.ph2 ? 3.6 : 5;
    m.tel = m.ph2 ? 0.7 : 0.85;
    m.ta = Math.atan2(ey, ex);
    return true;
  }
  m.tail = (m.tail ?? 4) - dt;
  if (m.tail <= 0 && Math.hypot(ex, ey) < m.r + 160) {
    m.tail = m.ph2 ? 2.8 : 4;
    h.aw.push({ x: m.x, y: m.y, r: m.r + 150, t: 0.8, m: 0.8, dmg: m.dmg * 0.9, el: 1, sl: IC ? 1 : 0, por: m });
  }
  return false;
}
export function pasoSenorDelAbismo(h, m, live, dt) {
  const hf = m.hp / m.mh;
  if (!m.ph2 && hf < 0.66) {
    m.ph2 = 1;
    m.sp *= 1.15;
    ht(m.x, m.y - 120, 0, 25);
  }
  if (m.ph2 === 1 && hf < 0.33) {
    m.ph2 = 2;
    m.sp *= 1.12;
    ht(m.x, m.y - 120, 0, 40);
  }
  m.ac = (m.ac ?? 4) - dt;
  if (m.ac <= 0) {
    m.ac = m.ph2 ? 4.5 : 6;
    const nn = m.ph2 === 2 ? 20 : 14,
      off = h.t * 0.9;
    for (let k = 0; k < nn; k++) {
      const a = off + (k / nn) * Math.PI * 2;
      h.ep.push({ x: m.x, y: m.y, vx: Math.cos(a) * 240, vy: Math.sin(a) * 240, t: 3, dmg: m.dmg * 0.45, tr: 1, por: m });
    }
  }
  if (m.ph2) {
    m.smt = (m.smt ?? 2) - dt;
    if (m.smt <= 0 && sinEnjambre(h).length < 40) {
      m.smt = 9;
      for (let k = 0; k < 4; k++) {
        spawnMon('m');
        const q = h.mons[h.mons.length - 1];
        q.x = clamp(m.x + rnd(-150, 150), 40, WW - 40);
        q.y = clamp(m.y + rnd(60, 200), 40, WH - 40);
      }
    }
  }
  if (m.ph2 === 2) {
    m.met = (m.met ?? 2) - dt;
    if (m.met <= 0) {
      m.met = 3.5;
      for (const P of live)
        h.aw.push({
          x: P.x + rnd(-60, 60),
          y: P.y + rnd(-60, 60),
          r: 100,
          t: 1.2,
          m: 1.2,
          dmg: m.dmg * 0.8,
          el: 1,
          fire: 1,
          por: m,
        });
    }
  }
}
export function pasoColoso(h, m, live, dt) {
  const D = MON.J;
  if (m.spc <= 0) {
    m.spc = m.ph2 ? 4 : 6;
    const nn = m.ph2 ? 22 : 14,
      off = h.t * 0.7;
    for (let k = 0; k < nn; k++) {
      const a = off + (k / nn) * Math.PI * 2;
      h.ep.push({
        x: m.x,
        y: m.y,
        vx: Math.cos(a) * (m.ph2 ? 260 : 230),
        vy: Math.sin(a) * (m.ph2 ? 260 : 230),
        t: 3,
        dmg: m.dmg * 0.5,
        tr: 1,
        por: m,
      });
    }
  }
  if (!m.ph2 && m.hp < m.mh * 0.5) {
    m.ph2 = 1;
    m.sp *= 1.3;
    m.r = D.r * 1.2;
    ht(m.x, m.y - 110, 0, 25);
  }
  m.met = (m.met ?? 6) - dt;
  if (m.met <= 0) {
    m.met = m.ph2 ? 4.5 : 7;
    for (const P of live)
      h.aw.push({ x: P.x + rnd(-50, 50), y: P.y + rnd(-50, 50), r: 105, t: 1.3, m: 1.3, dmg: m.dmg * 0.8, el: 1, por: m });
  }
}
