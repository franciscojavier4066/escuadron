import { WW } from '../comun/constantes.js';
import { clamp, rnd } from '../comun/util.js';
import { PASOS } from '../entrenamiento/pasos.js';
import { ENER, maxEn } from '../heroes/energia.js';
import { WH, gateY, mapOf } from '../mundos/mapa.js';
import { newHost } from './crear.js';
import { revive } from './dano.js';
import { pstats } from './estadisticas.js';
import { spawnMon } from './grupos.js';

const PAUSA = 1.1; // segundos que se ve «¡Bien!» antes del siguiente paso

// Partida de práctica: un jugador, sin grupos, cofres ni jefe, y sin poder perder.
export function crearEntrenamiento({ peer, s }) {
  const h = newHost([{ peer, s: { ...s, wm: [0, 0], df: 0 } }]);
  h.t = 7; // sin la entrada en nave
  h.pk = [];
  h.ch = [];
  h.mons = [];
  h.hd = 2; // sin horda
  h.prt = Infinity; // sin plantas
  h.tt = {};
  empezarPaso(h, 0);
  return h;
}
function empezarPaso(h, i) {
  const P = h.pl[0],
    paso = PASOS[i];
  h.mons = [];
  h.tt = { i, n: 0, ok: 0, t0: h.t, muertes: P.kills, pociones: (P.pot || [])[0] | 0, lugar: paso.lugar ? paso.lugar() : null };
  paso.empezar?.(h, P);
}
// Espacio que queda entre las piedras y la línea recta de (x, y) a (x2, y2).
function holgura(x, y, x2, y2, mid) {
  const dx = x2 - x,
    dy = y2 - y;
  return Math.min(
    ...mapOf(mid).map((o) => {
      const k = clamp(((o.x - x) * dx + (o.y - y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      return Math.hypot(o.x - x - dx * k, o.y - y - dy * k) - o.r;
    }),
  );
}
// Salen cerca, a la vista y sin piedras en medio: un principiante no debe tener que buscarlos.
function lugarLibre(h, P) {
  let mejor = null;
  for (let i = 0; i < 40; i++) {
    const a = rnd(0, 6.283),
      d = rnd(170, 230),
      x = clamp(P.x + Math.cos(a) * d, 60, WW - 60),
      y = clamp(P.y + Math.sin(a) * d, gateY(h.gz) + 60, WH - 60),
      lejos = Math.hypot(x - P.x, y - P.y) > 120,
      libre = (lejos ? 0 : -500) + Math.min(60, holgura(P.x, P.y, x, y, h.mid));
    if (!mejor || libre > mejor.libre) mejor = { x, y, libre };
  }
  return mejor;
}
function ponerMonstruos(h, P, paso) {
  for (let i = 0; i < paso.monstruos; i++) {
    spawnMon('r');
    const m = h.mons[h.mons.length - 1],
      { x, y } = lugarLibre(h, P);
    Object.assign(m, { x, y, dmg: paso.quietos ? 0 : m.dmg * 0.4 });
    if (paso.quietos) m.sp = 0;
  }
}
function cuidarJugador(P) {
  if (P.dead) revive(P, 0.6);
  P.hp = Math.max(P.hp, pstats(P).maxhp * 0.4);
  if (P.en < Math.max(...Object.values(ENER[P.rl].c))) P.en = maxEn(P.rl, P.lvl);
}
export function pasoEntrenamiento(h, dt) {
  const P = h.pl[0],
    e = h.tt,
    paso = PASOS[e.i];
  h.dr = h.dr.filter((d) => d.t === 'g'); // ni objetos ni «?»: distraen del paso
  P.xp = 0; // el nivel lo decide cada paso
  cuidarJugador(P);
  if (e.ok > 0) {
    e.ok -= dt;
    if (e.ok <= 0) {
      paso.terminar?.(h, P);
      empezarPaso(h, e.i + 1);
    }
    return;
  }
  paso.cadaPaso?.(h, P, e.n);
  e.n = clamp(paso.avance(h, P, e), 0, paso.meta);
  if (e.n >= paso.meta) e.ok = PAUSA;
  else if (paso.monstruos && !h.mons.length) ponerMonstruos(h, P, paso);
}
// Lo que ve la pantalla: [paso, avance, meta, x, y, cumplido]
export const infoEntrenamiento = (h) =>
  h.tt ? [h.tt.i, h.tt.n, PASOS[h.tt.i].meta, h.tt.lugar?.x ?? null, h.tt.lugar?.y ?? null, h.tt.ok > 0 ? 1 : 0] : null;
