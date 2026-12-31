import { HECHIZO, HECHIZOS, LUGARES } from '../hechizos/catalogo.js';
import { MON } from '../mundos/monstruos.js';
import { CURM } from '../mundos/mapa.js';
import { heal, killMon } from './dano.js';
import { pstats } from './estadisticas.js';
import { H, ht, pst } from './estado.js';
import { clearDots, frenar } from './estados-alterados.js';
import { debilitar, hacerLento } from './habilidades/control.js';
import { svEvt } from './pasivas.js';

// Lo que hacen los hechizos de D y F. El Destello no pasa por aquí: lo mueve la pantalla de cada jugador.
const ADELANTO = 2; // segundos de margen por el retraso de la red
const cerca = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) < r;
const sePuedeGolpear = (m, P) => m.hp > 0 && m.pv !== P && !(m.fly > 0) && !(m.sub > 0);

function aplastar(h, P, A) {
  const [m] = h.mons.filter((x) => !x.pv && sePuedeGolpear(x, P) && cerca(x, P, A.alcance + x.r)).sort((a, b) => b.hp - a.hp);
  if (!m) return false;
  const dano = Math.min(m.hp, A.base + A.porNivel * P.lvl);
  m.hp -= dano;
  pst(P).t += dano;
  ht(m.x, m.y - m.r, dano, 1);
  svEvt('ia', m.x, m.y, h.pl.indexOf(P));
  if (m.hp <= 0) killMon(m, P);
  return true;
}
function curacion(h, P, C) {
  const falta = (Q) => 1 - Q.hp / pstats(Q).maxhp,
    [aliado] = CURM.pvp
      ? []
      : h.pl.filter((Q) => Q !== P && !Q.dead && !Q.left && cerca(Q, P, C.alcance)).sort((a, b) => falta(b) - falta(a));
  for (const Q of [P, aliado].filter(Boolean)) {
    heal(Q, pstats(Q).maxhp * C.vida, 1);
    Q.bf.animo = C.dura;
    svEvt('ic', Q.x, Q.y, h.pl.indexOf(Q));
  }
  return true;
}
function extenuacion(h, P, E, x, y) {
  const punto = { x, y },
    lejos = (m) => Math.hypot(m.x - punto.x, m.y - punto.y),
    [m] = h.mons
      .filter((q) => !MON[q.t].stat && sePuedeGolpear(q, P) && cerca(q, P, E.alcance + q.r))
      .sort((a, b) => lejos(a) - lejos(b));
  if (!m) return false;
  if (m.pv) {
    frenar(m.pv, E.dura);
    m.pv.bf.debil = E.dura;
  } else {
    hacerLento(m, E.dura);
    debilitar(m, E.dura);
  }
  svEvt('ie', m.x, m.y, h.pl.indexOf(P));
  return true;
}
function barrera(h, P, B) {
  P.tsh = (P.tsh || 0) + Math.round(pstats(P).maxhp * B.escudo);
  P.bf.tsh = Math.max(P.bf.tsh || 0, B.dura);
  svEvt('ib', P.x, P.y, h.pl.indexOf(P));
  return true;
}
function fantasmal(h, P, F) {
  P.bf.fantasma = F.dura;
  svEvt('if', P.x, P.y, h.pl.indexOf(P));
  return true;
}
function purificacion(h, P, L) {
  clearDots(P);
  for (const k of ['lag', 'debil', 'marca', 'her', 'rota', 'cg']) P.bf[k] = 0;
  P.bf.puro = L.dura;
  ht(P.x, P.y - 50, 0, 57);
  svEvt('ip', P.x, P.y, h.pl.indexOf(P));
  return true;
}
const HACE = { aplastar, curacion, extenuacion, barrera, fantasmal, purificacion };

export function traerHechizos(P, v) {
  P.hech = LUGARES.map((_, i) => HECHIZOS[Array.isArray(v) ? v[i] : -1]?.id || '');
  if (P.hech[0] === P.hech[1]) P.hech[1] = '';
  P.hechT = {}; // cuándo usó cada uno
}
// `k`: la tecla, d o f. (x, y): a dónde apunta. Sin enemigo cerca no se gasta.
export function usarHechizo(P, k, x, y) {
  const A = HECHIZO[P.hech?.[LUGARES.indexOf(k)]];
  if (!A || !HACE[A.id] || P.dead || P.left || P.bd) return false;
  if (H.t - (P.hechT[A.id] ?? -999) < A.cd - ADELANTO) return false;
  if (!HACE[A.id](H, P, A, x, y)) return false;
  P.hechT[A.id] = H.t;
  return true;
}
