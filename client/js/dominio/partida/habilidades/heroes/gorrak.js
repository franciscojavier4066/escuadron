import { H } from '../../estado.js';
import { hacerLento, mover, quebrar } from '../control.js';

export default {
  q(c) {
    const lista = c.enLinea(c.kit.largo, c.kit.ancho);
    for (const m of lista) quebrar(m, c.kit.rompe);
    c.danar(lista);
  },
  // La piedra se rompe en defensas.js, con el golpe que bloquea.
  w({ P, kit }) {
    P.bf.cort = kit.dura;
  },
  e(c) {
    const { P, kit } = c,
      lista = c.enCirculo(P.x, P.y, kit.radio);
    for (const m of lista) {
      mover(m, P.x, P.y, Math.max(0, Math.min(kit.jala, Math.hypot(m.x - P.x, m.y - P.y) - m.r - 24)));
      hacerLento(m, kit.lento);
    }
    c.danar(lista);
  },
  r({ P, a, x0, y0, kit, danoBase, grande, k }) {
    for (const o of kit.ondas)
      H.aw.push({
        x: x0 + Math.cos(a) * o.lejos,
        y: y0 + Math.sin(a) * o.lejos,
        r: o.radio * grande,
        t: o.t,
        m: o.t,
        own: P,
        dmg: danoBase,
        ally: 1,
        st: kit.aturde,
        k,
      });
  },
};
