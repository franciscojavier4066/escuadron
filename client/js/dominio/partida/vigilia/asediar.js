import { ASEDIO_CAMPO, ESTRUCTURA } from '../../mundos/vigilia/defensa.js';
import { MON } from '../../mundos/monstruos.js';
import { avanzar } from '../saltos.js';
import { enPie, golpearEstructura } from './estructuras.js';

// El turno de un monstruo que asedia (`asedia`): camina hacia una estructura y la golpea, si no tiene un héroe enfrente.
const ocupado = (m) => m.flee > 0 || m.fly > 0 || m.sub > 0 || m.tel > 0 || m.cv > 0 || m.brt > 0 || !!m.ir;
const lejos = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function blanco(h, m) {
  const E = enPie(h);
  if (!E.length) return null;
  if (m.id % ASEDIO_CAMPO.directos === 0) return E[0];
  return E.reduce((a, e) => (lejos(m, e) < lejos(m, a) ? e : a));
}
function golpe(h, m, e) {
  const D = MON[m.t],
    d = lejos(m, e) || 1;
  if (D.ranged) {
    h.ep.push({
      x: m.x,
      y: m.y,
      vx: ((e.x - m.x) / d) * 260,
      vy: ((e.y - m.y) / d) * 260,
      t: 2.6,
      dmg: m.dmg,
      el: 0,
      de: m,
      est: e,
    });
    return;
  }
  if (D.caster) h.aw.push({ x: e.x, y: e.y + e.r, r: 85, t: 0.8, m: 0.8, dmg: m.dmg, el: 0, de: m });
  golpearEstructura(h, e, m.dmg * (D.boss ? ESTRUCTURA.deJefe : 1));
}
// Devuelve true si gastó su turno en el asedio. `T`: el héroe al que atacaría, o null.
export function asediar(h, m, T, dt) {
  const D = MON[m.t];
  if (ocupado(m) || (m.taunt > 0 && T) || h.vg.fase === 'fin') return false;
  if (T && lejos(m, T) < (D.boss ? ASEDIO_CAMPO.jefe : ASEDIO_CAMPO.heroe)) return false;
  const e = blanco(h, m);
  if (!e) return false;
  const alcance = D.ranged || D.caster ? D.rng * 0.75 : m.r + e.r + 6,
    d = lejos(m, e);
  if (d > alcance) avanzar(h, m, e.x, e.y, m.sp * (m.slow > 0 ? 0.5 : 1), dt);
  if (m.cd <= 0 && d < alcance + 30) {
    m.cd = D.cd;
    golpe(h, m, e);
  }
  return true;
}
