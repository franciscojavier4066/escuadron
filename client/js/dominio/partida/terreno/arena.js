import { WW } from '../../comun/constantes.js';
import { clamp, rnd } from '../../comun/util.js';
import { DIF } from '../../mundos/dificultad.js';
import { centroArena, oleadasDe } from '../../mundos/terreno/arena.js';
import { grupoDe } from '../../mundos/poblacion.js';
import { CURM, WH, pushOut } from '../../mundos/mapa.js';
import { dmgPlayer } from '../dano.js';
import { pstats } from '../estadisticas.js';
import { setDOTF } from '../estado.js';
import { spawnMon } from '../grupos.js';
import { enemigosConPacto } from '../pacto.js';
import { svEvt } from '../pasivas.js';

// Arena por oleadas: descansa → pelea (tres veces) → jefe → fin.

function salir(h, t) {
  const c = centroArena(),
    a = rnd(0, 6.283),
    d = h.cam.r * 0.85;
  spawnMon(t);
  const m = h.mons[h.mons.length - 1];
  m.x = clamp(c.x + Math.cos(a) * d, 50, WW - 50);
  m.y = clamp(c.y + Math.sin(a) * d, 50, WH - 50);
  pushOut(m, m.r, h.mid);
  m.ola = 1;
  return m;
}
function empezarOleada(h, C) {
  const n = h.pl.filter((P) => !P.left).length;
  C.ola++;
  h.w = CURM.arena.niveles[C.ola - 1];
  if (C.ola > oleadasDe(CURM.arena)) {
    C.fase = 'jefe';
    const m = salir(h, CURM.arena.jefe),
      c = centroArena();
    Object.assign(m, { x: c.x, y: c.y - 200, fin: 1 });
  } else {
    C.fase = 'pelea';
    C.cola = grupoDe(
      CURM.mon,
      C.ola - 1,
      Math.round((11 + 5 * n) * DIF[h.df | 0].cnt * enemigosConPacto(h) * (0.85 + 0.15 * C.ola)),
    );
  }
  svEvt('xo', centroArena().x, centroArena().y, C.ola, 0);
}
// Fuera del círculo, la tormenta hiere. El círculo de un caído siempre queda adentro.
function tormenta(h, C, dt) {
  const c = centroArena(),
    fuera = (x, y) => Math.hypot(x - c.x, y - c.y) - C.r;
  C.tic = (C.tic || 0) - dt;
  const toca = C.tic <= 0;
  if (toca) C.tic = 0.5;
  for (const P of h.pl) {
    if (P.left || P.bd) continue;
    if (P.dead) {
      const d = Math.hypot(P.dx - c.x, P.dy - c.y),
        max = C.r - 150;
      if (d > max) {
        P.dx = c.x + ((P.dx - c.x) / d) * max;
        P.dy = c.y + ((P.dy - c.y) / d) * max;
      }
    } else if (toca && !P.j && fuera(P.x, P.y) > 0) {
      setDOTF(1);
      try {
        dmgPlayer(P, pstats(P).maxhp * CURM.arena.dano * 0.5, 't', 0, 47);
      } finally {
        setDOTF(0);
      }
    }
  }
}
export function pasoArena(h, dt) {
  if (!CURM.arena) return;
  const A = CURM.arena,
    C = h.cam || (h.cam = { ola: 0, fase: 'descansa', t: 5.5, cola: [], r: A.radios[0] });
  if (h.ex) {
    C.fase = 'fin';
    return;
  }
  C.r = Math.max(A.radios[Math.min(oleadasDe(A), C.ola)], C.r - A.cierra * dt);
  tormenta(h, C, dt);
  if (C.fase === 'descansa') {
    C.t -= dt;
    if (C.t <= 0) empezarOleada(h, C);
  } else if (C.fase === 'pelea') {
    const vivos = h.mons.filter((m) => m.ola && m.hp > 0).length;
    // Entran de a poco: así ninguno queda fuera de los que manda la red.
    C.sale = (C.sale || 0) - dt;
    if (C.cola.length && vivos < A.juntos && C.sale <= 0) {
      salir(h, C.cola.pop());
      C.sale = 0.3;
    }
    if (!C.cola.length && !vivos) {
      C.fase = 'descansa';
      C.t = A.descanso;
    }
  }
}
export function cofreFinal(h) {
  if (!CURM.arena || Math.random() >= CURM.arena.cofre) return;
  const c = centroArena();
  h.ch.push({ id: h.id++, tr: 2, x: c.x + 230, y: c.y + 60, s: 2, p: 0, life: 0 });
}
// Lo que ve la pantalla: [oleada, monstruos que quedan, radio, 1 si es el descanso, segundos de descanso]
export const infoArena = (h) =>
  h.cam && h.cam.fase !== 'fin'
    ? [
        h.cam.ola,
        h.cam.cola.length + h.mons.filter((m) => m.ola && m.hp > 0).length,
        Math.round(h.cam.r),
        h.cam.fase === 'descansa' ? 1 : 0,
        Math.max(0, Math.ceil(h.cam.t)),
      ]
    : null;
