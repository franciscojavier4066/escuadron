import { WW } from '../../comun/constantes.js';
import { clamp, rnd } from '../../comun/util.js';
import { MON } from '../../mundos/monstruos.js';
import { WH, gateY } from '../../mundos/mapa.js';
import { resbalar } from '../../mundos/terreno/lisas.js';
import { dmgPlayer } from '../dano.js';
import { ht } from '../estado.js';
import { spawnMon } from '../grupos.js';
import { avanzar } from '../saltos.js';
import { empujar } from '../terreno/empujar.js';

// Lo que hace distinto cada enemigo de Glaciar Eco. Devuelven true si ya gastaron su turno.
const angulo = (m, T) => Math.atan2(T.y - m.y, T.x - m.x);
const lejos = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Se lanza en línea recta y tarda en dar la vuelta: si lo esquivas, se pasa de largo.
const GIRO = 0.16;
function cristalino(h, m, T, live, dt) {
  const v = m.sp * (m.slow > 0 ? 0.5 : 1),
    a = angulo(m, T);
  m.vx = resbalar(m.vx || 0, Math.cos(a) * v, GIRO, dt);
  m.vy = resbalar(m.vy || 0, Math.sin(a) * v, GIRO, dt);
  const rapidez = Math.hypot(m.vx, m.vy);
  if (rapidez > 4) avanzar(h, m, m.x + (m.vx / rapidez) * 300, m.y + (m.vy / rapidez) * 300, rapidez, dt);
  if (m.cd <= 0 && !T.j && lejos(m, T) < m.r + 22) {
    m.cd = MON.Cr.cd;
    dmgPlayer(T, m.dmg, 'f', 0, 0, 0, { por: m });
  }
  return true;
}
// Estaca que cae donde estabas y deja un charco congelado.
const ESTACA = 330;
export const estaca = (h, m, x, y, dano) => {
  const d = Math.hypot(x - m.x, y - m.y) || 1;
  h.ep.push({
    x: m.x,
    y: m.y,
    vx: ((x - m.x) / d) * ESTACA,
    vy: ((y - m.y) / d) * ESTACA,
    t: d / ESTACA,
    dmg: m.dmg * dano,
    el: 0,
    por: m,
    tipo: 1,
    charco: 1,
  });
};
function lanzador(h, m, T) {
  if (m.cd > 0 || lejos(m, T) > MON.Lc.rng + m.r) return false;
  m.cd = MON.Lc.cd;
  estaca(h, m, T.x, T.y, 1);
  return false;
}
// Golpe al suelo avisado que empuja a quien alcance.
const onda = (h, m, r, dano, fuerza) =>
  h.aw.push({ x: m.x, y: m.y, r, t: 0.8, m: 0.8, dmg: m.dmg * dano, el: 0, emp: fuerza, por: m });
