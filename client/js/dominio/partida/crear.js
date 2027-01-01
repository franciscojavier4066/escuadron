import { WW } from '../comun/constantes.js';
import { clamp } from '../comun/util.js';
import { energiaMaxima } from '../heroes/energia.js';
import { CLS, ROLES } from '../heroes/heroes.js';
import { CURM, WH, ZN, inicioDelMapa, setMap, setMapGuarida } from '../mundos/mapa.js';
import { ITEM } from '../objetos/catalogo.js';
import { mkIt } from '../objetos/equipo.js';
import { normRu, runeSet } from '../objetos/runas.js';
import { leerPuntosDeMision } from '../perfil/nivel.js';
import { bagGive, spawnChests } from './botin.js';
import { pvSpots } from './enfrentamiento.js';
import { pstats } from './estadisticas.js';
import { H } from './estado.js';
import { makePacks } from './grupos.js';
import { traerHechizos } from './hechizos.js';
import { ponerAlimento } from './mascotas/botin.js';
import { traerMascota } from './mascotas/traer.js';
import { sortearMeteorito } from './meteorito.js';
import { sembrar } from './peste/semilla.js';
import { empezarConPasivas } from './pasivas.js';
import { ponerPlantas } from './plantas.js';
import { puertos } from './puertos.js';
import { ponerReliquia } from './reliquia.js';
import { snap } from './resumen.js';
import { ponerReloj } from './tiempo.js';
import { ponerVigilia } from './vigilia/vigilia.js';

export function newHost(R) {
  {
    const wm = Array.isArray(R[0]?.s.wm) ? R[0].s.wm : [0, 0];
    setMap(wm[0] | 0, wm[1] | 0);
  }
  const inicio = inicioDelMapa();
  const pl = R.map((r, i) => {
    const P = {
      peer: r.peer,
      nm: String(r.s.nm || 'Piloto').slice(0, 16),
      rl: r.s.rl,
      lo: (Array.isArray(r.s.lo) ? r.s.lo : []).filter((id) => ITEM[id]).slice(0, 10),
      lq: Array.isArray(r.s.lq) ? r.s.lq : [],
      lg: Array.isArray(r.s.lg) ? r.s.lg : [],
      lvl: 1,
      xp: 0,
      hp: 0,
      sh: 0,
      tsh: 0,
      dead: 0,
      dx: 0,
      dy: 0,
      rev: 0,
      gold: 0,
      found: [],
      kills: 0,
      mat: [0, 0, 0, 0],
      dg: {},
      up: { c: 0, h: 0, s: 0, a: 0, m: 0 },
      pa: [0, 0, 0, 0, 0, 0],
      bf: {},
      seq: 0,
      cd: {},
      lastHit: -9,
      ...inicio,
      j: 0,
      left: 0,
      miss: 0,
      joined: 0,
    };
    P.ru = normRu(r.s.ru);
    const RS = runeSet(P.ru);
    P.rs = RS.s;
    P.fr = RS.f;
    mkIt(P);
    P.ips = new Set();
    P.pts = leerPuntosDeMision(r.s.pts);
    empezarConPasivas(P, r.s.pas);
    traerMascota(P, r.s.msc);
    traerHechizos(P, r.s.hch);
    P.hp = pstats(P).maxhp;
    P.en = energiaMaxima(P);
    return P;
  });
  const df = clamp((R[0] && R[0].s.df) | 0, 0, 3);
  const h = {
    df,
    mid: 'm' + Date.now().toString(36) + Math.floor(Math.random() * 1e4),
    st: 'play',
    w: 0,
    t: 0,
    nx: 4,
    q: [],
    qt: 0,
    pl,
    mons: [],
    ep: [],
    dr: [],
    aw: [],
    ht: [],
    ch: [],
    id: 1,
    win: 0,
  };
  h.gz = 0;
  h.wt = 0;
  h.wd = CURM.w;
  h.mp = CURM.m;
  h.mm = CURM.fza[0];
  h.mmd = CURM.fza[1];
  h.dup = dupInfo(pl.filter((P) => !P.left).map((P) => P.rl)).n;
  h.mm *= 1 + DUPHP * h.dup;
  h.mmd *= 1 + DUPDM * h.dup;
  h.ex = null;
  if (CURM.pvp) {
    h.gz = ZN - 1;
    const sp = pvSpots();
    pl.forEach((P, i) => {
      P.x = sp[i % 5][0];
      P.y = sp[i % 5][1];
    });
  }
  ponerVigilia(h);
  if (!CURM.arena) spawnChests(h);
  sembrar(h);
  ponerReliquia(h);
  ponerPlantas(h);
  ponerAlimento(h);
  makePacks(h);
  h.meteo = sortearMeteorito();
  ponerReloj(h);
  return h;
}
// héroes repetidos (pedido de Francisco): cada copia extra del mismo héroe hace a los monstruos más fuertes
export const DUPHP = 0.2,
  DUPDM = 0.12;
export function dupInfo(rls) {
  const c = {};
  for (const r of rls)
    if (ROLES[r]) {
      const k = CLS(r);
      c[k] = (c[k] || 0) + 1;
    }
  const ids = Object.keys(c).filter((r) => c[r] > 1);
  return {
    n: ids.reduce((a, r) => a + c[r] - 1, 0),
    txt: ids
      .map(
        (r) =>
          c[r] +
          ' ' +
          (ROLES[r].n === 'Luchador' ? 'luchadores' : ROLES[r].n === 'Tirador' ? 'tiradores' : ROLES[r].n.toLowerCase() + 's'),
      )
      .join(', '),
  };
}
// Lo que dejan los peligros y los jefes del mapa anterior.
const DEL_MAPA = ['charcos', 'vacios', 'nidos', 'altares', 'ataudes', 'emboscadas', 'golems', 'fisuras', 'ls', 'jaula'];
// Por el portal: otro mapa, misma partida.
export function entrarGuarida(h) {
  for (const d of h.dr) if (d.t === 'i') bagGive(h, d);
  const pm = h.mid;
  setMapGuarida();
  h.mid = pm + 'c';
  h.pm = pm;
  h.cat = 1;
  h.meteo = null;
  h.semillas = null;
  for (const k of DEL_MAPA) h[k] = null; // cada regla lo vuelve a crear si su mapa lo lleva
  h.gz = 0;
  h.ex = null;
  h.pt = null;
  h.mons = [];
  h.ep = [];
  h.aw = [];
  h.dr = [];
  h.ch = [];
  ponerPlantas(h);
  h.alimento = [];
  h.w = 11;
  h.t = Math.max(h.t, 7);
  ponerReloj(h);
  h.pl.forEach((P, i) => {
    if (P.left) return;
    const a = (i / Math.max(1, h.pl.length)) * 6.283;
    P.x = WW / 2 + Math.cos(a) * 90;
    P.y = WH - 260 + Math.sin(a) * 90;
    P.bd = 0;
    P.yaBajo = 0;
    if (P.dead) {
      P.dead = 0;
    }
    P.hp = pstats(P).maxhp;
    P.en = energiaMaxima(P);
    P.psn = 0;
    P.bf = {};
  });
  makePacks(h);
  puertos.publicar(snap());
}
export function endHost(win) {
  if (!H || H.st !== 'play') return;
  H.st = 'over';
  H.win = win;
  puertos.publicar(snap());
}
