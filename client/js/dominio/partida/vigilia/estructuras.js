import { ESTRUCTURA, estructurasDelMapa } from '../../mundos/vigilia/defensa.js';
import { DIF } from '../../mundos/dificultad.js';
import { CURM } from '../../mundos/mapa.js';
import { MON } from '../../mundos/monstruos.js';
import { killMon } from '../dano.js';
import { svEvt } from '../pasivas.js';
import { reparaConPulso } from '../refuerzos/apoyo.js';

// El campamento y sus torres: vida, daño, reparación y disparo. `h.vg.E`, con el campamento siempre primero.
export function crearEstructuras(h) {
  const extra = h.pl.filter((P) => !P.left).length - 1,
    f = 1 + CURM.vigilia.porJugador * extra;
  return estructurasDelMapa().map((e, i) => ({ ...e, i, hp: e.hp * f, mh: e.hp * f, golpe: -99, alerta: -99, cd: 0, obra: 0 }));
}
export const enPie = (h) => h.vg.E.filter((e) => e.hp > 0);
const lejos = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function golpearEstructura(h, e, dano) {
  if (e.hp <= 0 || h.vg.fase === 'fin') return;
  e.hp = Math.max(0, e.hp - dano * ESTRUCTURA.recibe);
  e.golpe = h.t;
  if (e.hp <= 0) {
    e.obra = 0;
    svEvt('kd', e.x, e.y, e.i);
  } else if (h.t - e.alerta > ESTRUCTURA.aviso) {
    e.alerta = h.t;
    svEvt('kt', e.x, e.y, e.i);
  }
}
export function repararTodas(h, parte) {
  for (const e of enPie(h)) e.hp = Math.min(e.mh, e.hp + e.mh * parte);
}
// Los héroes que se quedan junto a una estructura la reparan mientras nadie la golpea; si cayó la torre, la levantan.
function reparar(h, e, live, dt) {
  const R = ESTRUCTURA.reparar,
    cerca = live.filter((P) => !P.dead && !P.bd && lejos(P, e) < R.cerca),
    n = Math.min(R.heroes, cerca.length) * reparaConPulso(cerca);
  e.repara = 0;
  if (!n || h.t - e.golpe < R.calma) return;
  if (e.hp > 0) {
    if (e.hp >= e.mh) return;
    e.repara = 1;
    e.hp = Math.min(e.mh, e.hp + e.mh * (e.campamento ? R.campamento : R.torre) * n * dt);
    return;
  }
  const { segundos, vuelve, libre } = ESTRUCTURA.reconstruir;
  if (h.mons.some((m) => m.asedia && m.hp > 0 && lejos(m, e) < libre)) return;
  e.repara = 1;
  e.obra += n * dt;
  if (e.obra < segundos) return;
  e.hp = e.mh * vuelve;
  svEvt('ka', e.x, e.y, e.i);
}
// Cada torre en pie dispara al que tenga más cerca. `tiro`: a quién, para dibujarlo.
function disparar(h, e, dt) {
  const D = ESTRUCTURA.disparo;
  e.cd -= dt;
  if (e.cd < D.cada - 0.3) e.tiro = 0;
  if (e.campamento || e.hp <= 0 || e.cd > 0) return;
  let cual = null,
    cerca = D.alcance;
  for (const m of h.mons)
    if (m.asedia && m.hp > 0 && !(m.fly > 0) && !(m.sub > 0) && !MON[m.t].stat && lejos(m, e) < cerca) {
      cerca = lejos(m, e);
      cual = m;
    }
  if (!cual) return;
  e.cd = D.cada;
  e.tiro = cual.id;
  cual.hp -= D.dano * (1 + 0.2 * (Math.max(1, h.w) - 1)) * DIF[h.df | 0].hp;
  if (cual.hp <= 0) killMon(cual, null);
}
// Los disparos enemigos dirigidos a una estructura (`est`) la golpean al llegar; un héroe puede atajarlos.
function recibirDisparos(h) {
  for (const p of h.ep)
    if (p.est && p.t > 0 && lejos(p, p.est) < p.est.r) {
      golpearEstructura(h, p.est, p.dmg);
      p.t = 0;
    }
}
export function pasoEstructuras(h, live, dt) {
  recibirDisparos(h);
  for (const e of h.vg.E) {
    reparar(h, e, live, dt);
    disparar(h, e, dt);
  }
}
// Tres números por estructura: vida (0-100; si cayó, avance de la obra en negativo), estado (0 · 1 bajo ataque · 2 en reparación)
// y a qué monstruo le dispara.
export const infoEstructuras = (h) =>
  h.vg.E.flatMap((e) => [
    e.hp > 0 ? Math.max(1, Math.ceil((e.hp / e.mh) * 100)) : -Math.round((e.obra / ESTRUCTURA.reconstruir.segundos) * 100) || 0,
    e.hp > 0 && h.t - e.golpe < ESTRUCTURA.bajoAtaque ? 1 : e.repara ? 2 : 0,
    e.tiro || 0,
  ]);