function golem(h, m, T, live, dt) {
  if (m.golpe > 0) {
    m.golpe -= dt;
    return true; // se planta mientras levanta los brazos
  }
  m.on = (m.on ?? 2.5) - dt;
  if (m.on > 0 || lejos(m, T) > 230) return false;
  m.on = 6;
  m.golpe = 0.8;
  onda(h, m, 190, 0.8, 170);
  return true;
}
// Aparece con un doble que explota si lo rompes.
function sombra(h, m) {
  if (m.doble) return false;
  m.doble = 1;
  spawnMon('Cl');
  const c = h.mons[h.mons.length - 1],
    a = rnd(0, 6.283);
  c.x = clamp(m.x + Math.cos(a) * 90, 30, WW - 30);
  c.y = clamp(m.y + Math.sin(a) * 90, Math.max(30, gateY(h.gz) + 30), WH - 30);
  c.hp = c.mh = 1;
  c.de = m.id;
  c.ola = 0;
  return false;
}
// El doble se desvanece solo si ya no está su Sombra.
function clon(h, m) {
  if (!h.mons.some((q) => q.id === m.de && q.hp > 0)) m.hp = 0;
  return m.hp <= 0;
}
// Protege al aliado con más vida que tenga cerca.
const ESCUDO = { cada: 6, dura: 5, alcance: 420, parte: 0.22, jefe: 0.05 };
function tejedor(h, m, T, live, dt) {
  m.te = (m.te ?? 1.5) - dt;
  if (m.te > 0) return false;
  const A = h.mons
    .filter((q) => q.hp > 0 && !q.fijo && !['Te', 'Cl'].includes(q.t) && !(q.esc > 0) && lejos(q, m) < ESCUDO.alcance)
    .sort((a, b) => b.hp - a.hp)[0];
  if (!A) return false;
  m.te = ESCUDO.cada;
  A.esc = A.escM = A.mh * (MON[A.t].boss ? ESCUDO.jefe : ESCUDO.parte);
  A.esct = ESCUDO.dura;
  ht(A.x, A.y - A.r - 24, 0, 52);
  return false;
}
// Sumergida no recibe daño. Asoma, lanza agua o jala hacia el río, y se vuelve a hundir.
const TIRON = { largo: 340, ancho: 38, fuerza: -190 };
function sierpe(h, m, T, live, dt) {
  if (m.hueco != null && (m.hueco -= dt) <= 0) {
    m.hp = 0; // se cerró la losa
    return true;
  }
  if (m.sub > 0) {
    if (lejos(m, T) > 700 && m.sub < 1) return true;
    m.sub -= dt;
    if (m.sub <= 0) Object.assign(m, { arriba: 3.4, at: 0.6 });
    return true;
  }
  m.arriba -= dt;
  if (m.tel > 0) {
    m.tel -= dt;
    if (m.tel <= 0) tiron(h, m, live);
    return true;
  }
  if (m.arriba <= 0) {
    m.sub = 2.6;
    return true;
  }
  m.at -= dt;
  if (m.at > 0 || lejos(m, T) > 480) return true;
  m.at = 1.5;
  m.na = (m.na || 0) + 1;
  m.ta = angulo(m, T);
  if (m.na % 2 && lejos(m, T) < TIRON.largo) m.tel = 0.75;
  else {
    const v = 300;
    h.ep.push({
      x: m.x,
      y: m.y - 14,
      vx: Math.cos(m.ta) * v,
      vy: Math.sin(m.ta) * v,
      t: 1.8,
      dmg: m.dmg,
      el: 0,
      sl: 1,
      tipo: 2,
      por: m,
    });
  }
  return true;
}
function tiron(h, m, live) {
  const c = Math.cos(m.ta),
    s = Math.sin(m.ta);
  for (const P of live) {
    const dx = P.x - m.x,
      dy = P.y - m.y,
      largo = dx * c + dy * s;
    if (largo < 0 || largo > TIRON.largo || Math.abs(dy * c - dx * s) > TIRON.ancho || P.j) continue;
    dmgPlayer(P, m.dmg * 0.6, 'm', 0, 0, 0, { por: m });
    empujar(h, P, m.x, m.y, Math.max(TIRON.fuerza, -largo));
  }
}
// Mini-jefe de la Cámara: la onda del Gólem y una lluvia de estacas. Bajo media vida ataca más seguido.
function nucleo(h, m, T, live, dt) {
  if (m.golpe > 0) {
    m.golpe -= dt;
    return true;
  }
  if (m.hp < m.mh * 0.5) m.ph2 = 1;
  const prisa = m.ph2 ? 0.75 : 1;
  m.on = (m.on ?? 3) - dt;
  m.llu = (m.llu ?? 1.5) - dt;
  if (m.llu <= 0) {
    m.llu = 3.4 * prisa;
    for (const P of live)
      for (let k = 0; k < (m.ph2 ? 2 : 1); k++) estaca(h, m, P.x + rnd(-70, 70) * k, P.y + rnd(-70, 70) * k, 0.4);
  }
  if (m.on > 0 || lejos(m, T) > 300) return false;
  m.on = 5 * prisa;
  m.golpe = 0.8;
  onda(h, m, 240, 0.9, 200);
  return true;
}
const PROPIO = { Cr: cristalino, Lc: lanzador, Go: golem, So: sombra, Cl: clon, Te: tejedor, Si: sierpe, Nu: nucleo };
export const turnoPropio = (h, m, T, live, dt) => !!PROPIO[m.t]?.(h, m, T, live, dt);

// Al romper el doble de la Sombra: pulso de frío avisado un momento.
export const explotaClon = (h, m) =>
  h.aw.push({ x: m.x, y: m.y, r: 125, t: 0.5, m: 0.5, dmg: m.dmg * 1.3, el: 0, sl: 1, por: m });
