import { faltaParaDespegar } from './abordar.js';
import { MAXLV } from '../comun/constantes.js';
import { energiaMaxima, regeneracionDeEnergia } from '../heroes/energia.js';
import { rkArr } from '../heroes/habilidades.js';
import { xpNeed } from '../heroes/niveles.js';
import { CURM, ZN, gateY } from '../mundos/mapa.js';
import { MON } from '../mundos/monstruos.js';
import { infoDesgaste } from './desgaste.js';
import { pstats } from './estadisticas.js';
import { H, bmask, pst } from './estado.js';
import { infoEncargos } from './encargos.js';
import { infoEntrenamiento } from './entrenamiento.js';
import { DOTM } from './estados-alterados.js';
import { infoEnjambre, sinEnjambre } from './enjambre.js';
import { infoArena } from './terreno/arena.js';
import { infoCharcos } from './terreno/charcos.js';
import { infoVacios } from './vacio/zonas.js';
import { dormido, infoFrancos } from './francotirador.js';
import { infoLosas } from './terreno/losas.js';
import { zoneInfo } from './grupos.js';
import { infoAlimento, infoParaMascotas } from './mascotas/botin.js';
import { infoMeteorito } from './meteorito.js';
import { infoToxicos } from './peste/charcos.js';
import { infoJaula } from './carmesi/jaulas.js';
import { infoSemilla } from './peste/semilla.js';
import { RITMO } from './pasivas-catalogo.js';
import { RECETAS } from './evoluciones-catalogo.js';
import { svEspacios, svOn } from './pasivas.js';
import { enPausa, tiempoEleccion } from './eleccion.js';
import { alturaSalto, enSalto } from './saltos.js';
import { marcaVisible } from './refuerzos/visibles.js';
import { infoPlantas } from './plantas.js';
import { infoReliquia } from './reliquia.js';
import { faltaParaVolver } from './revivir.js';
import { infoRumbo } from './rumbo.js';
import { infoSellos } from './sellos.js';
import { infoTiempo } from './tiempo.js';
import { twInfo } from './torre.js';
import { infoVigilia } from './vigilia/vigilia.js';
import { BKK } from '../perfil/logros.js';

