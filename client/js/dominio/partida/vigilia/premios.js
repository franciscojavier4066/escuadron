import { DIF } from '../../mundos/dificultad.js';
import { METEORITOS } from '../../mundos/meteoritos.js';
import { MON } from '../../mundos/monstruos.js';
import { PERSISTENTE } from '../../mundos/vigilia/defensa.js';
import { UPK } from '../../objetos/cofres.js';
import { dropAt, itemCode, trimDr } from '../botin.js';
import { ht } from '../estado.js';
import { svDrop, svLibres, svPara } from '../pasivas.js';
import { repararTodas } from './estructuras.js';

// Lo que dan los jefes y meteoritos de una oleada. Llegan muchos, así que cada uno da menos que en su propio mundo
// y no cuenta para los logros ni para los materiales de su jefe; el premio grande es el del mapa.
export const PREMIOS = ['pasiva', 'objeto', 'reparacion'];

export function botinDeOleada(h, m) {
  const D = MON[m.t];
  if (D.meteo) return; // el premio de la roca lo da `premiarRoca`
  if (Math.random() < (D.guardian ? 0.5 : 0.35)) svDrop(m);
  if (D.guardian) return;
  dropAt(h, 'g', Math.round((40 + h.w * 4) * DIF[h.df | 0].gold), m.x, m.y, 34);
  dropAt(h, UPK[Math.floor(Math.random() * UPK.length)], undefined, m.x, m.y, 34);
  if (Math.random() < 0.2) dropAt(h, 'i', itemCode(true), m.x, m.y, 34);
  trimDr();
}
// Al romper la roca: una pasiva «?» para cada quien, un objeto, o reparación y oro. Devuelve cuál tocó (índice en PREMIOS).
export function premiarRoca(h, M, azar = Math.random()) {
  const { premios, repara, oro } = PERSISTENTE,
    equipo = h.pl.filter((P) => !P.left);
  if (azar < premios.pasiva && equipo.some((P) => svLibres(P).length)) {
    for (const P of equipo) svPara(P, M.x, M.y);
    return 0;
  }
  if (azar < premios.pasiva + premios.objeto) {
    dropAt(h, 'i', itemCode(true, { mundo: METEORITOS[M.tipo].id }), M.x, M.y, 34);
    trimDr();
    return 1;
  }
  repararTodas(h, repara);
  for (const P of equipo) {
    const n = Math.round(oro * DIF[h.df | 0].gold);
    P.gold += n;
    ht(P.x, P.y - 40, n, 5);
  }
  return 2;
}
