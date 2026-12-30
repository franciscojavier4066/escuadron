import { WW } from '../comun/constantes.js';
import { CURM, WH, mapOf } from '../mundos/mapa.js';
import { dmgMon, dmgPlayer } from './dano.js';
import { pstats } from './estadisticas.js';
import { dejarToxico } from './peste/charcos.js';
import { alEsquivar, atraer } from './efectos-objetos.js';
import { ht, setDK } from './estado.js';
import { addCold, addFire, addPoison, descargar, frenar, romperEscudos } from './estados-alterados.js';
import { aturdir } from './habilidades/control.js';
import { enCirculo } from './habilidades/objetivos.js';
import { interceptar, ritmoDeProyectil } from './habilidades/proyectiles.js';
import { svEvt } from './pasivas.js';
import { dejarCharco } from './terreno/charcos.js';
import { dejarVacio } from './vacio/zonas.js';
import { empujar } from './terreno/empujar.js';

const PASO = 16; // px: uno más rápido que esto se mueve en varios pasos para no atravesar a nadie

function rodar(p, live) {
  for (const P of live)
    if (!p.hit.includes(P) && Math.hypot(P.x - p.x, P.y - p.y) < 52) {
      if (P.j) {
        alEsquivar(P);
        continue;
      }
      p.hit.push(P);
      dmgPlayer(P, pstats(P).maxhp * p.pct, 't', 0);
      frenar(P, 1.2);
      ht(P.x, P.y - 40, 0, 45);
    }
}
function danoDe(p, P) {
  if (p.pct) return pstats(P).maxhp * p.pct;
  return p.tope ? Math.min(p.dmg, pstats(P).maxhp * p.tope) : p.dmg;
}
function volar(h, p, live) {
  if (!p.pasa && mapOf(h.mid).some((o) => Math.hypot(o.x - p.x, o.y - p.y) < o.r * 0.95)) p.t = 0;
  for (const P of live)
    if (p.t > 0 && Math.hypot(P.x - p.x, P.y - p.y) < 20) {
      if (P.j) {
        alEsquivar(P);
        continue;
      }
      dmgPlayer(P, danoDe(p, P), p.tr ? 't' : p.fis ? 'f' : 'm', p.el, 0, p.ps, p);
      if (p.sl) frenar(P, 2);
      if (p.fire || CURM.drag) addFire(P);
      if (p.sl) addCold(P);
      if (!(P.bf.inv > 0)) p.alDar?.(P);
      p.t = 0;
    }
}
// Proyectiles enemigos y rocas que ruedan.
export function pasoProyectiles(h, live, dt) {
  for (const p of h.ep) {
    const pasos = Math.max(1, Math.ceil((Math.hypot(p.vx, p.vy) * dt) / PASO));
    for (let k = 0; k < pasos && (k === 0 || p.t > 0); k++) {
      const { x, y } = p,
        paso = (dt / pasos) * ritmoDeProyectil(p);
      p.x += p.vx * paso;
      p.y += p.vy * paso;
      p.t -= paso;
      if (!p.big && interceptar(h, p, x, y, live)) continue;
      if (p.big) rodar(p, live);
      else volar(h, p, live);
    }
  }
  for (const p of h.ep) if (p.charco && p.t <= 0) dejarCharco(h, p.x, p.y);
  h.ep = h.ep
    .filter(
      (p) =>
        p.t > 0 &&
        p.x > (p.big ? -80 : -20) &&
        p.x < WW + (p.big ? 80 : 20) &&
        p.y > (p.big ? -80 : -20) &&
        p.y < WH + (p.big ? 80 : 20),
    )
    .slice(-30);
}
// Áreas avisadas en el suelo: las de los enemigos y las de los héroes (`ally`).
export function pasoAreas(h, live, dt) {
  for (const a of h.aw) {
    a.t -= dt;
    if (a.t <= 0) {
      if (a.rayo) svEvt('b', a.x, a.y, 0, 0);
      if (a.vacio) dejarVacio(h, a.x, a.y, Math.min(90, Math.round(a.r * 0.8)));
      if (a.toxico) dejarToxico(h, a.x, a.y, Math.min(80, Math.round(a.r * 0.75)));
      if (a.ally) {
        setDK(a.k || 'r');
        const S = pstats(a.own);
        for (const m of h.mons)
          if (m.hp > 0 && m.pv !== a.own && enCirculo(m, { x: a.x, y: a.y, radio: a.r, radio0: a.r0 })) {
            if (a.st) aturdir(m, a.st);
            dmgMon(m, a.dmg, a.own, S);
          }
        atraer(a.own, a.x, a.y, a.r);
      } else
        for (const P of live)
          if (Math.hypot(P.x - a.x, P.y - a.y) < a.r) {
            if (a.pct) {
              dmgPlayer(P, pstats(P).maxhp * a.pct, 't', 0);
              if (a.met && !P.j) addFire(P);
              if (a.desc) descargar(P, a.desc);
              continue;
            }
            if (a.rompe) romperEscudos(P);
            dmgPlayer(P, a.dmg, 'm', a.el, 0, 0, a);
            if (a.sl) frenar(P, 2.5);
            if (a.fire || CURM.drag) addFire(P);
            if (a.sl) addCold(P);
            if (a.ps) addPoison(P);
            if (a.desc) descargar(P, a.desc);
            if (a.emp) empujar(h, P, a.x, a.y, a.emp);
          }
    }
  }
  h.aw = h.aw.filter((a) => a.t > 0);
}
