import { WW } from '../comun/constantes.js';
import { clamp } from '../comun/util.js';
import { WH, gateY, pushOut } from '../mundos/mapa.js';
import { MON } from '../mundos/monstruos.js';
import { tapado } from '../mundos/obstaculos.js';
import { esEnjambre } from './enjambre.js';
import { dmgPlayer, killMon } from './dano.js';
import { pst } from './estado.js';
import { addCold, addFire } from './estados-alterados.js';
import { turnoFranco } from './francotirador.js';
import { turnoPropio } from './glaciar/enemigos.js';
import { llamarAyudantes, pasoAcechador, pasoColoso, pasoDragon, pasoSenorDelAbismo } from './jefes.js';
import { ataquesJefe, esJefeDeMundo } from './jefes-mundos.js';
import { ataquesGuardian } from './meteorito-guardianes.js';
import { pasoControl, ritmoDe } from './habilidades/control.js';
import { muroEntre } from './habilidades/zonas.js';
import { objetivoDe } from './objetivo.js';
import { turnoSorpresa } from './sorpresas/sorpresas.js';
import { avanzar, enSalto, pasoSalto, vuela } from './saltos.js';
import { prisa } from './tiempo.js';
import { asediar } from './vigilia/asediar.js';

// Quemaduras, veneno y sangrado sobre los monstruos.
export function pasoQuemaduras(h, dt) {
  for (const m of h.mons) {
    if (m.pv) continue;
    pasoControl(m, dt);
    if (m.burn > 0 && m.hp > 0) {
      m.burn -= dt;
      m.hp -= m.bd * dt;
      if (m.bp) pst(m.bp).t += m.bd * dt;
      if (m.hp <= 0) killMon(m, m.bp && !m.bp.left ? m.bp : null);
    }
    if (m.vn > 0 && m.hp > 0 && !(m.fly > 0) && !(m.sub > 0)) {
      m.vn -= dt;
      m.hp -= m.vd * dt;
      if (m.vp) pst(m.vp).t += m.vd * dt;
      if (m.hp <= 0) killMon(m, m.vp && !m.vp.left ? m.vp : null);
    }
    if (m.sg > 0 && m.hp > 0 && !(m.fly > 0) && !(m.sub > 0)) {
      m.sg -= dt;
      m.hp -= m.sgd * dt;
      pst(m.sgp).t += m.sgd * dt;
      if (m.hp <= 0) killMon(m, m.sgp.left ? null : m.sgp);
    }
  }
}
// Turno de un monstruo: elegir objetivo, moverse, atacar y, si es jefe, sus ataques propios.
function pasoMonstruo(h, m, live, dt) {
  if (m.hp <= 0 || m.pv) return;
  if (m.fijo) {
    m.x = m.px;
    m.y = m.py;
  }
  m.stun -= dt;
  m.slow -= dt;
  m.taunt -= dt;
  m.cd -= dt;
  m.spc -= dt;
  if (m.esct > 0 && (m.esct -= dt) <= 0) m.esc = 0;
  if (pasoSalto(m, dt)) return;
  if (MON[m.t].franco) {
    turnoFranco(h, m, live, dt);
    return;
  }
  if (turnoSorpresa(h, m, live, dt)) return;
  if (m.stun > 0) return;
  if (MON[m.t].stat) return;
  const D = MON[m.t];
  const T = objetivoDe(m, live);
  if (m.asedia && asediar(h, m, T, dt)) return;
  if (!T) return;
  if (m.pvh && Math.hypot(T.x - m.x, T.y - m.y) > 620) return;
  if (m.flee > 0) {
    m.flee -= dt;
    const ex = m.x - T.x,
      ey = m.y - T.y,
      ed = Math.hypot(ex, ey) || 1;
    m.x += (ex / ed) * m.sp * dt;
    m.y += (ey / ed) * m.sp * dt;
    return;
  }
  if (m.gd) {
    const c = h.ch.find((c) => c.id === m.gd);
    if (c && Math.hypot(T.x - c.x, T.y - c.y) > 560) {
      if (Math.hypot(c.x - m.x, c.y - m.y) > 60) avanzar(h, m, c.x, c.y, m.sp, dt);
      m.hp = Math.min(m.mh, m.hp + m.mh * 0.1 * dt);
      return;
    }
  }
  if (turnoPropio(h, m, T, live, dt)) return;
  if (m.t === 'S' && pasoAcechador(h, m, T, live, dt)) return;
  const dx = T.x - m.x,
    dy = T.y - m.y,
    d = Math.hypot(dx, dy) || 1,
    sp = m.sp * (m.slow > 0 ? 0.5 : 1),
    // Con una roca o un muro de ceniza en medio su disparo no llega: se acerca hasta tener tiro limpio.
    sinTiro = D.ranged && (tapado(m.x, m.y, T.x, T.y, h.mid) || muroEntre(m.x, m.y, T.x, T.y)),
    want = sinTiro ? 0 : D.ranged || D.caster ? D.rng * 0.75 : m.r + 14;
  if (d > want) {
    avanzar(h, m, T.x, T.y, sp, dt);
    if (enSalto(m)) return;
  } else if (D.ranged && d < want * 0.6) {
    m.x -= (dx / d) * sp * 0.6 * dt;
    m.y -= (dy / d) * sp * 0.6 * dt;
  }
  if (m.cd <= 0 && !sinTiro && !D.propio && d < D.rng + m.r + 16) {
    m.cd = D.cd;
    const el = D.boss || m.gd > 0 ? 1 : 0;
    if (D.ranged)
      h.ep.push({ x: m.x, y: m.y, vx: (dx / d) * 260, vy: (dy / d) * 260, t: 2.2, dmg: m.dmg, el, sl: D.sl ? 1 : 0, de: m });
    else if (D.caster) h.aw.push({ x: T.x, y: T.y, r: 85, t: 1.1, m: 1.1, dmg: m.dmg, el, de: m });
    else if (m.t === 'J' || m.t === 'A')
      h.aw.push({ x: m.x, y: m.y, r: m.ph2 ? 230 : 180, t: 0.9, m: 0.9, dmg: m.dmg, el, por: m });
    else {
      dmgPlayer(T, m.dmg, 'f', el, 0, 0, { de: m });
      if (m.t === 'D' || m.t === 'w') addFire(T);
      if (m.t === 'f' || m.t === 'Y') addCold(T);
    }
  }
  if (esJefeDeMundo(m)) ataquesJefe(h, m, T, live, dt);
  else if (D.guardian) ataquesGuardian(h, m, T, live, dt);
  else if (D.boss) llamarAyudantes(h, m, dt);
  if ((m.t === 'D' || m.t === 'Y') && pasoDragon(h, m, T, live, dt)) return;
  if (m.t === 'A') pasoSenorDelAbismo(h, m, live, dt);
  if (m.t === 'J') pasoColoso(h, m, live, dt);
}
export function pasoMonstruos(h, live, dt) {
  for (const m of h.mons) pasoMonstruo(h, m, live, dt * prisa(h, m) * ritmoDe(m));
  separarMonstruos(h);
}
// Que no se encimen ni atraviesen rocas o portones. Los que vuelan o van saltando sí pasan sobre las rocas.
function separarMonstruos(h) {
  for (let i = 0; i < h.mons.length; i++)
    for (let j = i + 1; j < h.mons.length; j++) {
      const a = h.mons[i],
        b = h.mons[j];
      if (enSalto(a) || enSalto(b)) continue;
      const dx = b.x - a.x,
        dy = b.y - a.y,
        d = Math.hypot(dx, dy) || 1,
        o = a.r + b.r - d;
      if (o > 0) {
        // Entre uno del enjambre y otro monstruo, solo se aparta el del enjambre.
        const ea = esEnjambre(a),
          pa = ea === esEnjambre(b) ? 0.5 : ea ? 1 : 0,
          px = (dx / d) * o,
          py = (dy / d) * o;
        a.x -= px * pa;
        a.y -= py * pa;
        b.x += px * (1 - pa);
        b.y += py * (1 - pa);
      }
    }
  for (const m of h.mons) {
    if (m.fijo) {
      m.x = m.px;
      m.y = m.py;
      continue;
    }
    if (!vuela(m) && !enSalto(m)) pushOut(m, m.r, h.mid);
    m.x = clamp(m.x, m.r, WW - m.r);
    // Un francotirador (`zona`) puede estar esperando en una zona que todavía no se abre.
    m.y = clamp(m.y, Math.max(m.r, gateY(Math.max(h.gz, m.zona || 0)) + m.r), WH - m.r);
  }
}
