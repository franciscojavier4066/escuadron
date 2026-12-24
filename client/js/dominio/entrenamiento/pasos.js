import { WW } from '../comun/constantes.js';
import { rkArr } from '../heroes/habilidades.js';
import { giveXp, xpNeed } from '../heroes/niveles.js';
import { WH } from '../mundos/mapa.js';
import { pstats } from '../partida/estadisticas.js';
import { POT } from '../objetos/pociones.js';

// Pasos del tutorial, en orden. Cada paso se cumple haciendo la acción, no leyendo.
//   meta       cuántas veces hay que hacerlo
//   avance     cuánto lleva; e = { t0, muertes, pociones } es lo que había al empezar el paso
//   monstruos  cuántos hay en pantalla mientras dura (quietos: no se mueven ni pegan)
//   empezar / cadaPaso / terminar  lo que el paso prepara en el jugador
const puntosUsados = (P) => rkArr(P).reduce((a, b) => a + b, 0);
const usoDespuesDe = (P, teclas, t) => teclas.some((k) => (P.cd[k] ?? -99) > t);
export function subirANivel(P, nivel) {
  while (P.lvl < nivel) giveXp(P, xpNeed(P.lvl));
}

export const PASOS = [
  {
    id: 'mover',
    meta: 1,
    // Dentro del claro sin rocas que hay siempre alrededor de la salida.
    lugar: () => ({ x: WW / 2 + 220, y: WH - 430 }),
    avance: (h, P, e) => (Math.hypot(P.x - e.lugar.x, P.y - e.lugar.y) < 60 ? 1 : 0),
  },
  { id: 'atacar', meta: 1, monstruos: 1, quietos: true, avance: (h, P, e) => P.kills - e.muertes },
  { id: 'aprender', meta: 1, avance: (h, P) => Math.min(1, puntosUsados(P)) },
  { id: 'usar', meta: 1, monstruos: 3, avance: (h, P, e) => (usoDespuesDe(P, ['q', 'w', 'e'], e.t0) ? 1 : 0) },
  {
    id: 'nivel',
    meta: 3,
    monstruos: 3,
    avance: (h, P, e) => P.kills - e.muertes,
    cadaPaso: (h, P, n) => (P.xp = P.lvl < 2 ? Math.floor((xpNeed(P.lvl) * Math.min(n, 2)) / 3) : 0),
    terminar: (h, P) => subirANivel(P, 2),
  },
  { id: 'mejorar', meta: 1, avance: (h, P) => (puntosUsados(P) >= 2 ? 1 : 0) },
  {
    id: 'destello',
    meta: 1,
    // Algunas habilidades también desplazan al héroe: esas no cuentan como destello.
    avance: (h, P) => (P.j && !usoDespuesDe(P, ['q', 'w', 'e', 'r'], h.t - 0.6) ? 1 : 0),
  },
  {
    id: 'pocion',
    meta: 1,
    empezar: (h, P) => (P.hp = Math.min(P.hp, pstats(P).maxhp * 0.5)),
    cadaPaso: (h, P) => {
      if (!(P.pot || [])[0]) P.gold = Math.max(P.gold, POT[0].p);
    },
    avance: (h, P, e) => {
      const n = (P.pot || [])[0] | 0,
        bebio = n < e.pociones;
      e.pociones = n;
      return bebio ? 1 : 0;
    },
  },
  {
    id: 'aprenderR',
    meta: 1,
    empezar: (h, P) => subirANivel(P, 6),
    // Si gastó todos los puntos en Q W E, sube otro nivel para que siempre pueda aprender la R.
    cadaPaso: (h, P) => {
      if (!rkArr(P)[3] && P.lvl <= puntosUsados(P)) subirANivel(P, P.lvl + 1);
    },
    avance: (h, P) => Math.min(1, rkArr(P)[3]),
  },
  { id: 'definitiva', meta: 1, monstruos: 6, avance: (h, P, e) => (usoDespuesDe(P, ['r'], e.t0) ? 1 : 0) },
  { id: 'fin', meta: 1, avance: () => 0 },
];
