import { heal, revive } from '../../dano.js';
import { CURM } from '../../../mundos/mapa.js';
import { H, ht } from '../../estado.js';
import { pstats } from '../../estadisticas.js';
import { clearDots } from '../../estados-alterados.js';
import { alAyudar, aliados, aliadosEn, companero } from '../aliados.js';
import { aturdir } from '../control.js';
import { enLinea } from '../objetivos.js';
import { avisarSuceso } from '../avisar.js';

export default {
  q(c) {
    const { P, a, kit } = c,
      cura = kit.cura[0] + kit.cura[1] * P.lvl;
    heal(P, cura * kit.propia, true);
    for (const Q of aliados(P))
      if (Q !== P && enLinea({ ...Q, r: 20 }, { x: P.x, y: P.y, a, ...kit })) {
        heal(Q, cura, true);
        alAyudar(P, Q);
      }
    c.danar(c.enLinea(kit.largo, kit.ancho));
  },
  w({ P, x, y, kit }) {
    const Q = companero(P, x, y, kit.alcance),
      cura = kit.cura[0] + kit.cura[1] * P.lvl;
    for (const R of new Set([P, Q])) {
      heal(R, cura, true);
      alAyudar(P, R);
    }
    if (Q === P) return;
    for (const [R, otro] of [
      [P, Q],
      [Q, P],
    ]) {
      R.bf.vinc = kit.dura;
      R.vinc = { con: otro, ...kit };
    }
    avisarSuceso(P, 'w', P.x, P.y, H.pl.indexOf(Q));
  },
  e({ P, x, y, kit, grande }) {
    for (const Q of aliadosEn(P, x, y, kit.radio * grande)) {
      clearDots(Q);
      Q.bf.lag = 0;
      Q.bf.rocio = kit.dura;
      alAyudar(P, Q);
      ht(Q.x, Q.y - 44, 0, 57);
    }
  },
  r(c) {
    const { P, kit } = c,
      pulsos = [P];
    for (const Q of H.pl) {
      if (Q.left || (CURM.pvp && Q !== P)) continue;
      if (Q.dead) {
        revive(Q, kit.revive);
        Q.x = Q.dx;
        Q.y = Q.dy;
        pulsos.push(Q);
        avisarSuceso(P, 'r', Q.dx, Q.dy);
      } else heal(Q, pstats(Q).maxhp * kit.cura, true);
    }
    const lista = c.enemigos().filter((m) => pulsos.some((Q) => Math.hypot(m.x - Q.x, m.y - Q.y) < kit.radio + m.r));
    for (const m of lista) aturdir(m, kit.aturde);
    c.danar(lista);
  },
};