// La red solo manda los primeros monstruos: los jefes, los francotiradores y lo que está fijo van antes, para que siempre se vean.
const turno = (m) => (MON[m.t].boss || m.fijo || MON[m.t].franco ? 0 : 1);
const VIAJAN = 32;
// Si no caben todos, se quedan fuera los más lejanos a cualquier héroe: nadie recibe golpes de uno que no ve.
function losQueViajan(h) {
  const L = sinEnjambre(h).filter((m) => !dormido(h, m)),
    vivos = h.pl.filter((P) => !P.left),
    cerca = new Map(L.length > VIAJAN ? L.map((m) => [m, Math.min(...vivos.map((P) => Math.hypot(P.x - m.x, P.y - m.y)))]) : []);
  return L.sort((a, b) => turno(a) - turno(b) || (cerca.get(a) ?? 0) - (cerca.get(b) ?? 0)).slice(0, VIAJAN);
}
// [x, y, reloj, segundos desde que despegó o -1, segundos para despegar o -1 si espera sin límite]
function infoNave(h) {
  const { ex } = h;
  if (!ex) return null;
  const falta = faltaParaDespegar(h);
  return [
    Math.round(ex.x),
    Math.round(ex.y),
    +ex.t.toFixed(2),
    ex.go ? +(ex.t - ex.go).toFixed(2) : -1,
    Number.isFinite(falta) ? +Math.max(0, falta).toFixed(1) : -1,
  ];
}
export function snap() {
  const h = H,
    wm = h.mons.filter((m) => !m.gd).length;
  return {
    st: h.st,
    mid: h.mid,
    pm: h.pm || null,
    cat: h.cat ? 1 : 0,
    pt: h.pt ? [Math.round(h.pt.x), Math.round(h.pt.y)] : null,
    w: h.w,
    gz: h.gz,
    zp: h.pk ? zoneInfo(h, Math.min(h.gz || 0, ZN - 1)) : null,
    wt: h.ex ? 1 : 0,
    tw: twInfo(h),
    rb: infoRumbo(h),
    se: infoSellos(h),
    me: infoMeteorito(h),
    tl: infoTiempo(h),
    ec: infoEncargos(h),
    ls: infoLosas(h),
    hz: infoCharcos(h),
    cam: infoArena(h),
    vg: infoVigilia(h),
    vz: infoVacios(h),
    cq: infoToxicos(h),
    sl: infoSemilla(h),
    ja: infoJaula(h),
    fr: infoFrancos(h),
    rq: infoReliquia(h),
    pe: infoPlantas(h),
    al: infoAlimento(h),
    tu: infoEntrenamiento(h),
    pw: h.pw != null ? h.pw : null,
    pvt: CURM.pvp ? Math.round(h.t) : 0,
    sm: h.sm ? [Math.round(h.sm.x), Math.round(h.sm.y)] : null,
    wd: h.wd | 0,
    mp: h.mp | 0,
    dup: h.dup | 0,
    ia: h.t < 6 ? +h.t.toFixed(2) : null,
    ex: infoNave(h),
    zr: Math.min(ZN, h.gz + 1),
    nx: h.q.length || wm ? 0 : Math.ceil(h.nx),
    win: h.win,
    ql: h.q.length + wm,
    ps: h.pl.map((P) => P.peer),
    nm: h.pl.map((P) => P.nm),
    rl: h.pl.map((P) => P.rl),
    pl: h.pl.map((P) => {
      const S = pstats(P);
      return [
        Math.max(0, Math.round(P.hp)),
        S.maxhp,
        P.lvl,
        P.lvl >= MAXLV ? 100 : Math.floor((P.xp / xpNeed(P.lvl)) * 100),
        Math.round(P.sh + (P.tsh || 0)),
        Math.round(S.maxsh + (P.tsh || 0)),
        P.dead ? 1 : 0,
        Math.round(P.rev * 20),
        P.gold,
        Math.round(S.crit * 100),
        Math.round(S.ar),
        Math.round(S.mr),
        Math.round(S.cdr * 100),
        P.kills,
        bmask(P),
        P.left ? 1 : 0,
        P.found.slice(0, 16),
        Math.round(P.dx),
        Math.round(P.dy),
        Math.round(S.jump * 100),
        P.pa,
        Math.floor(P.en || 0),
        energiaMaxima(P),
        P.bf.stk > 0 ? P.stk || 0 : 0,
        rkArr(P),
        P.pot || [0, 0, 0],
        Math.round(S.atk),
        [
          P.hot > 0 ? +P.hot.toFixed(1) : 0,
          P.bf.pot > 0 ? +P.bf.pot.toFixed(1) : 0,
          P.psn > 0 && !P.dead ? +P.psn.toFixed(1) : 0,
          P.vs | 0,
          P.enf > 0 ? 1 : 0,
          P.ft > 0 && !P.dead ? +P.ft.toFixed(1) : 0,
          P.ct > 0 && !P.dead ? +P.ct.toFixed(1) : 0,
          P.frz > 0 && !P.dead ? 1 : 0,
          +(1.2 * (P.vs || 0) * (P.vm || 1) * DOTM()).toFixed(1),
          +(2 * (P.fm || 1) * DOTM()).toFixed(1),
          +(0.8 * (P.cm || 1) * DOTM()).toFixed(1),
          P.bf.marca > 0 && !P.dead ? Math.ceil(P.bf.marca) : 0,
          P.bf.sello > 0 && !P.dead ? Math.ceil(P.bf.sello) : 0,
          P.bf.fantasma > 0 && !P.dead ? Math.ceil(P.bf.fantasma) : 0,
          P.bf.debil > 0 && !P.dead ? Math.ceil(P.bf.debil) : 0,
        ],
        P.esc | 0,
        P.gem || [],
        P.dset | 0,
        P.hset | 0,
        P.pie | 0,
        ((s) => [s.f, s.m, s.t, s.dt, s.hl, s.sh, s.d].map((v) => Math.round(v)))(pst(P)),
        [
          Math.round(S.ms * 1000) / 10,
          Math.round(S.as * 100),
          Math.round(S.ap),
          Math.round(regeneracionDeEnergia(P, S.ren) * 10) / 10,
        ],
        BKK.map((k) => (P.bk || {})[k] | 0),
        P.mat || [0, 0, 0, 0],
        P.pk | 0,
        P.sv
          ? [
              Object.entries(P.sv).map(([i, l]) => [+i, l]),
              P.se,
              P.so || 0,
              tiempoEleccion(h, P),
              P.son | 0,
              svEspacios(P),
              P.su || [],
            ]
          : 0,
        P.mtr || 0,
        infoDesgaste(P),
        infoParaMascotas(P),
        faltaParaVolver(h, P),
      ];
    }),
    so: h.pl.map((P) =>
      P.sv && !P.dead && !P.left
        ? [
            svOn(P, 4) ? RITMO.cuchillas : 0,
            P.se.includes(2) ? 1 : 0,
            P.se.includes(3) ? 1 : 0,
            svOn(P, 5) ? 1 : 0,
            (P.su || []).map((r) => RECETAS[r].u),
          ]
        : 0,
    ),
    eo: h.pl.map(marcaVisible),
    pz: (h.pz || []).slice(-30).map((p) => [Math.round(p.x), Math.round(p.y), p.r, p.k, Math.round(p.t * 10)]),
    sp: (h.svp || []).slice(0, 30).map((p) => [Math.round(p.x), Math.round(p.y), p.k]),
    sev: h.sev || [],
    ht2: h.t,
    pau: enPausa(h) ? 1 : 0,
    ru: h.pl.map((P) => P.ru.b),
    df: h.df | 0,
    ch: h.ch
      .filter((c) => c.y > gateY(h.gz + 1) - 60)
      .slice(0, 8)
      .map((c) => [c.id, c.tr, Math.round(c.x), Math.round(c.y), c.s, Math.round((c.p / 1.5) * 100)]),
    en: infoEnjambre(h),
    m: losQueViajan(h).map((m) => [
      m.id,
      m.t,
      Math.round(m.x),
      Math.round(m.y),
      Math.max(1, Math.ceil((m.hp / m.mh) * 100)),
      m.stun > 0 ? 1 : 0,
      m.slow > 0 ? 1 : 0,
      m.tel > 0 ? Math.round(m.ta * 100) : null,
      m.ph2 ? 1 : 0,
      m.fly > 0 || m.sub > 0 ? (m.sub > 0 && m.sub < 0.8 ? 2 : 1) : 0, // 2: está por asomar
      m.brt > 0 ? Math.round(m.ta * 100) : null,
      ...(enSalto(m) || m.esc > 0 ? [alturaSalto(m)] : []),
      ...(m.esc > 0 ? [Math.ceil((m.esc / m.escM) * 100)] : []),
    ]),
    ep: h.ep
      .filter((p) => !p.bala)
      .slice(0, 24)
      .map((p) => [
        Math.round(p.x),
        Math.round(p.y),
        p.sl ? 1 : 0,
        p.big ? 1 : 0,
        ...(p.tipo ? [p.tipo, Math.round(Math.atan2(p.vy, p.vx) * 100)] : []),
      ]),
    dr: h.dr.slice(-16).map((d) => [d.id, d.t, Math.round(d.x), Math.round(d.y), d.v, d.o ?? -1]),
    aw: h.aw
      .slice(0, 24)
      .map((a) => [
        Math.round(a.x),
        Math.round(a.y),
        Math.round(a.r),
        Math.round((1 - a.t / a.m) * 100),
        a.ally ? 1 : 0,
        a.sl ? 1 : 0,
        a.met ? 1 : 0,
      ]),
    ht: h.ht.slice(-12).map((x) => x.slice(0, 5)),
  };
}
