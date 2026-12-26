import { WW } from '../comun/constantes.js';
import { clamp, rnd } from '../comun/util.js';
import { WH, ZH, gateY, pushOut } from '../mundos/mapa.js';
import { SELLOS } from '../mundos/sellos.js';
import { topeDemonios } from './asedio.js';
import { esEnjambre } from './enjambre.js';
import { ht } from './estado.js';
import { spawnMon } from './grupos.js';

const jugadores = (h) => h.pl.filter((P) => !P.left).length;
// h.sellos = { altar, lista: [{ x, y, P, listo, puesto }], acoso }. `P`: quién lo lleva, o null si está en el suelo.
// `puesto`: cuánto lleva colocado en el altar, de 0 a 1.
const lugar = (h, z, [fx, fy]) => {
  const o = { x: WW * fx, y: WH - (z + 1) * ZH + ZH * fy };
  pushOut(o, 40, h.mid);
  return o;
};
export function ponerSellos(h, z) {
  h.sellos = {
    altar: lugar(h, z, SELLOS.altar),
    lista: SELLOS.lugares.slice(0, jugadores(h) + SELLOS.extra).map((l) => ({ ...lugar(h, z, l), P: null, listo: 0, puesto: 0 })),
    acoso: 0,
  };
}
const cerca = (a, b, d) => Math.hypot(a.x - b.x, a.y - b.y) < d;
export const sellosPuestos = (h) => (h.sellos ? h.sellos.lista.filter((s) => s.listo).length : 0);

function mover(h, live, dt) {
  const { altar, lista } = h.sellos;
  for (const s of lista) {
    if (s.listo || !s.P) continue;
    if (s.P.dead || s.P.left) {
      // Cae donde cayó su portador: otro lo puede recoger.
      Object.assign(s, { x: clamp(s.P.x, 60, WW - 60), y: Math.max(gateY(h.gz) + 60, s.P.y), P: null, puesto: 0 });
      pushOut(s, 40, h.mid);
      ht(s.x, s.y - 50, 0, 62);
      continue;
    }
    Object.assign(s, { x: s.P.x, y: s.P.y });
    s.puesto = cerca(s.P, altar, SELLOS.depositar) ? s.puesto + dt / SELLOS.colocar : 0;
    if (s.puesto >= 1) {
      Object.assign(s, { x: altar.x, y: altar.y, P: null, listo: 1 });
      ht(altar.x, altar.y - 90, sellosPuestos(h) * 10 + lista.length, 61);
    }
  }
  for (const P of live) {
    if (lista.some((s) => s.P === P)) continue;
    const s = lista.find((q) => !q.listo && !q.P && cerca(P, q, SELLOS.recoger));
    if (!s) continue;
    s.P = P;
    h.sellos.acoso = 0;
    ht(P.x, P.y - 70, 0, 60);
  }
}
function rodear(h, P) {
  const { grupo, tope, lejos } = SELLOS.acoso,
    n = jugadores(h),
    maximo = topeDemonios(h) + tope[0] + tope[1] * n,
    cuantos = Math.min(grupo[0] + grupo[1] * n, maximo - h.mons.filter(esEnjambre).length),
    a0 = rnd(0, 6.283);
  for (let i = 0; i < cuantos; i++) {
    spawnMon('Di');
    const m = h.mons[h.mons.length - 1],
      a = a0 + (i / cuantos) * 6.283,
      d = rnd(...lejos);
    m.x = clamp(P.x + Math.cos(a) * d, 40, WW - 40);
    m.y = clamp(P.y + Math.sin(a) * d, gateY(h.gz) + 40, WH - 40);
  }
}
// Todo el enjambre va contra el portador más cercano. Una provocación de verdad (la del Tanque) manda más.
function perseguir(h, portadores) {
  for (const m of h.mons) {
    if (!esEnjambre(m) || (m.taunt > 0 && m.tp !== m.presa)) continue;
    const P = portadores.reduce((a, b) => (Math.hypot(a.x - m.x, a.y - m.y) <= Math.hypot(b.x - m.x, b.y - m.y) ? a : b));
    Object.assign(m, { taunt: 0.3, tp: P, presa: P });
  }
}

// Devuelve true cuando ya están todos en el altar.
export function pasoSellos(h, live, dt) {
  const S = h.sellos;
  if (!S) return false;
  mover(h, live, dt);
  const portadores = S.lista.filter((s) => s.P).map((s) => s.P);
  S.acoso -= dt;
  if (portadores.length) {
    if (S.acoso <= 0) {
      S.acoso = SELLOS.acoso.cada;
      for (const P of portadores) rodear(h, P);
    }
    perseguir(h, portadores);
  }
  if (S.lista.some((s) => !s.listo)) return false;
  h.sellos = null;
  return true;
}

// Lo que ve la pantalla: [x, y del altar, sellos]. Cada sello: [x, y, quién lo lleva (-1 nadie), cuánto está puesto (0 a 100)].
export const infoSellos = (h) =>
  h.sellos
    ? [
        Math.round(h.sellos.altar.x),
        Math.round(h.sellos.altar.y),
        h.sellos.lista.map((s) => [
          Math.round(s.x),
          Math.round(s.y),
          h.pl.indexOf(s.P),
          s.listo ? 100 : Math.min(99, Math.floor(s.puesto * 100)),
        ]),
      ]
    : null;
