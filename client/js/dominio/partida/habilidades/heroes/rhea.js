import { H } from '../../estado.js';
import { avisarSuceso } from '../avisar.js';
import { aturdir } from '../control.js';
import { ponerZona, zonas } from '../zonas.js';

export default {
  q(c) {
    const { P, kit, mas } = c,
      d = (m) => Math.hypot(m.x - P.x, m.y - P.y),
      lista = c.enLinea(kit.largo * mas, kit.ancho).sort((a, b) => d(a) - d(b));
    lista.forEach((m, n) => c.danar([m], 1 + Math.min(kit.tope, kit.crece * n)));
  },
  w(c) {
    const { P, x, y, kit } = c,
      mias = zonas().filter((z) => z.trampa && z.P === P && z.t > 0);
    // La más vieja se quita para dejar lugar.
    if (mias.length >= kit.maximo) {
      mias[0].t = 0;
      avisarSuceso(P, 'w', mias[0].x, mias[0].y, 1);
    }
    ponerZona({
      P,
      k: 'w',
      x,
      y,
      trampa: 1,
      t: kit.dura,
      paso(z) {
        if (z.t <= 0 || !c.enemigos().some((m) => !(m.fly > 0) && Math.hypot(m.x - x, m.y - y) < kit.toca + m.r)) return;
        const lista = c.enCirculo(x, y, kit.radio);
        for (const m of lista) aturdir(m, kit.aturde);
        c.danar(lista);
        avisarSuceso(P, 'w', x, y);
        z.t = 0;
      },
    });
  },
  e({ P, kit }) {
    P.bf.golpe = kit.dura;
  },
  r({ P, a, x, y, kit, danoBase, grande, k }) {
    for (const o of kit.rayos)
      H.aw.push({
        x: x + Math.cos(a) * o.lejos,
        y: y + Math.sin(a) * o.lejos,
        r: o.radio * grande,
        t: o.t,
        m: o.t,
        own: P,
        dmg: danoBase,
        ally: 1,
        k,
      });
  },
};
