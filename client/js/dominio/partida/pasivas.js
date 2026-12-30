import { WW } from '../comun/constantes.js';
import { clamp } from '../comun/util.js';
import { WH } from '../mundos/mapa.js';
import { MON } from '../mundos/monstruos.js';
import { dmgMon, heal } from './dano.js';
import { pstats } from './estadisticas.js';
import { DK, H, ht, setDK } from './estado.js';
import { burnM, psnM } from './estados-alterados.js';
import { soltar } from './suelo.js';
import {
  BASE_PASIVA,
  ESPACIOS_PASIVAS,
  FUERZA,
  FUERZA_COMBO,
  LLEVAR_MAXIMO,
  NIVEL_MAXIMO,
  NIVEL_PARTIDA,
  RITMO,
  SVE,
  SVP,
  espaciosEnPartida,
} from './pasivas-catalogo.js';
import { SEGUNDOS_ELECCION, pasoEleccion } from './eleccion.js';
import { recetaDeOferta, OFERTA_EVOLUCION } from './evoluciones-catalogo.js';
import { evolucionar, recetasPosibles, yaEvoluciono } from './evoluciones.js';
import { pasivasDeApoyo } from './pasivas-apoyo.js';
import { pasivasEvolucionadas } from './pasivas-evolucionadas.js';
import { orbitar } from './pasivas-orbita.js';

