import { energiaMaxima } from '../heroes/energia.js';
import { dmgPlayer } from './dano.js';
import { alRomperEscudo, lentitudEnCharco, parteDeDescarga, parteDeVeneno } from './efectos-objetos.js';
import { pstats } from './estadisticas.js';
import { H, ht, setDOTF } from './estado.js';
import { parteAislada } from './refuerzos/defensa.js';

export const psnM = (m, P, v) => {
    m.vd = Math.max(m.vn > 0 && m.vp === P ? m.vd || 0 : 0, v);
    m.vn = Math.max(m.vn || 0, 3);
    m.vp = P;
  },
  burnM = (m, P, v) => {
    m.bd = Math.max(m.burn > 0 && m.bp === P ? m.bd || 0 : 0, v);
    m.burn = 3;
    m.bp = P;
  };
export const DOTM = () => [1, 1.15, 1.3, 1.5][H.df | 0] || 1;
export function addPoison(Q, m) {
  if (Q.dead || Q.left || Q.bf.rocio > 0) return;
  const nw = !(Q.psn > 0);
  Q.vs = Math.min(3, (nw ? 0 : Q.vs || 0) + 1);
  Q.psn = 6;
  Q.vm = Math.max(nw ? 0 : Q.vm || 0, m || 1);
  if (nw || Q.vs === 3) ht(Q.x, Q.y - 50, Q.vs, 18);
}
export function addFire(Q, m) {
  if (Q.dead || Q.left || Q.bf.rocio > 0) return;
  const nw = !(Q.ft > 0);
  Q.ft = 3;
  Q.fm = Math.max(nw ? 0 : Q.fm || 0, m || 1);
  if (nw) ht(Q.x, Q.y - 56, 0, 48);
}
// Lo que dura un control sobre el jugador después de su tenacidad.
const conTenacidad = (P, t) => t * (1 - pstats(P).ten);
// Deja lento al jugador `t` segundos. El set de Hielo completo y la Marcha férrea lo evitan. `origen`: 'charco' si lo frena un charco.
export function frenar(P, t, origen) {
  if (P.hset >= 10 || P.bf.marcha > 0) return;
  if (origen === 'charco') t *= lentitudEnCharco(P);
  P.bf.lag = Math.max(P.bf.lag || 0, conTenacidad(P, t));
}
// Quita esa parte de la energía máxima.
export function descargar(P, parte) {
  P.en = Math.max(0, (P.en || 0) - energiaMaxima(P) * parte * parteDeDescarga(P) * parteAislada(P));
}
// Deja sin escudos.
export function romperEscudos(P) {
  const tenia = (P.sh || 0) + (P.tsh || 0) > 0;
  P.sh = P.tsh = 0;
  if (tenia) alRomperEscudo(P, pstats(P));
}
export function addCold(Q, m) {
  if (Q.dead || Q.left || Q.hset >= 10 || Q.bf.rocio > 0) return;
  const nw = !(Q.ct > 0);
  Q.ct = 4;
  Q.cm = Math.max(nw ? 0 : Q.cm || 0, m || 1);
  frenar(Q, 4);
  Q.ch = (Q.ch || []).filter((x) => H.t - x < 4);
  Q.ch.push(H.t);
  if (Q.ch.length >= 3 && !(Q.frz > 0)) {
    Q.frz = conTenacidad(Q, 1);
    Q.ch = [];
    ht(Q.x, Q.y - 62, 0, 49);
  } else if (nw) ht(Q.x, Q.y - 56, 0, 50);
}
export function dotTick(P, dt) {
  if (P.psn > 0) P.psn -= dt;
  else {
    P.vs = 0;
    P.psn = 0;
  }
  if (P.ft > 0) P.ft -= dt;
  if (P.ct > 0) P.ct -= dt;
  if (P.frz > 0) P.frz -= dt;
  P.dtt = (P.dtt || 0) + dt;
  if (P.dtt < 0.5) return;
  P.dtt = 0;
  const mh = pstats(P).maxhp,
    dm = DOTM(),
    a = P.psn > 0 ? mh * 0.012 * (P.vs || 1) * (P.vm || 1) * parteDeVeneno(P) * 0.5 : 0,
    b = P.ft > 0 ? mh * 0.02 * (P.fm || 1) * 0.5 : 0,
    c = P.ct > 0 ? mh * 0.008 * (P.cm || 1) * 0.5 : 0,
    d = (a + b + c) * dm;
  if (d <= 0) return;
  setDOTF(1);
  try {
    dmgPlayer(P, d, 't', 0, b >= a && b >= c ? 46 : c > a ? 47 : 19);
  } finally {
    setDOTF(0);
  }
}
export function clearDots(P) {
  P.psn = 0;
  P.vs = 0;
  P.ft = 0;
  P.ct = 0;
  P.frz = 0;
  P.ch = [];
}
