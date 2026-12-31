import { HECHIZO } from '../../hechizos/catalogo.js';
import { WW } from '../../comun/constantes.js';
import { clamp } from '../../comun/util.js';
import { WH } from '../../mundos/mapa.js';
import { MON } from '../../mundos/monstruos.js';

// Lo que una habilidad le hace a un enemigo además del daño. En Enfrentamiento, `pvHit` lo pasa al héroe golpeado.
const PARTE_JEFE = 0.35;
const esJefe = (m) => !!MON[m.t].boss;
export const HERIDA = 1.15, // daño que recibe el herido, de todos
  ROTURA = 1.2; // daño físico que recibe con la armadura quebrada

export const aturdir = (m, t) => (m.stun = Math.max(m.stun, t * (esJefe(m) ? PARTE_JEFE : 1)));
export const hacerLento = (m, t) => (m.slow = Math.max(m.slow, t));
export const cegar = (m, t) => (m.cg = Math.max(m.cg || 0, t));
export const herir = (m, t) => (m.her = Math.max(m.her || 0, t));
export const quebrar = (m, t) => (m.rota = Math.max(m.rota || 0, t));
// Extenuación: pega menos.
export const debilitar = (m, t) => (m.debil = Math.max(m.debil || 0, t));
export const parteDebil = (debil) => (debil > 0 ? 1 - HECHIZO.extenuacion.debilita : 1);
export function sangrar(m, P, t, porSegundo) {
  m.sgd = Math.max(m.sg > 0 && m.sgp === P ? m.sgd : 0, porSegundo);
  m.sg = t;
  m.sgp = P;
}
// Un cegado falla: los comunes siempre, los jefes a veces.
export const falla = (m) => m?.cg > 0 && Math.random() < (esJefe(m) ? PARTE_JEFE : 1);

// A jefes, guardianes, héroes y lo que está fijo no los mueve nada.
export const seMueve = (m) => {
  const D = MON[m.t];
  return m.hp > 0 && !m.pv && !m.fijo && !(m.gd > 0) && !D.boss && !D.stat && !D.franco && !(m.fly > 0) && !(m.sub > 0);
};
// Lo acerca (paso > 0) o lo aleja (paso < 0) de un punto. Las rocas las respeta `separarMonstruos`.
export function mover(m, x, y, paso) {
  if (!seMueve(m)) return false;
  const d = Math.hypot(m.x - x, m.y - y) || 1,
    k = Math.min(paso, d) / d;
  m.x = clamp(m.x + (x - m.x) * k, m.r, WW - m.r);
  m.y = clamp(m.y + (y - m.y) * k, m.r, WH - m.r);
  return true;
}

// Tiempo casi detenido (R de Tempo). Los controles que ya tenía encima se gastan a su velocidad normal.
export const ritmoDe = (m) => (m.len > 0 ? m.lenR : 1);
export function detener(m, t, ritmo, ritmoJefe) {
  m.len = t;
  m.lenR = esJefe(m) ? ritmoJefe : ritmo;
}
export function pasoControl(m, dt) {
  if (m.len > 0) {
    const falta = dt * (1 - m.lenR);
    m.stun -= falta;
    m.slow -= falta;
    m.taunt -= falta;
    m.len -= dt;
  }
  if (m.cg > 0) m.cg -= dt;
  if (m.her > 0) m.her -= dt;
  if (m.rota > 0) m.rota -= dt;
  if (m.debil > 0) m.debil -= dt;
}
