import { WW } from '../comun/constantes.js';
import { clamp, rnd } from '../comun/util.js';
import { ROLES } from '../heroes/heroes.js';
import { DIF } from '../mundos/dificultad.js';
import { CURM, WH, gateY, pushOut } from '../mundos/mapa.js';
import { METEO, METEORITOS } from '../mundos/meteoritos.js';
import { MON } from '../mundos/monstruos.js';
import { alcanzable, tocaRoca } from '../mundos/obstaculos.js';
import { inRiver } from '../mundos/rios.js';
import { dmgPlayer } from './dano.js';
import { pstats } from './estadisticas.js';
import { setDOTF } from './estado.js';
import { addCold, addFire, addPoison, descargar, romperEscudos } from './estados-alterados.js';
import { vientoCerca } from './terreno/viento.js';
import { anotarRobo } from './carmesi/avisos.js';
import { curarMonstruo, frenoDeRobo, marcar, masHerido, sellar } from './carmesi/robo.js';
import { sinEnjambre } from './enjambre.js';
import { spawnMon } from './grupos.js';
import { enemigosConPacto } from './pacto.js';
import { svEvt } from './pasivas.js';

// El meteorito de la misión. Fases: 'espera' → 'cae' → 'roca' → 'abre' → 'guardian' → 'fin'.
const JUNTOS = 450, // distancia para contar a dos héroes como grupo
  CERCA = 900,
  ENTRE_OLEADAS = 1.2,
  TOPE_MONSTRUOS = 40;

// Al empezar se decide si caerá, cuál y en qué parte del recorrido. En Enfrentamiento ya caen los suyos,
// en la Torre los del asedio (asedio.js), en el Bastión de la Vigilia los suyos (vigilia/meteoritos.js)
// y en la Cámara del Núcleo Helado taparía casi todo el círculo.
export function sortearMeteorito() {
  if (CURM.pvp || CURM.tower || CURM.arena || CURM.vigilia || Math.random() >= METEO.prob) return null;
  return { tipo: Math.floor(Math.random() * METEORITOS.length), fase: 'espera', y: WH * (1 - rnd(0.12, 0.7)) };
}

// Centro del grupo más grande de héroes. Si van todos separados, sobre uno de ellos.
export function centroDelGrupo(live) {
  let mejor = [];
  for (const P of live) {
    const g = live.filter((Q) => Math.hypot(Q.x - P.x, Q.y - P.y) < JUNTOS);
    if (g.length > mejor.length || (g.length === mejor.length && Math.random() < 0.5)) mejor = g;
  }
  const media = (k) => mejor.reduce((a, P) => a + P[k], 0) / mejor.length;
  return { x: media('x'), y: media('y') };
}

// El lugar libre más cercano: fuera de rocas y ríos, de este lado del paso y donde se pueda llegar.
export function lugarDeCaida(h, c) {
  const rad = MON.Mb.r,
    arriba = Math.max(0, gateY(h.gz)) + rad + 60,
    sirve = (x, y) =>
      x > rad + 40 &&
      x < WW - rad - 40 &&
      y > arriba &&
      y < WH - rad - 40 &&
      !tocaRoca(x, y, rad + 10, h.mid) &&
      !(CURM.ice && inRiver(x, y)) &&
      alcanzable(x, y, h.mid);
  for (let r = 0; r <= 500; r += 25)
    for (let k = 0; k < (r ? 24 : 1); k++) {
      const x = c.x + Math.cos((k / 24) * 6.283) * r,
        y = c.y + Math.sin((k / 24) * 6.283) * r;
      if (sirve(x, y)) return { x, y };
    }
  return null;
}

// ¿Hay ya otra pelea grande? Ni con un jefe despierto ni con la horda encima.
const peleaGrande = (h) =>
  h.hd === 1 || h.mons.some((m) => m.hp > 0 && MON[m.t].boss) || h.mons.filter((m) => m.hd && m.hp > 0).length > 4;

// La horda de medio mapa espera mientras el equipo está con el meteorito.
export function meteoritoOcupado(h, live) {
  const M = h.meteo;
  if (!M || M.fase === 'espera' || M.fase === 'fin') return false;
  const x = M.m?.x ?? M.x,
    y = M.m?.y ?? M.y;
  return M.fase !== 'roca' || live.some((P) => Math.hypot(P.x - x, P.y - y) < CERCA);
}

// Pone un monstruo del meteorito. La roca y su guardián van primero en la lista: la red solo manda los primeros.
export function poner(h, t, x, y) {
  spawnMon(t);
  const m = h.mons.pop();
  if (MON[t].meteo) Object.assign(m, { x, y, px: x, py: y, fijo: 1 });
  else {
    m.x = clamp(x, 40, WW - 40);
    m.y = clamp(y, Math.max(40, gateY(h.gz) + 40), WH - 40);
    pushOut(m, m.r, h.mid);
  }
  if (MON[t].meteo || MON[t].guardian) h.mons.unshift(m);
  else h.mons.push(m);
  return m;
}

