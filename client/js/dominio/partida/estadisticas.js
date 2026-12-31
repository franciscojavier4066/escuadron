import { clamp } from '../comun/util.js';
import { ROLES } from '../heroes/heroes.js';
import { KITS } from '../heroes/kits/index.js';
import { HECHIZO } from '../hechizos/catalogo.js';
import { porPuntos } from '../heroes/puntos.js';
import { SELLO } from '../mundos/robo.js';
import { ITEM } from '../objetos/catalogo.js';
import { MEJORA } from '../objetos/cofres.js';
import { REGENERA_PIEDRA } from '../objetos/regeneracion.js';
import { ataqueDeVoltaje, pasoDeCiclon } from './efectos-objetos.js';
import { valorDe } from './refuerzos/catalogo.js';
import { pasoDeBrisa, recargaDeBrisa, tenacidadFirme } from './refuerzos/defensa.js';

const TOPE_TENACIDAD = 0.8;
// Lo que suma o quita el equipo al caminar. Con la Marcha férrea, el peso no cuenta.
function paso(P, equipo) {
  const { marcha, rocio } = P.bf;
  return (marcha > 0 ? Math.max(0, equipo) + KITS.tanque.e.velocidad : equipo) + (rocio > 0 ? KITS.soporte.e.velocidad : 0);
}
// Fantasmal y Curación aceleran por encima del tope del equipo.
const pasoDeHechizo = ({ bf }) =>
  (bf.fantasma > 0 ? HECHIZO.fantasmal.velocidad : 0) + (bf.animo > 0 ? HECHIZO.curacion.velocidad : 0);
export function pstats(P) {
  const R = ROLES[P.rl],
    l = P.lvl,
    act = (P.it || P.lo.map((id) => ({ lv: ITEM[id].lv, s: ITEM[id].s }))).filter((x) => x.lv <= l).map((x) => x.s),
    sum = (k) => act.reduce((a, s) => a + (s[k] || 0), (P.bonoReliquia?.[k] || 0) + (P.bonoMascota?.[k] || 0)),
    tk = P.bf.taunt > 0 ? 30 : 0,
    pa = P.pa || [0, 0, 0, 0, 0, 0],
    rs = P.rs || new Set(),
    fr = P.fr || {},
    h = (x) => (rs.has(x) ? 1 : 0);
  const maxhp = Math.round(
      (P.dset >= 3 ? 1.1 : 1) *
        (1 + 0.08 * ((P.gs || {}).vi || 0)) *
        (R.hp + porPuntos(P, 'vida') + R.hpL * (l - 1) + P.up.h * MEJORA.h + sum('hp') + 40 * (fr.vida || 0)) *
        (1 + 0.06 * h('vital')),
    ),
    low = P.hp < maxhp * 0.3 ? 25 * h('ultimo') : 0,
    mf = P.rl === 'kael' ? clamp(1 - P.hp / maxhp, 0, 1) : 0;
  return {
    maxhp,
    atk:
      (R.atk + porPuntos(P, 'ataque') + R.atkL * (l - 1) + sum('atk')) *
      (1 + sum('dmg') + 0.15 * pa[0] + 0.06 * h('brutal') + 0.03 * (fr.fza || 0)) *
      (1 + 0.3 * mf) *
      (1 + 0.08 * ((P.gs || {}).fu || 0)) *
      (P.dset >= 3 ? 1.1 : 1),
    ar:
      (R.ar + porPuntos(P, 'armadura') + 4 * (l - 1) + P.up.a * MEJORA.a + sum('ar') + tk + 15 * pa[4] + 8 * h('gruesa') + low) *
      (P.hset >= 3 ? 1.12 : 1),
    mr:
      (R.mr + porPuntos(P, 'resistencia') + 4 * (l - 1) + P.up.m * MEJORA.m + sum('mr') + tk + 15 * pa[4] + 8 * h('velo') + low) *
      (P.hset >= 3 ? 1.12 : 1),
    crit: Math.min(1, R.crit + porPuntos(P, 'critico') + P.up.c * MEJORA.c + sum('crit') + 0.06 * h('agudo')),
    maxsh: P.up.s * MEJORA.s + sum('sh') + 60 * h('coraza') + (P.rl === 'gorrak' ? Math.round(maxhp * 0.12) : 0),
    cdr: Math.min(0.9, sum('cdr') + (P.hset >= 3 ? 0.1 : 0) + 0.1 * pa[3] + 0.06 * h('fluido')),
    ls: sum('ls') + (P.dset >= 6 ? 0.08 : 0) + 0.08 * pa[2] + 0.05 * h('sed') + 0.1 * mf + (P.bf.sello > 0 ? SELLO.robo : 0),
    jump: Math.min(0.6, sum('jump') + 0.25 * h('salto') + 0.1 * h('brisa') + recargaDeBrisa(P)),
    ap: sum('ap') * (1 + sum('dmg')),
    mpen: sum('mpen'),
    apen: sum('apen'),
    ms: Math.min(0.5, paso(P, sum('ms')) + porPuntos(P, 'velocidad') + pasoDeCiclon(P) + pasoDeBrisa(P)) + pasoDeHechizo(P),
    as: sum('as') + ataqueDeVoltaje(P) + valorDe(P, 'cadencia', 'ataque'),
    ten: Math.min(
      TOPE_TENACIDAD,
      sum('ten') +
        tenacidadFirme(P) +
        (P.bf.est > 0 ? KITS.luchador.w.tenacidad : 0) +
        (P.bf.puro > 0 ? HECHIZO.purificacion.tenacidad : 0),
    ),
    ren: sum('ren') + porPuntos(P, 'regeneracion') + REGENERA_PIEDRA * (P.gs?.en || 0),
  };
}
