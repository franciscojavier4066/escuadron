import { WW } from '../comun/constantes.js';
import { clamp, rnd } from '../comun/util.js';
import { DIF } from '../mundos/dificultad.js';
import { WH, ZH, ZN, pushOut } from '../mundos/mapa.js';
import { MON } from '../mundos/monstruos.js';
import { sinEnjambre } from './enjambre.js';
import { ht } from './estado.js';
import { spawnMon } from './grupos.js';
import { enemigosConPacto } from './pacto.js';
import { pasoSellos, ponerSellos, sellosPuestos } from './sellos.js';

export function twSp(h, t, x, y, z, hm) {
  spawnMon(t, 0, 0, 0, hm || 1);
  const m = h.mons[h.mons.length - 1];
  m.x = clamp(x, 60, WW - 60);
  m.y = clamp(y, WH - (z + 1) * ZH + 120, WH - z * ZH - 120);
  pushOut(m, m.r, h.mid);
  m.tz = z;
  return m;
}
const CERCA_HERRERO = 220;
// ¿El héroe ya puede hablar con el herrero? `sm`: [x, y] del herrero, si ya llegó.
export const juntoAlHerrero = (sm, { x, y }) => !!sm && Math.hypot(x - sm[0], y - sm[1]) < CERCA_HERRERO;
export const TWN = [
  'Limpia la sala',
  'La llave',
  'Resiste',
  'Rompe los obeliscos',
  'Los sellos del altar',
  'Guardianes gemelos',
  'Señor del Abismo',
];
function twGroup(h, z, cnt, ty) {
  const y0 = WH - (z + 1) * ZH;
  const cx0 = rnd(400, WW - 400),
    cy0 = rnd(y0 + 300, y0 + ZH - 300);
  for (let i = 0; i < cnt; i++) {
    const a = rnd(0, 6.3),
      d = rnd(0, 160);
    twSp(h, ty[Math.floor(Math.random() * ty.length)], cx0 + Math.cos(a) * d, cy0 + Math.sin(a) * d, z);
  }
}
function twStart(h, z) {
  const T = h.tw,
    n = h.pl.filter((P) => !P.left).length,
    y0 = WH - (z + 1) * ZH,
    c = Math.round((4 + n * 1.2) * DIF[h.df | 0].cnt * enemigosConPacto(h));
  h.w = 3 + z * 2;
  T.z = z;
  T.done = 0;
  T.t = 0;
  if (z === 0) {
    for (let g = 0; g < 3; g++) twGroup(h, z, c, ['m', 'm', 'r', 'e']);
  } else if (z === 1) {
    for (let g = 0; g < 3; g++) twGroup(h, z, c, ['m', 'e', 'b']);
    const k = twSp(h, 'k', rnd(300, WW - 300), y0 + 260, z, 1.6);
    k.key = 1;
  } else if (z === 2) {
  } else if (z === 3) {
    for (const fx of [0.32, 0.68])
      for (const fy of [0.35, 0.68]) {
        const o = twSp(h, 'O', WW * fx, y0 + ZH * fy, z, 1 + 0.15 * (n - 1));
        o.sum = rnd(1, 3);
      }
  } else if (z === 4) {
    ponerSellos(h, z);
    twGroup(h, z, c, ['e', 'h', 'm']);
  } else if (z === 5) {
    for (const fx of [0.4, 0.6]) {
      const k = twSp(h, 'k', WW * fx, y0 + ZH * 0.45, z, 2.6);
      k.twin = 1;
      k.r = MON.k.r * 1.4;
    }
    twGroup(h, z, Math.round(c * 0.6), ['m', 'e']);
  }
}
export function towerTick(h, live, dt) {
  const T = h.tw;
  if (!T) return;
  for (const m of h.mons) {
    if (m.sbk > 0) m.sbk -= dt;
  }
  const z = h.gz;
  if (z >= ZN - 1) {
    T.z = z;
    return;
  }
  if (T.z !== z) {
    if (h.t < 4.5) return;
    const y1 = WH - z * ZH;
    if (!live.some((P) => P.y < y1 - 60)) return;
    twStart(h, z);
    return;
  }
  T.t += dt;
  const al = (t) => h.mons.filter((m) => m.tz === z && m.hp > 0 && (!t || m.t === t));
  if (z === 0 && al().length === 0) T.done = 1;
  if (z === 2) {
    T.sp = (T.sp ?? 1) - dt;
    if (T.sp <= 0 && sinEnjambre(h).length < 40) {
      T.sp = 5;
      const n = h.pl.filter((P) => !P.left).length,
        P = live[Math.floor(Math.random() * live.length)];
      if (P)
        for (let i = 0; i < Math.round((3 + n) * enemigosConPacto(h)); i++) {
          const a = rnd(0, 6.3);
          twSp(
            h,
            ['m', 'm', 'r', 'e', 'h', 'k'][Math.floor(Math.random() * (T.t > 30 ? 6 : 5))],
            P.x + Math.cos(a) * 520,
            P.y + Math.sin(a) * 520,
            z,
          );
        }
    }
    if (T.t >= 60) T.done = 1;
  }
  if (z === 3) {
    for (const o of al('O')) {
      o.sum -= dt;
      if (o.sum <= 0) {
        o.sum = 7;
        if (sinEnjambre(h).length < 44) for (let i = 0; i < 2; i++) twSp(h, 'm', o.x + rnd(-70, 70), o.y + rnd(50, 90), z);
      }
    }
    if (!al('O').length) T.done = 1;
  }
  if (z === 4 && pasoSellos(h, live, dt)) T.done = 1;
  if (z === 5) {
    const tw = al().filter((m) => m.twin);
    if (tw.length === 2 && Math.hypot(tw[0].x - tw[1].x, tw[0].y - tw[1].y) < 380)
      for (const m of tw) m.hp = Math.min(m.mh, m.hp + m.mh * 0.025 * dt);
    if (!tw.length) T.done = 1;
  }
  if (T.done) {
    T.done = 0;
    h.gz = z + 1;
    T.z = -1;
    const y0 = WH - (z + 1) * ZH;
    ht(WW / 2, y0 + ZH - 200, 0, 42);
    ht(WW / 2, y0 + 80, 0, 23);
    for (const Q of h.pl)
      if (!Q.left) {
        Q.mat = Q.mat || [0, 0, 0, 0];
        Q.mat[3]++;
        ht(Q.x, Q.y - 100, 301, 37);
      }
    for (const m of al())
      if (m.t === 'O') {
        m.quiet = 1;
        m.hp = 0;
      }
    h.mons = h.mons.filter((m) => m.hp > 0);
  }
}
export function twInfo(h) {
  const T = h.tw;
  if (!T) return null;
  const z = h.gz;
  if (z >= ZN - 1) return [z, 6, 0, 0];
  if (T.z !== z) return [z, z, -1, 0];
  const al = (t) => h.mons.filter((m) => m.tz === z && m.hp > 0 && (!t || m.t === t)).length;
  return [
    z,
    z,
    z === 0
      ? al()
      : z === 2
        ? Math.max(0, Math.ceil(60 - T.t))
        : z === 3
          ? al('O')
          : z === 4
            ? sellosPuestos(h)
            : z === 5
              ? al('k')
              : 0,
    0,
  ];
}
