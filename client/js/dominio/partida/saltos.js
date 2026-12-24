import { WW } from '../comun/constantes.js';
import { WH, gateY } from '../mundos/mapa.js';
import { MON } from '../mundos/monstruos.js';
import { tapado, tocaRoca } from '../mundos/obstaculos.js';

// Cómo cruzan las rocas los monstruos: los que vuelan pasan por encima y los demás las saltan.
const ESPERA = 0.35, // segundos atorado antes de saltar
  DESCANSO = 0.6, // segundos extra antes de poder saltar otra vez
  ALCANCE = 460,
  VEL = 620;

export const vuela = (m) => !!MON[m.t].vuela || m.fly > 0;
export const enSalto = (m) => m.sal > 0;
// Altura del salto de 0 a 100, para dibujarlo.
export const alturaSalto = (m) => (enSalto(m) ? Math.max(1, Math.round(Math.sin((m.sal / m.salT) * Math.PI) * 100)) : 0);

// Dónde cae: el primer lugar libre pasando la roca o, si no cabe, uno junto al objetivo y de su lado.
function dondeCae(h, m, x, y) {
  const d = Math.hypot(x - m.x, y - m.y) || 1,
    ux = (x - m.x) / d,
    uy = (y - m.y) / d,
    arriba = Math.max(0, gateY(h.gz)) + m.r,
    cabe = (a, b) => a >= m.r && a <= WW - m.r && b >= arriba && b <= WH - m.r && !tocaRoca(a, b, m.r, h.mid);
  let roca = false;
  for (let s = 6; s <= Math.min(ALCANCE, d + 80); s += 6) {
    const a = m.x + ux * s,
      b = m.y + uy * s;
    if (!cabe(a, b)) roca = true;
    else if (roca) {
      if (s > d && tapado(a, b, x, y, h.mid)) break;
      return { x: a, y: b };
    }
  }
  if (!roca) return null;
  for (let r = 0; r <= 200; r += 20)
    for (let k = 0; k < 16; k++) {
      const a = x + Math.cos((k / 16) * 6.283) * r,
        b = y + Math.sin((k / 16) * 6.283) * r;
      if (Math.hypot(a - m.x, b - m.y) <= ALCANCE && cabe(a, b) && !tapado(a, b, x, y, h.mid)) return { x: a, y: b };
    }
  return null;
}

// Camina hacia (x, y). Si una roca no lo deja avanzar, la salta.
export function avanzar(h, m, x, y, v, dt) {
  const d = Math.hypot(x - m.x, y - m.y) || 1,
    ux = (x - m.x) / d,
    uy = (y - m.y) / d;
  if (!vuela(m)) {
    const p = m.pas,
      seguido = p && h.t - p.t < dt * 1.5,
      lento = seguido && (m.x - p.x) * ux + (m.y - p.y) * uy < p.v * 0.4;
    if (lento && tocaRoca(m.x, m.y, m.r + 6, h.mid)) m.ator = (m.ator || 0) + dt;
    else m.ator = Math.min(m.ator || 0, 0);
    if (m.ator >= ESPERA) {
      const c = dondeCae(h, m, x, y);
      m.ator = -DESCANSO;
      m.pas = null;
      if (c) {
        const largo = Math.hypot(c.x - m.x, c.y - m.y);
        m.sal = m.salT = Math.max(0.35, Math.min(0.75, largo / VEL));
        m.salx = (c.x - m.x) / m.salT;
        m.saly = (c.y - m.y) / m.salT;
        return;
      }
    }
    m.pas = { x: m.x, y: m.y, v: v * dt, t: h.t };
  }
  m.x += ux * v * dt;
  m.y += uy * v * dt;
}

// Sigue el salto en curso. Devuelve true mientras está en el aire.
export function pasoSalto(m, dt) {
  if (!enSalto(m)) return false;
  const s = Math.min(dt, m.sal);
  m.x += m.salx * s;
  m.y += m.saly * s;
  m.sal -= dt;
  return true;
}
