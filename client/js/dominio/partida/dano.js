import { WW } from '../comun/constantes.js';
import { clamp, rnd } from '../comun/util.js';
import { energiaMaxima } from '../heroes/energia.js';
import { RKI } from '../heroes/habilidades.js';
import { CLS } from '../heroes/heroes.js';
import { KITS } from '../heroes/kits/index.js';
import { giveXp } from '../heroes/niveles.js';
import { DIF } from '../mundos/dificultad.js';
import { CURM, WH, ZN } from '../mundos/mapa.js';
import { conCritico, probCritico } from '../mundos/criticos.js';
import { MON } from '../mundos/monstruos.js';
import { icode } from '../objetos/calidad.js';
import { DSET, HSET, ITEMS } from '../objetos/catalogo.js';
import { UPK } from '../objetos/cofres.js';
import { relojInicial } from './abordar.js';
import { dropAt, itemCode, trimDr } from './botin.js';
import { gastar } from './desgaste.js';
import {
  alAcertarBasico,
  alEsquivar,
  alRecibirCritico,
  alRecibirGolpe,
  parteDeGolpe,
  parteDeVerdadero,
  extraEnCharco,
  poderDePocion,
} from './efectos-objetos.js';
import { pvHit } from './enfrentamiento.js';
import { HERIDA, ROTURA, falla, parteDebil } from './habilidades/control.js';
import { absorberEnDomo, bloquearConCorteza, devolverConVelo, repartirVinculo } from './habilidades/defensas.js';
import { pstats } from './estadisticas.js';
import { DK, DOTF, FC, H, PVC, ht, pst, setDK } from './estado.js';
import { addPoison, clearDots } from './estados-alterados.js';
import { orilla } from './terreno/agua.js';
import { botinMapa } from './botin-mapa.js';
import { explotaClon } from './glaciar/enemigos.js';
import { alGolpearHeroe } from './carmesi/robo.js';
import { alCaerDeHorda } from './hordas.js';
import { alMorirJefe } from './jefes-mundos.js';
import { botinGuardian } from './meteorito-botin.js';
import { svDrop } from './pasivas.js';
import { botinConPacto, danoConPacto } from './pacto.js';
import { PROB_PASIVA, PROB_PASIVA_SUBJEFE } from './pasivas-catalogo.js';
import { darPiedras } from './piedras.js';
import { manaAlEliminar, pulsoPara } from './refuerzos/apoyo.js';
import { corazaDeReserva, parteResidual } from './refuerzos/defensa.js';
import { filoContra } from './refuerzos/golpes.js';
import { soltar } from './suelo.js';
import { botinDeOleada } from './vigilia/premios.js';