// ¿Esa pasiva ya está unida a otra, en una combinación o en una evolución?
const svEvo = (P, i) => (!!P.se && P.se.some((e) => SVE[e].a === i || SVE[e].b === i)) || yaEvoluciono(P, i);
export const svOn = (P, i) => (P.sv && P.sv[i] | 0 && !svEvo(P, i) ? FUERZA[P.sv[i]] : 0);
// Una combinación hecha con pasivas compradas de nivel IV o V pega más que la de nivel III.
const fuerzaCombo = (P, e) => ((FUERZA[P.sv[SVE[e].a]] + FUERZA[P.sv[SVE[e].b]]) / 2) * FUERZA_COMBO;
export function svI(P) {
  if (!P.sv) {
    P.sv = {};
    P.se = [];
    P.sq = 0;
  }
}
export const svR = (P) => 46 + (P.sv && P.sv[6] ? 60 * P.sv[6] : 0);
export function svEvt(k, x, y, a, b) {
  const h = H;
  h.sev = h.sev || [];
  h.sid = (h.sid | 0) + 1;
  h.sev.push([h.sid, k, Math.round(x), Math.round(y), a == null ? 0 : Math.round(a), b == null ? 0 : Math.round(b)]);
  if (h.sev.length > 24) h.sev.shift();
}
export const svEspacios = (P) => P.sve || ESPACIOS_PASIVAS;
// Pasivas que todavía puede aprender o subir de nivel.
export function svLibres(P) {
  svI(P);
  const own = Object.keys(P.sv).length,
    c = [];
  for (let i = 0; i < SVP.length; i++) {
    const l = P.sv[i] | 0;
    if (l ? l < NIVEL_PARTIDA && !svEvo(P, i) : own < svEspacios(P)) c.push(i);
  }
  return c;
}
// Evoluciones que puede elegir: solo cuando ya no queda ninguna pasiva por aprender ni por subir.
const evolucionesLibres = (P) => (svLibres(P).length ? [] : recetasPosibles(P, (i) => !svEvo(P, i)));
// ¿Le sirve otro «?»? Si no, se le vuelve oro.
export const svLeSirve = (P) => svLibres(P).length > 0 || evolucionesLibres(P).length > 0;
export function svOffer(P) {
  const libres = svLibres(P),
    c = libres.length ? libres : evolucionesLibres(P);
  if (!c.length) {
    const g = 100 + 20 * P.lvl;
    P.gold += g;
    ht(P.x, P.y - 30, g, 5);
    return;
  }
  for (let k = c.length - 1; k > 0; k--) {
    const j = Math.floor(Math.random() * (k + 1));
    [c[k], c[j]] = [c[j], c[k]];
  }
  P.so = c.slice(0, 3);
  P.sot = SEGUNDOS_ELECCION;
  P.son = (P.son | 0) + 1; // distingue dos ofertas iguales seguidas
}
// Une las parejas que ya están en nivel III o más y devuelve las combinaciones nuevas.
function combinar(P) {
  const nuevas = [];
  SVE.forEach((E, e) => {
    if (P.sv[E.a] >= NIVEL_PARTIDA && P.sv[E.b] >= NIVEL_PARTIDA && !svEvo(P, E.a) && !svEvo(P, E.b)) {
      P.se.push(e);
      nuevas.push(e);
    }
  });
  return nuevas;
}
// Pasivas compradas en el menú con las que empieza la misión: [[pasiva, nivel]…]. Llegan por la red, así que se revisan.
export function empezarConPasivas(P, traidas) {
  const validas = new Map(
    (Array.isArray(traidas) ? traidas : [])
      .filter((x) => Array.isArray(x) && SVP[x[0]] && x[1] >= 1)
      .map(([i, l]) => [+i, Math.min(NIVEL_MAXIMO, l | 0)]),
  );
  if (!validas.size) return;
  svI(P);
  P.sv = Object.fromEntries([...validas].slice(0, LLEVAR_MAXIMO));
  P.sve = espaciosEnPartida(Object.keys(P.sv).length);
  P.sv0 = sumaNiveles(P);
  combinar(P);
}
export function svPick(P, n) {
  if (!P.so) return;
  const i = P.so[n] ?? P.so[0];
  P.so = null;
  if (recetaDeOferta(i)) {
    evolucionar(P, i - OFERTA_EVOLUCION);
    svEvt('ev', P.x, P.y, H.pl.indexOf(P), i - OFERTA_EVOLUCION);
    siguienteOferta(P);
    return;
  }
  P.sv[i] = Math.max(P.sv[i] | 0, Math.min(NIVEL_PARTIDA, (P.sv[i] | 0) + 1));
  svEvt('p', P.x, P.y, H.pl.indexOf(P), i);
  for (const e of combinar(P)) svEvt('e', P.x, P.y, H.pl.indexOf(P), e);
  // La primera evolución llega en cuanto todas están al máximo; las siguientes, con otro «?».
  if (evolucionesLibres(P).length) svOffer(P);
  else siguienteOferta(P);
}
// Si recogió otro «?» mientras elegía, le toca ahora.
function siguienteOferta(P) {
  if (!(P.sq > 0)) return;
  P.sq--;
  svOffer(P);
}
const sumaNiveles = (P) => Object.values(P.sv).reduce((a, b) => a + b, 0);
// El «?» le toca a quien menos ha recogido. Lo comprado en el menú no cuenta: comprar no te quita «?».
export function svDrop(m) {
  const c = H.pl.filter((P) => !P.left);
  if (!c.length) return;
  const sc = (P) => {
      svI(P);
      return sumaNiveles(P) - (P.sv0 | 0) + (P.su?.length | 0) + (P.sq | 0) + (P.so ? 1 : 0) + (P.svd | 0);
    },
    mn = Math.min(...c.map(sc)),
    b = c.filter((P) => sc(P) === mn),
    w = b[Math.floor(Math.random() * b.length)];
  svPara(w, m.x, m.y);
}
// Deja un «?» en el suelo para ese jugador.
export function svPara(w, x, y) {
  w.svd = (w.svd | 0) + 1;
  const a = Math.random() * 6.283;
  soltar(H, {
    id: H.id++,
    t: '?',
    v: 0,
    x: clamp(x + Math.cos(a) * 40, 20, WW - 20),
    y: clamp(y + Math.sin(a) * 40, 20, WH - 20),
    life: 40,
    o: H.pl.indexOf(w),
  });
}
export function svTick(P, dt, h) {
  if (!P.sv) return;
  pasoEleccion(P, dt);
  if (P.dead || P.left || h.st !== 'play') return;
  const S = pstats(P),
    B = BASE_PASIVA.fijo + BASE_PASIVA.porNivel * P.lvl + BASE_PASIVA.ataque * (S.atk + (S.ap || 0)),
    E = (e) => P.se.includes(e),
    ok = DK;
  setDK('sv');
  const tg = h.mons.filter(
    (m) => m.hp > 0 && !m.plant && m.pv !== P && !(m.fly > 0) && !(m.sub > 0) && !MON[m.t].clon && Math.abs(m.y - P.y) < 800,
  );
  const near = (r) => {
    let b = null,
      bd = r;
    for (const m of tg) {
      const d = Math.hypot(m.x - P.x, m.y - P.y) - m.r;
      if (d < bd) {
        bd = d;
        b = m;
      }
    }
    return b;
  };
  P.svc = P.svc || {};
  const cd = (k, t) => {
    P.svc[k] = (P.svc[k] ?? t * 0.5) - dt;
    if (P.svc[k] <= 0) {
      P.svc[k] = t;
      return true;
    }
    return false;
  };
  h.pz = h.pz || [];
  h.svp = h.svp || [];
  const paso = { h, dt, S, B, cd, cercanos: tg };
  let l = svOn(P, 0);
  if (l && cd('pz', 0.6)) h.pz.push({ x: P.x, y: P.y, r: 38, t: 2.6, k: 0, P, d: B * 0.3 * l });
  if (E(0) && cd('pz2', 0.5)) h.pz.push({ x: P.x, y: P.y, r: 60, t: 3, k: 1, P, d: B * 0.6 * 2.2 * fuerzaCombo(P, 0) });
  l = svOn(P, 1);
  if (l && cd('fb', RITMO.bola)) {
    const m = near(520);
    if (m) h.svp.push({ x: P.x, y: P.y - 20, m, k: 0, d: B * 1 * l, b: B * 0.15 * l, P });
  }
  if (E(0) && cd('fb2', 1.4)) {
    const m = near(560);
    if (m) h.svp.push({ x: P.x, y: P.y - 20, m, k: 3, d: B * 2 * fuerzaCombo(P, 0), b: B * 0.35 * fuerzaCombo(P, 0), P });
  }
  l = svOn(P, 2);
  if (l && cd('ic', 1.6)) {
    const m = near(520);
    if (m) h.svp.push({ x: P.x, y: P.y - 20, m, k: 1, d: B * 0.6 * l, P });
  }
  l = svOn(P, 3);
  if (l && cd('ch', RITMO.chispa)) {
    const pool = tg.filter((m) => Math.hypot(m.x - P.x, m.y - P.y) < 600);
    for (let n = 0; n < RITMO.rayos && pool.length; n++) {
      const m = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      svEvt('b', m.x, m.y, 0, 0);
      dmgMon(m, B * 0.8 * l, P, S);
    }
  }
  if (E(1) && cd('gl', 1.3)) {
    P.glc = (P.glc | 0) + 1;
    const pool = tg.filter((m) => Math.hypot(m.x - P.x, m.y - P.y) < 650);
    for (let n = 0; n < 5 && pool.length; n++) {
      const m = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      svEvt('g', m.x, m.y, 0, 0);
      m.slow = Math.max(m.slow, 2);
      if (P.glc % 3 === 0 && !MON[m.t].boss) m.stun = Math.max(m.stun, 0.8);
      dmgMon(m, B * 1.6 * fuerzaCombo(P, 1), P, S);
    }
  }
  const cuchillas = svOn(P, 4);
  if ((E(2) || cuchillas) && cd('ob', 0.1))
    orbitar(
      P,
      paso,
      E(2)
        ? { cuantas: 6, radio: 120, giro: 4.2, dano: B * 0.9 * fuerzaCombo(P, 2), quema: B * 0.2 * fuerzaCombo(P, 2) }
        : { cuantas: RITMO.cuchillas, radio: 95, giro: 3.2, dano: B * 0.4 * cuchillas },
    );
  l = svOn(P, 5);
  if (l && cd('es', 0.5)) for (const m of tg) if (Math.hypot(m.x - P.x, m.y - P.y) < 46 + m.r) dmgMon(m, B * 0.35 * l, P, S);
  if (E(3) && cd('co', 0.5))
    for (const m of tg)
      if (Math.hypot(m.x - P.x, m.y - P.y) < 90 + m.r) {
        psnM(m, P, B * 0.3 * fuerzaCombo(P, 3));
        dmgMon(m, B * 0.7 * fuerzaCombo(P, 3), P, S);
      }
  l = svOn(P, 7);
  if (l) heal(P, S.maxhp * 0.004 * l * dt, false);
  pasivasDeApoyo(P, paso);
  pasivasEvolucionadas(P, paso);
  setDK(ok);
}
export function svWorld(h, dt) {
  if (!h.pz && !h.svp) return;
  const ok = DK;
  setDK('sv');
  if (h.pz) {
    for (const p of h.pz) {
      p.t -= dt;
      p.tk = (p.tk || 0) - dt;
      if (p.tk > 0) continue;
      p.tk = 0.25;
      for (const m of h.mons) {
        if (m.hp <= 0 || m.plant || m.pv || Math.hypot(m.x - p.x, m.y - p.y) > p.r + m.r * 0.5) continue;
        psnM(m, p.P, p.d);
        if (p.k) burnM(m, p.P, p.d * 0.6);
      }
    }
    h.pz = h.pz.filter((p) => p.t > 0).slice(-40);
  }
  if (h.svp) {
    for (const p of h.svp) {
      const m = p.m;
      if (!m || m.hp <= 0) {
        p.done = 1;
        continue;
      }
      const dx = m.x - p.x,
        dy = m.y - p.y,
        d = Math.hypot(dx, dy),
        sp = 650 * dt;
      if (d <= sp + m.r) {
        p.done = 1;
        const S = pstats(p.P);
        svEvt('h', m.x, m.y, p.k, 0);
        if (p.k === 1) m.slow = Math.max(m.slow, 1.5);
        if (p.b) burnM(m, p.P, p.b);
        if (p.k === 3) (h.pz || (h.pz = [])).push({ x: m.x, y: m.y, r: 60, t: 3, k: 1, P: p.P, d: p.d * 0.25 });
        dmgMon(m, p.d, p.P, S);
      } else {
        p.x += (dx / d) * sp;
        p.y += (dy / d) * sp;
      }
    }
    h.svp = h.svp.filter((p) => !p.done);
  }
  setDK(ok);
}
