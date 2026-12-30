import { WW } from '../comun/constantes.js';
import { clamp } from '../comun/util.js';
import { energiaMaxima, regeneracionDeEnergia } from '../heroes/energia.js';
import { CURM, WH } from '../mundos/mapa.js';
import { FOGATA, enFogata } from '../mundos/terreno/viento.js';
import { GEMLV } from '../objetos/piedras.js';
import { hostActions } from './acciones.js';
import { heal, revive } from './dano.js';
import { activarEfectos } from './efectos-objetos.js';
import { pstats } from './estadisticas.js';
import { ht, pst, setPVC } from './estado.js';
import { gastarAlCaminar } from './desgaste.js';
import { dotTick } from './estados-alterados.js';
import { pasoAgua } from './terreno/agua.js';
import { spinTick } from './habilidades/giro.js';
import { pasoLances } from './habilidades/lanzar.js';
import { pasoMascota } from './mascotas/ataque.js';
import { svTick } from './pasivas.js';
import { puertos } from './puertos.js';
import { pulsoPara } from './refuerzos/apoyo.js';
import { alUsarDestello } from './refuerzos/defensa.js';

// Lo que le pasa a cada jugador en un paso: acciones, efectos, equipo, energía y vida.
export function pasoJugador(h, P, dt) {
  const s = puertos.leerJugador(P.peer);
  if (s && s.mid === h.mid) {
    P.joined = 1;
    P.miss = 0;
    if (!P.dead && !P.bd) {
      const { x, y } = P;
      P.x = clamp(Number.isFinite(+s.x) ? +s.x : P.x, 0, WW);
      P.y = clamp(Number.isFinite(+s.y) ? +s.y : P.y, 0, WH);
      P.mira = Number.isFinite(+s.a) ? +s.a : P.mira || 0;
      gastarAlCaminar(P, x, y);
    }
    {
      const nj = s.j ? 1 : 0;
      if (nj && !P.j) {
        if (P.rs?.has('rafaga')) P.rafN = 2;
        alUsarDestello(P);
      }
      P.j = nj;
    }
    {
      const ow = P.shd;
      if (ow) ow.hp = -1;
      setPVC(P);
      pasoLances(P, dt);
      hostActions(P, s);
      setPVC(null);
      if (ow) ow.hp = Math.max(1, P.hp);
    }
  }
  svTick(P, dt, h);
  pasoMascota(h, P, dt);
  if (P.swp) spinTick(P, dt);
  else {
    P.miss += dt;
    if (P.miss > (P.joined ? 3 : 10)) {
      P.left = 1;
      P.dead = 1;
    }
  }
  for (const k in P.bf) P.bf[k] -= dt;
  P.ips = new Set((P.it || []).filter((x) => x.ps && x.lv <= P.lvl).map((x) => x.ps));
  activarEfectos(P);
  P.dset = (P.it || []).filter((x) => x.set === 'dragon' && x.lv <= P.lvl).length;
  P.hset = (P.it || []).filter((x) => x.set === 'hielo' && x.lv <= P.lvl).length;
  {
    const gana = (P.tsh || 0) - (P.ltsh || 0);
    if (gana > 0) {
      const total = gana * pulsoPara(h, P);
      P.tsh += total - gana;
      pst(P).sh += total;
    }
    P.ltsh = P.tsh || 0;
  }
  if (P.hset >= 6) {
    P.ips.add('escarcha');
    if (!P.dead) {
      P.hst = (P.hst ?? 10) - dt;
      if (P.hst <= 0) {
        P.hst = 10;
        P.tsh = Math.max(P.tsh || 0, Math.round(pstats(P).maxhp * 0.1));
        P.bf.tsh = Math.max(P.bf.tsh || 0, 4);
      }
    }
  }
  if (P.hset >= 10 && P.bf.lag > 0) P.bf.lag = 0;
  pasoAgua(h, P, dt);
  if (P.dset >= 6) P.ips.add('quemar');
  P.gs = {};
  if (P.lvl >= GEMLV) for (const x of P.it || []) if (x.g && x.lv <= P.lvl) P.gs[x.g] = (P.gs[x.g] || 0) + 1;
  if (P.ips.has('escudo') && !P.dead) {
    P.ast = (P.ast ?? 12) - dt;
    if (P.ast <= 0) {
      P.ast = 12;
      for (const Q of h.pl)
        if (!Q.dead && !Q.left && Math.hypot(Q.x - P.x, Q.y - P.y) < 300) {
          const mh = pstats(Q).maxhp;
          Q.tsh = Math.max(Q.tsh || 0, Math.round(mh * 0.1));
          Q.bf.tsh = Math.max(Q.bf.tsh || 0, 4);
        }
      ht(P.x, P.y - 44, 0, 16);
    }
  }
  if (!(P.bf.tsh > 0)) P.tsh = 0;
  const S = pstats(P);
  if (!P.dead) {
    if (h.t - P.lastHit > 4) P.sh += Math.max(8, S.maxsh * 0.15) * dt;
    P.sh = Math.min(P.sh, S.maxsh);
    const fogata = enFogata(h.mid, P.x, P.y) ? FOGATA.energia : 1;
    P.en = Math.min(energiaMaxima(P), (P.en || 0) + regeneracionDeEnergia(P, S.ren) * fogata * dt);
    if (P.hot > 0) {
      P.hot -= dt;
      heal(P, P.hotv * dt);
    }
    if (P.enf > 0) P.enf -= dt;
    if (!P.dead) dotTick(P, dt);
    P.hp = Math.min(
      S.maxhp,
      P.hp +
        S.maxhp *
          (0.005 +
            (P.rs?.has('raices') ? 0.005 : 0) +
            (h.pl.some((B) => !B.dead && !B.left && B.ips?.has('regen') && Math.hypot(B.x - P.x, B.y - P.y) < 350) ? 0.01 : 0) +
            (h.pl.some((B) => B !== P && !B.dead && !B.left && B.rs?.has('aura') && Math.hypot(B.x - P.x, B.y - P.y) < 300)
              ? 0.005
              : 0)) *
          dt,
    );
  }
}
// Los vivos se paran en el círculo del caído 5 s para revivirlo (en Enfrentamiento no se revive).
export function pasoRevivir(h, live, dt) {
  if (CURM.pvp) return;
  for (const P of h.pl) {
    if (!P.dead || P.left) continue;
    if (live.every((Q) => Math.hypot(Q.x - P.dx, Q.y - P.dy) < 130))
      P.rev += dt * (live.some((Q) => Q.rs?.has('salvador')) ? 1.3 : 1);
    else P.rev = Math.max(0, P.rev - dt * 0.5);
    if (P.rev >= 5) {
      P.x = P.dx;
      P.y = P.dy;
      revive(P, 0.4);
    }
  }
}