export function usePot(P, i) {
  const S = pstats(P),
    f = poderDePocion(P);
  if (i === 0) {
    clearDots(P);
    P.hot = 4;
    P.hotv = S.maxhp * 0.1 * f;
  } else if (i === 1) {
    P.enf = 1.2;
    const me2 = energiaMaxima(P);
    if (me2 > 0) P.en = Math.min(me2, (P.en || 0) + me2 * 0.5 * f);
    else heal(P, S.maxhp * 0.2 * f, 1);
  } else P.bf.pot = 12 * f;
  ht(P.x, P.y - 46, i, 20);
}
export function heal(Q, amt, show) {
  if (Q.dead || Q.left) return;
  if (CURM.pvp && PVC && Q !== PVC) return;
  const S = pstats(Q),
    h = Math.min(amt * pulsoPara(H, Q), S.maxhp - Q.hp);
  if (h > 0) {
    Q.hp += h;
    pst(Q).hl += h;
    if (show && h >= 5) ht(Q.x, Q.y - 26, h, 2);
  }
  repartirVinculo(Q, amt, show);
}
export function revive(Q, f) {
  Q.dead = 0;
  Q.rev = 0;
  Q.cae = 0;
  Q.hp = pstats(Q).maxhp * Math.min(1, f + (Q.rs?.has('aliento') ? 0.3 : 0));
  Q.bf = { inv: 2 };
  ht(Q.x, Q.y - 34, 0, 8);
}
export function dmgMon(m, amt, P, S) {
  if (m.hp <= 0 || m.fly > 0 || m.sub > 0) return;
  if (m.t === 'k') {
    if (m.stun > 0) m.sbk = 4;
    if (!(m.sbk > 0)) amt *= 0.5;
  }
  if (MON[m.t].fly) m.flee = 0.7;
  if (P && P.rk && RKI[DK] != null) {
    const r = P.rk[RKI[DK]];
    if (r > 1) amt *= DK === 'r' ? 1 + 0.3 * (r - 1) : 1 + 0.12 * (r - 1);
  }
  if (P && P.rs) {
    const rs = P.rs,
      hf = m.hp / m.mh,
      d = Math.hypot(m.x - P.x, m.y - P.y);
    let f = 1;
    if (rs.has('remate') && hf < 0.35) f += 0.15;
    if (rs.has('primer') && hf >= 0.999) f += 0.2;
    if (rs.has('verdugo') && (MON[m.t].boss || m.gd > 0)) f += 0.12;
    if (DK !== 'b' && rs.has('poder')) f += 0.1;
    if (DK === 'r' && rs.has('ultimate')) f += 0.2;
    if (rs.has('lejano') && d > 250) f += 0.12;
    if (rs.has('cercano') && d < 150) f += 0.1;
    amt *= f;
  }
  if (P && H.pl.some((B) => !B.dead && !B.left && B.ips?.has('estandarte') && Math.hypot(B.x - P.x, B.y - P.y) < 350))
    amt *= 1.08;
  if (P?.bf.est > 0) amt *= 1 + KITS.luchador.w.dano;
  if (m.her > 0) amt *= HERIDA;
  if (m.rota > 0 && P && !['soporte', 'mago'].includes(CLS(P.rl))) amt *= ROTURA;
  if (P) amt *= extraEnCharco(P, m) * filoContra(P, m);
  if (m.pv) {
    pvHit(m, amt, P, S);
    if (P && DK === 'b') alAcertarBasico(P, m, S);
    return;
  }
  if (P && DK === 'b' && P.ips) {
    if (P.ips.has('quemar')) {
      m.burn = 3;
      m.bd = S.atk * 0.15;
      m.bp = P;
    }
    if (P.ips.has('escarcha')) m.slow = Math.max(m.slow, 1);
  }
  if (P && P.rl === 'mago' && DK !== 'b' && DK !== 'rf') {
    m.burn = 3;
    m.bd = Math.max(m.burn > 0 && m.bp === P ? m.bd || 0 : 0, (S.atk + (S.ap || 0)) * 0.15);
    m.bp = P;
  }
  if (P && DK === 'b' && P.gs && P.gs.ve) {
    m.vn = 4;
    m.vd = S.atk * 0.12 * P.gs.ve;
    m.vp = P;
  }
  if (P && DK === 'b') alAcertarBasico(P, m, S);
  if (P && P.rl === 'sable') amt *= 1 + Math.min(0.5, (Math.hypot(m.x - P.x, m.y - P.y) / 760) * 0.5);
  if (P && S && DK !== 'rf') {
    const mg = CLS(P.rl) === 'soporte' || CLS(P.rl) === 'mago',
      res = (MON[m.t].boss || m.gd > 0 ? 50 : 25) + 10 * (H.df | 0),
      pen = (mg ? S.mpen : S.apen) || 0;
    if (pen > 0) amt *= (100 + res) / (100 + Math.max(0, res - pen));
  }
  const cr = FC || Math.random() < S.crit;
  amt = Math.round(amt * (cr ? 1.75 : 1));
  // Escudo de escarcha del Tejedor de Hielo.
  if (m.esc > 0) {
    const u = Math.min(m.esc, amt);
    m.esc -= u;
    amt -= u;
    if (!amt) {
      ht(m.x + rnd(-8, 8), m.y - m.r, u, 53);
      return;
    }
  }
  m.hp -= amt;
  if (P) pst(P)[DK === 'rf' ? 't' : CLS(P.rl) === 'soporte' || CLS(P.rl) === 'mago' ? 'm' : 'f'] += amt;
  ht(m.x + rnd(-8, 8), m.y - m.r, amt, cr ? 1 : 0);
  // Del enjambre no se roba vida: con tantos monstruos, serían una fuente de curación sin fin.
  const cura = P && !MON[m.t].enjambre;
  if (S.ls && cura) heal(P, amt * S.ls, false);
  if (cura && DK !== 'b' && P.rs?.has('sifon')) heal(P, amt * 0.04, false);
  if (m.hp <= 0) killMon(m, P);
}
export function killMon(m, P) {
  m.hp = 0;
  if (MON[m.t].clon) {
    explotaClon(H, m);
    return;
  }
  if (m.zb != null && H.gz <= m.zb) {
    H.gz = m.zb + 1;
    ht(m.x, m.y - 80, 0, 23);
  }
  if (m.fin && !H.ex) {
    H.ex = { x: WW / 2, y: clamp(m.y - 120, 250, WH - 500), t: relojInicial(CURM.tower), go: 0 };
    ht(m.x, m.y - 80, 0, 24);
    if (m.t === 'J' && (H.df | 0) >= 1 && !CURM.drag) {
      H.pt = { x: clamp(WW / 2 + 460, 200, WW - 200), y: H.ex.y + 160 };
      H.ex.pt = 1;
      ht(H.pt.x, H.pt.y - 90, 0, 28);
    }
  }
  const D = MON[m.t],
    xp = Math.round(D.xp * (1 + 0.08 * (H.w - 1)) * Math.max(1.5, 5 / ZN));
  // Los de la furia final y los que llama un meteorito persistente no dan nada: si no, convendría pasarse del tiempo.
  if (m.furia || m.sinBotin) {
    if (P) P.kills++;
    alMorirJefe(H, m);
    return;
  }
  for (const Q of H.pl) if (!Q.left && (!CURM.pvp || Q === P)) giveXp(Q, Q === P ? xp * 1.3 : xp);
  if (P) P.kills++;
  manaAlEliminar(P, m);
  if (m.oleada && (D.boss || D.meteo)) {
    alMorirJefe(H, m);
    botinDeOleada(H, m);
    return;
  }
  {
    const c =
      m.zb != null
        ? 's'
        : m.t === 'J' || m.t === 'D' || m.t === 'Y' || m.t === 'A'
          ? m.t
          : m.fin && m.t === 'S'
            ? 'F'
            : m.fin && D.mundo
              ? D.logro || 's'
              : '';
    if (c)
      for (const Q of H.pl)
        if (!Q.left) {
          Q.bk = Q.bk || {};
          Q.bk[c] = (Q.bk[c] || 0) + 1;
        }
  }
  if (P && P.rs) {
    if (P.rs.has('festin') && !D.enjambre) heal(P, pstats(P).maxhp * 0.03, false);
    if (P.rs.has('frenesi')) P.bf.fren = 3;
  }
  if (D.enjambre) alCaerDeHorda(H, m);
  if (D.meteo || D.enjambre) return;
  alMorirJefe(H, m);
  if (D.guardian) {
    botinGuardian(H, m);
    return;
  }
  const drop = (t, v) => dropAt(H, t, v, m.x, m.y, 34);
  if (!m.pv && !m.quiet && Math.random() < (m.zb != null ? PROB_PASIVA_SUBJEFE : PROB_PASIVA)) svDrop(m);
  if (m.t === 'Y') {
    const np = [1, 2, 3, 4][H.df | 0] || 1;
    H.pl.forEach((Q, qi) => {
      if (Q.left) return;
      Q.pie = (Q.pie || 0) + np;
      ht(Q.x, Q.y - 60, np, 35);
      if ((H.df | 0) >= 1 && Math.random() < 0.1) {
        const id = HSET[Math.floor(Math.random() * HSET.length)];
        const a = qi * 1.3;
        soltar(H, {
          id: H.id++,
          t: 'i',
          v: icode(
            ITEMS.findIndex((it) => it.id === id),
            0,
            0,
          ),
          x: clamp(m.x + Math.cos(a) * 90, 20, WW - 20),
          y: clamp(m.y + Math.sin(a) * 90, 20, WH - 20),
          life: 75,
          o: qi,
        });
      }
    });
  }
  {
    const gm = (i, n) => {
        if (n > 0)
          for (const Q of H.pl)
            if (!Q.left) {
              Q.mat = Q.mat || [0, 0, 0, 0];
              Q.mat[i] += n;
              ht(Q.x, Q.y - 100, i * 100 + n, 37);
            }
      },
      df = H.df | 0;
    if (m.t === 'J') gm(0, [2, 3, 4, 5][df]);
    else if (m.t === 'Y') gm(1, [1, 2, 3, 4][df]);
    else if (m.t === 'D') gm(2, [1, 1, 2, 3][df]);
    else if (m.t === 'A') gm(3, [3, 4, 6, 8][df]);
    else if (D.mat) gm(D.mat[0], D.mat[1][df]);
    else if (D.boss && D.mundo) {
      if (m.fin || Math.random() < 0.5) gm(0, 1);
    } else if (m.t === 'S' && !CURM.tower) {
      if (m.fin) gm(CURM.ice ? 1 : 0, 1);
      else if (Math.random() < (CURM.ice ? 0.3 : 0.5)) gm(CURM.ice ? 1 : 0, 1);
    }
    if (m.t === 'm' && !m.quiet) H.aw.push({ x: m.x, y: m.y, r: 75, t: 0.45, m: 0.45, dmg: m.dmg * 1.6, el: 0, por: m });
    if (m.key && H.tw && H.tw.z === m.tz) {
      H.tw.done = 1;
      ht(m.x, m.y - 60, 0, 38);
    }
    if (m.t === 'A' && H.ex) {
      H.sm = { x: clamp(WW / 2 - 420, 200, WW - 200), y: clamp(H.ex.y + 140, 200, WH - 200) };
      ht(H.sm.x, H.sm.y - 90, 0, 41);
    }
  }
  if (m.t === 'D') {
    const ne = [0, 2, 3, 4][H.df | 0] || 2;
    H.pl.forEach((Q, qi) => {
      if (Q.left) return;
      Q.esc = (Q.esc || 0) + ne;
      ht(Q.x, Q.y - 60, ne, 32);
      if (Math.random() < 0.1) {
        const id = DSET[Math.floor(Math.random() * DSET.length)];
        const a = qi * 1.3;
        soltar(H, {
          id: H.id++,
          t: 'i',
          v: icode(
            ITEMS.findIndex((it) => it.id === id),
            0,
            0,
          ),
          x: clamp(m.x + Math.cos(a) * 90, 20, WW - 20),
          y: clamp(m.y + Math.sin(a) * 90, 20, WH - 20),
          life: 75,
          o: qi,
        });
      }
    });
  }
  darPiedras(H, m);
  if (m.fin) botinMapa(H);
  if (D.boss) {
    drop('g', Math.round((120 + H.w * 10) * DIF[H.df | 0].gold));
    drop('i', itemCode(true, { tiros: m.fin ? CURM.tiros : 1 }));
    drop(UPK[Math.floor(Math.random() * 5)]);
    drop(UPK[Math.floor(Math.random() * 5)]);
  } else {
    if (Math.random() < 0.55) drop('g', Math.round((rnd(3, 7) + H.w * 0.8) * DIF[H.df | 0].gold));
    if (Math.random() < 0.1) drop(UPK[Math.floor(Math.random() * 5)]);
    if (Math.random() < (D.xp > 25 ? 0.025 : 0.012) * DIF[H.df | 0].drop * botinConPacto(H)) drop('i', itemCode(false));
  }
  trimDr();
}
// `golpe`: de qué monstruo viene ({ de, vamp, marca }), si viene de uno. `por`, en lugar de `de`, solo dice quién pega:
// puede ser crítico, pero no roba vida ni recibe el reflejo. Sin `golpe`, el daño es del terreno o de otro jugador.
export function dmgPlayer(Q, amt, type, el, pk, fp, golpe) {
  if (Q.dead || Q.left || Q.bd || Q.bf.inv > 0) return;
  if (Q.j && !DOTF) {
    alEsquivar(Q);
    return;
  }
  if (!DOTF && falla(golpe?.de || golpe?.por)) {
    ht(Q.x, Q.y - 30, 0, 15);
    return;
  }
  if (DOTF) amt *= parteResidual(Q);
  else if (golpe?.de || golpe?.por) amt *= danoConPacto(H) * parteDebil((golpe.de || golpe.por).debil);
  const S = pstats(Q),
    def = type === 't' ? 0 : type === 'm' ? S.mr : S.ar;
  {
    const tr = el && type !== 't' ? amt * 0.25 : 0,
      // Lo verdadero que llega de golpe; veneno, fuego e hielo aparte.
      fv = DOTF ? 1 : parteDeVerdadero(Q);
    amt = (((amt - tr) * 100) / (100 + Math.max(0, def))) * (type === 't' ? fv : 1) + tr * fv;
  }
  if (!DOTF && Q.rl === 'tanque' && !(Q.egc > H.t)) {
    amt *= 0.5;
    Q.egc = H.t + 10;
  }
  if (Q.rs?.has('muro')) amt *= 0.94;
  if (!DOTF) amt *= parteDeGolpe(Q);
  if (!DOTF && Q.rs?.has('esquiva') && Math.random() < 0.08) {
    ht(Q.x, Q.y - 30, 0, 15);
    alEsquivar(Q);
    return;
  }
  const cr = !DOTF && Math.random() < probCritico(golpe?.de || golpe?.por);
  if (cr) {
    amt = conCritico(amt, S.maxhp);
    alRecibirCritico(Q, S);
  }
  if (!DOTF) {
    if (bloquearConCorteza(Q, amt, S.maxhp)) return;
    amt = absorberEnDomo(Q, amt);
    if (!(amt > 0)) return;
  }
  amt = Math.round(amt);
  const escudo = (Q.tsh || 0) + (Q.sh || 0);
  let a = amt;
  if (Q.tsh > 0) {
    const u = Math.min(Q.tsh, a);
    Q.tsh -= u;
    a -= u;
  }
  if (Q.sh > 0) {
    const u = Math.min(Q.sh, a);
    Q.sh -= u;
    a -= u;
  }
  const perdio = Math.min(a, Q.hp);
  Q.hp -= a;
  pst(Q).dt += amt;
  gastar(Q, 'golpe', amt / S.maxhp);
  alRecibirGolpe(Q, S, escudo, !DOTF);
  corazaDeReserva(Q, S);
  if (golpe?.de) alGolpearHeroe(H, golpe, Q, S, { recibio: amt, perdio, fisico: type === 'f' });
  devolverConVelo(Q, perdio);
  if (!DOTF && Q.gs && Q.gs.rf && amt > 0) {
    let bm = null,
      bd = 340;
    for (const m of H.mons)
      if (m.hp > 0) {
        const d = Math.hypot(m.x - Q.x, m.y - Q.y);
        if (d < bd) {
          bd = d;
          bm = m;
        }
      }
    if (bm) {
      const DK0 = DK;
      setDK('rf');
      dmgMon(bm, amt * 0.15 * Q.gs.rf, Q, S);
      setDK(DK0);
    }
  }
  Q.lastHit = H.t;
  ht(Q.x + rnd(-6, 6), Q.y - 22, amt, cr ? 17 : pk > 1 ? pk : pk ? 19 : 4);
  if (!DOTF && el && Q.hp > 0 && (fp || Math.random() < 0.25)) addPoison(Q);
  if (Q.hp > 0 && Q.rs?.has('piedra') && Q.hp < S.maxhp * 0.4 && !(Q.pcd > H.t)) {
    Q.pcd = H.t + 40;
    Q.tsh = (Q.tsh || 0) + Math.round(S.maxhp * 0.3);
    Q.bf.tsh = Math.max(Q.bf.tsh || 0, 6);
    ht(Q.x, Q.y - 44, 0, 14);
  }
  if (Q.hp <= 0 && Q.hset >= 10 && !Q.hreb) {
    Q.hreb = 1;
    Q.hp = Math.round(S.maxhp * 0.4);
    clearDots(Q);
    Q.bf.inv = 2;
    ht(Q.x, Q.y - 50, 0, 34);
    return;
  }
  if (Q.hp <= 0 && Q.dset >= 10 && !Q.reb) {
    Q.reb = 1;
    Q.hp = Math.round(S.maxhp * 0.5);
    clearDots(Q);
    Q.bf.inv = 1.5;
    ht(Q.x, Q.y - 50, 0, 31);
    return;
  }
  if (Q.hp <= 0) {
    pst(Q).d++;
    Q.hp = 0;
    clearDots(Q);
    Q.dead = 1;
    Q.dx = Q.x;
    Q.dy = Q.y;
    Q.dy = orilla(H, Q.dx, Q.dy);
    Q.rev = 0;
    Q.cae = 0; // segundos que lleva en el suelo
    Q.tsh = 0;
    Q.bf = {};
  }
}
