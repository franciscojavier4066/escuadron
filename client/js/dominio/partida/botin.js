import { WW } from '../comun/constantes.js';
import { clamp, rnd } from '../comun/util.js';
import { DIF } from '../mundos/dificultad.js';
import { CURM, WH, ZH, ZN, gateY, inicioDelMapa, mapOf, zi } from '../mundos/mapa.js';
import { ZCH } from '../mundos/monstruos.js';
import { icode } from '../objetos/calidad.js';
import { ITEMS } from '../objetos/catalogo.js';
import { CHT, UPK } from '../objetos/cofres.js';
import { WORLDS } from '../mundos/mundos.js';
import { heal } from './dano.js';
import { pvSpots } from './enfrentamiento.js';
import { pstats } from './estadisticas.js';
import { H, ht } from './estado.js';
import { soltar } from './suelo.js';

const COFRES_VISTOS = 8; // los que manda la red; donde todo el mapa está abierto no puede haber más
export function spawnChests(h) {
  const ob = mapOf(h.mid),
    inicio = inicioDelMapa();
  for (let z = 0; z < ZN; z++)
    for (const tr of ZCH[zi(z)]) {
      if (CURM.vigilia && h.ch.length >= COFRES_VISTOS) return;
      const y0 = WH - (z + 1) * ZH + 220,
        y1 = WH - z * ZH - 220;
      let best = null,
        bs = -1;
      for (let k = 0; k < 80; k++) {
        const x = rnd(170, WW - 170),
          y = rnd(y0, y1);
        if (Math.hypot(x - inicio.x, y - inicio.y) < 600) continue;
        if (CURM.pvp && pvSpots().some(([a, b]) => Math.hypot(a - x, b - y) < 750)) continue;
        if (ob.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + 150)) continue;
        const oc = h.ch.filter((c) => c.s < 3),
          md = oc.length ? Math.min(...oc.map((c) => Math.hypot(c.x - x, c.y - y))) : 1e4;
        if (md > bs) {
          bs = md;
          best = { x, y };
        }
      }
      if (!best) best = { x: rnd(170, WW - 170), y: rnd(y0, y1) };
      h.ch.push({ id: h.id++, tr, x: best.x, y: best.y, s: 0, p: 0, life: 0 });
    }
}
export function spawnPlant(h) {
  const ob = mapOf(h.mid),
    inicio = inicioDelMapa();
  let x,
    y,
    k = 0;
  const gy = CURM.vigilia ? inicio.y - ZH * 0.7 : Math.max(200, gateY(h.gz || 0) + 200);
  do {
    x = rnd(200, WW - 200);
    y = rnd(gy, Math.min(WH - 200, gy + ZH * 1.4));
    k++;
  } while (
    k < 80 &&
    (ob.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + 80) ||
      h.ch.some((c) => Math.hypot(c.x - x, c.y - y) < 260) ||
      (h.plantas || []).some((l) => Math.hypot(l.x - x, l.y - y) < 260) ||
      h.mons.some((m) => m.plant && Math.hypot(m.x - x, m.y - y) < 700) ||
      Math.hypot(x - inicio.x, y - inicio.y) < 260)
  );
  const hp = 150 + 25 * h.w;
  h.mons.push({
    id: h.id++,
    t: 'P',
    x,
    y,
    px: x,
    py: y,
    hp,
    mh: hp,
    r: 22,
    sp: 0,
    dmg: 0,
    cd: 99,
    stun: 0,
    slow: 0,
    taunt: 0,
    tp: null,
    spc: 99,
    gd: -1,
    plant: 1,
  });
}
function lootOwner(h) {
  const c = h.pl.map((P, i) => [P, i]).filter(([P]) => !P.left);
  if (!c.length) return -1;
  const mn = Math.min(...c.map(([P]) => P.found.length + (P.owe || 0))),
    b = c.filter(([P]) => P.found.length + (P.owe || 0) === mn),
    w = b[Math.floor(Math.random() * b.length)];
  w[0].owe = (w[0].owe || 0) + 1;
  return w[1];
}
export function bagGive(h, d) {
  if (d.got) return;
  d.got = 1;
  const P = h.pl[d.o];
  if (P) {
    P.owe = Math.max(0, (P.owe || 0) - 1);
    if (P.found.length < 16) P.found.push(d.v);
    ht(P.x, P.y - 30, d.v, 7);
  }
}
// `dueno`: índice del jugador; sin él, un objeto es para quien menos lleva.
export function dropAt(h, t, v, x, y, sp, dueno) {
  const a = Math.random() * 6.283,
    r = t === 'i' ? rnd(55, 105) : rnd(10, sp);
  const d = {
    id: h.id++,
    t,
    v,
    x: clamp(x + Math.cos(a) * r, 20, WW - 20),
    y: clamp(y + Math.sin(a) * r, 20, WH - 20),
    life: t === 'i' ? 75 : 30,
  };
  if (t === 'i' && dueno != null) {
    d.o = dueno;
    h.pl[dueno].owe = (h.pl[dueno].owe || 0) + 1;
  } else if (t === 'i') d.o = lootOwner(h);
  soltar(h, d);
}
export function trimDr() {
  while (H.dr.length > 16) {
    let k = H.dr.findIndex((d) => d.t === 'g');
    if (k < 0) k = H.dr.findIndex((d) => d.t !== 'i' && d.t !== '?');
    if (k < 0) k = H.dr.findIndex((d) => d.t === 'i');
    if (k < 0) {
      k = 0;
      const Q = H.pl[H.dr[0].o];
      if (Q) Q.svd = Math.max(0, (Q.svd | 0) - 1);
    } else if (H.dr[k].t === 'i' && !H.dr.some((d) => d.t !== 'i' && d.t !== '?' && d.t !== 'g')) bagGive(H, H.dr[k]);
    H.dr.splice(k, 1);
  }
}
export function openChest(c) {
  const h = H,
    T = CHT[c.tr],
    g = Math.round((T.gold + T.gw * h.w) * DIF[h.df | 0].gold);
  c.s = 3;
  c.life = 4;
  for (const P of h.pl) {
    if (P.left) continue;
    P.gold += Math.round(g * (P.rs?.has('cofre') ? 1.2 : 1));
    if (!P.dead) {
      const S = pstats(P);
      heal(P, S.maxhp * T.heal, true);
      if (T.sh) {
        P.tsh = Math.max(P.tsh || 0, Math.round(S.maxhp * T.sh));
        P.bf.tsh = Math.max(P.bf.tsh || 0, T.shT);
      }
    }
  }
  ht(c.x, c.y - 150, c.tr, 9);
  ht(c.x, c.y - 124, g, 5);
  if (T.sh) ht(c.x, c.y - 100, T.shT, 11);
  const pool = [0, 1, 2, 3, 4, 5];
  for (let k = 0; k < T.pas; k++) {
    const i = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    for (const P of h.pl) P.pa[i]++;
    ht(c.x, c.y - 76 + k * 24, i, 10);
  }
  const drop = (t, v) => dropAt(h, t, v, c.x, c.y, 55);
  for (let k = 0; k < T.up; k++) drop(UPK[Math.floor(Math.random() * 5)]);
  if (Math.random() < T.it) drop('i', itemCode(c.tr === 2));
  trimDr();
}
// Calidad al azar. Con varios `tiros` se queda con la mejor.
export const rollQ = (tiros = 1) => Math.max(...Array.from({ length: tiros }, unaCalidad));
function unaCalidad() {
  const w = DIF[H.df | 0].q;
  let x = Math.random();
  for (let k = 0; k < 4; k++) {
    if ((x -= w[k]) <= 0) return k;
  }
  return 0;
}
// `tiros`: se queda con la mejor calidad de esos intentos. `mundo`: de qué mundo pueden salir objetos propios;
// si no se dice, del que se está jugando.
export function itemCode(boss, { tiros, mundo } = {}) {
  return icode(pickItem(boss, mundo), rollQ(tiros), Math.floor(Math.random() * 10000));
}
const PROPIO = { jefe: 0.35, comun: 0.2 }; // qué tan seguido lo que cae es un objeto propio del mundo
export function pickItem(boss, mundo = WORLDS[CURM.w]?.id) {
  const propios = ITEMS.map((it, i) => [i, it]).filter(([, it]) => it.mundo && it.mundo === mundo);
  if (propios.length && Math.random() < (boss ? PROPIO.jefe : PROPIO.comun))
    return propios[Math.floor(Math.random() * propios.length)][0];
  const c = ITEMS.map((it, i) => [i, it]).filter(([i, it]) => !it.set && !it.mundo && it.lv <= H.w + (boss ? 8 : 4));
  const pool = c.length ? c : [[0, ITEMS[0]]];
  let w = Math.random() * pool.reduce((a, [, it]) => a + 1 / it.lv, 0);
  for (const [i, it] of pool) {
    if ((w -= 1 / it.lv) <= 0) return i;
  }
  return pool[0][0];
}
