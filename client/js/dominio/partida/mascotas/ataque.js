import { MON } from '../../mundos/monstruos.js';
import { dmgMon, heal } from '../dano.js';
import { pstats } from '../estadisticas.js';
import { DK, setDK } from '../estado.js';
import { burnM, psnM } from '../estados-alterados.js';
import { danoBase } from '../pasivas-catalogo.js';
import { svEvt } from '../pasivas.js';

// La mascota ataca sola al enemigo más cercano a su héroe. `dano` es parte del daño base de las pasivas del «?».
export const ATAQUE = { cada: 1.8, alcance: 340, dano: 0.6, porNivel: 0.07 };
const EFECTO = {
  quema: 0.15,
  envenena: 0.2, // partes del daño base
  frena: 1.5,
  aturde: 0.5, // segundos
  acecha: 2, // veces el daño
  rayo: 3, // enemigos
  sangra: 0.006,
  protege: { parte: 0.03, dura: 3 }, // partes de la vida máxima
};
const jefe = (m) => MON[m.t].boss || m.gd > 0;
const lejos = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) - a.r;
const sePuedeAtacar = (m) => m.hp > 0 && !m.pv && !(m.fly > 0) && !(m.sub > 0) && !MON[m.t].clon;

// Lo que su golpe hace además del daño. `f` es la fuerza por nivel y `B`, el daño base.
const GOLPES = {
  quema: (m, P, S, B, f) => burnM(m, P, B * EFECTO.quema * f),
  envenena: (m, P, S, B, f) => psnM(m, P, B * EFECTO.envenena * f),
  frena: (m) => (m.slow = Math.max(m.slow || 0, EFECTO.frena)),
  aturde: (m) => {
    if (!jefe(m)) m.stun = Math.max(m.stun || 0, EFECTO.aturde);
  },
  sangra: (m, P, S, B, f) => heal(P, S.maxhp * EFECTO.sangra * f, true),
  protege(m, P, S, B, f) {
    P.tsh = Math.max(P.tsh || 0, Math.round(S.maxhp * EFECTO.protege.parte * f));
    P.bf.tsh = Math.max(P.bf.tsh || 0, EFECTO.protege.dura);
  },
};
export function pasoMascota(h, P, dt) {
  if (!P.mascota || P.dead || P.left || P.bd) return;
  P.mascotaCd = Math.max(0, (P.mascotaCd ?? ATAQUE.cada) - dt);
  if (P.mascotaCd > 0) return;
  const { M, nivel } = P.mascota,
    cerca = h.mons
      .filter((m) => sePuedeAtacar(m) && lejos(m, P) < ATAQUE.alcance)
      .sort((a, b) => lejos(a, P) - lejos(b, P))
      .slice(0, M.golpe === 'rayo' ? EFECTO.rayo : 1);
  if (!cerca.length) return;
  P.mascotaCd = ATAQUE.cada;
  const S = pstats(P),
    B = danoBase(P.lvl, S),
    f = ATAQUE.dano + ATAQUE.porNivel * (nivel - 1),
    antes = DK;
  setDK('sv'); // como las pasivas: no cuenta como básico ni como habilidad
  for (const m of cerca) {
    svEvt('aa', m.x, m.y, h.pl.indexOf(P));
    GOLPES[M.golpe]?.(m, P, S, B, f);
    dmgMon(m, B * f * (M.golpe === 'acecha' && jefe(m) ? EFECTO.acecha : 1), P, S);
  }
  setDK(antes);
}