const EFECTO = {
  fuego: (P) => addFire(P),
  hielo: (P) => addCold(P),
  veneno: (P) => addPoison(P),
  descarga: (P) => descargar(P, 0.5),
  marca: (P) => marcar(P, 8),
};
export function impacto(h, M, live) {
  const T = METEORITOS[M.tipo];
  for (const P of live) {
    if (P.dead || P.j || P.bd || P.bf.inv > 0 || Math.hypot(P.x - M.x, P.y - M.y) >= METEO.radio) continue;
    if (T.efecto === 'sin-escudo') romperEscudos(P);
    dmgPlayer(P, pstats(P).maxhp * METEO.dano[h.df | 0], 't', 0);
    if (!P.dead) EFECTO[T.efecto]?.(P);
  }
}
// En el cráter del Meteorito de sangre, lo que pierde un héroe lo gana el enemigo más herido de la zona.
function drenar(h, M, P, vida) {
  const m = masHerido(h, M.x, M.y, METEO.zona + 80);
  if (m) anotarRobo(h, M.m, P, curarMonstruo(m, vida * METEO.drena * (1 - frenoDeRobo(P))));
}
// El suelo alrededor de la roca quema a quien se queda, como los ríos helados.
export function sueloArdiente(h, M, live, dt) {
  M.tic = (M.tic || 0) - dt;
  if (M.tic > 0) return;
  M.tic = 0.5;
  setDOTF(1);
  try {
    for (const P of live)
      if (!P.dead && !P.j && !P.bd && Math.hypot(P.x - M.x, P.y - M.y) < METEO.zona) {
        const antes = P.hp;
        dmgPlayer(P, pstats(P).maxhp * METEO.quema * 0.5 * (ROLES[P.rl].melee ? METEO.cuerpo : 1), 't', 0, 46);
        if (METEORITOS[M.tipo].drena) drenar(h, M, P, antes - P.hp);
      }
  } finally {
    setDOTF(0);
  }
}
function oleada(h, M) {
  const { crias } = METEORITOS[M.tipo],
    n = h.pl.filter((P) => !P.left).length,
    cnt = Math.round((2 + n) * DIF[h.df | 0].cnt * enemigosConPacto(h));
  for (let i = 0; i < cnt && sinEnjambre(h).length < TOPE_MONSTRUOS; i++) {
    const a = (i / cnt) * 6.283 + rnd(-0.2, 0.2);
    poner(h, crias[(i + M.oleada) % crias.length], M.x + Math.cos(a) * 110, M.y + Math.sin(a) * 110);
  }
  svEvt('mo', M.x, M.y, M.tipo, M.oleada);
}

export function pasoMeteorito(h, live, dt) {
  const M = h.meteo;
  if (!M || M.fase === 'fin') return;
  const T = METEORITOS[M.tipo];
  if (M.fase === 'espera') {
    if (h.t < 8 || h.ex || !live.some((P) => P.y < M.y) || peleaGrande(h) || vientoCerca(h, METEO.aviso + 1)) return;
    const c = lugarDeCaida(h, centroDelGrupo(live));
    if (!c) return;
    Object.assign(M, c, { fase: 'cae', t: METEO.aviso });
    svEvt('mc', M.x, M.y, M.tipo, 0);
  } else if (M.fase === 'cae') {
    M.t -= dt;
    if (M.t > 0) return;
    impacto(h, M, live);
    M.m = poner(h, T.roca, M.x, M.y);
    Object.assign(M, { fase: 'roca', oleada: 0, esp: 0 });
    svEvt('mi', M.x, M.y, M.tipo, 0);
  } else if (M.fase === 'roca') {
    if (M.m.hp <= 0) {
      Object.assign(M, { fase: 'abre', t: 1.4 });
      if (T.sello) live.forEach(sellar);
      svEvt('mr', M.x, M.y, M.tipo, 0);
      return;
    }
    sueloArdiente(h, M, live, dt);
    if (M.m.hp < M.m.mh * 0.5) M.m.ph2 = 1;
    M.esp -= dt;
    if (M.esp <= 0 && M.m.hp < M.m.mh * METEO.oleadas[M.oleada]) {
      oleada(h, M);
      M.oleada++;
      M.esp = ENTRE_OLEADAS;
    }
  } else if (M.fase === 'abre') {
    M.t -= dt;
    if (M.t > 0) return;
    M.m = poner(h, T.guardian, M.x, M.y);
    M.fase = 'guardian';
    svEvt('mg', M.x, M.y, M.tipo, 0);
  } else if (M.m.hp <= 0) {
    M.fase = 'fin';
    svEvt('mf', M.m.x, M.m.y, M.tipo, 0);
  }
}

// Lo que ve la pantalla: [tipo, x, y, fase, avance de la caída 0-100]. Fase: 0 cae · 1 roca en pie · 2 queda el cráter.
export function infoMeteorito(h) {
  const M = h.meteo;
  if (!M || M.fase === 'espera') return null;
  const fase = M.fase === 'cae' ? 0 : M.fase === 'roca' ? 1 : 2;
  return [M.tipo, Math.round(M.x), Math.round(M.y), fase, fase ? 100 : Math.round((1 - M.t / METEO.aviso) * 100)];
}
