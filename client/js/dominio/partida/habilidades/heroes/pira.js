import { H } from '../../estado.js';
import { hacerLento } from '../control.js';
import { enLinea } from '../objetivos.js';
import { ponerZona } from '../zonas.js';

const CADA = 0.5; // segundos entre un daño y otro de lo que queda ardiendo

export default {
  q(c) {
    const { P, x, y, kit } = c;
    c.danar(c.enCirculo(x, y, kit.radio));
    ponerZona({
      P,
      k: 'q',
      x,
      y,
      t: kit.dura,
      sig: CADA,
      cada: CADA,
      tic: () => c.danar(c.enCirculo(x, y, kit.radio), kit.brasa),
    });
  },
  w(c) {
    const { P, x, y, a, kit } = c,
      giro = a + Math.PI / 2,
      [dx, dy] = [(Math.cos(giro) * kit.largo) / 2, (Math.sin(giro) * kit.largo) / 2],
      muro = { x0: x - dx, y0: y - dy, x1: x + dx, y1: y + dy };
    ponerZona({
      P,
      k: 'w',
      x,
      y,
      muro,
      t: kit.dura,
      cada: CADA,
      tic() {
        const lista = c.enemigos().filter((m) => enLinea(m, { x: muro.x0, y: muro.y0, a: giro, ...kit }));
        for (const m of lista) hacerLento(m, 1);
        c.danar(lista);
      },
    });
  },
  e(c) {
    const { P, x0, y0, kit, destino } = c,
      a = Math.atan2(destino.y - y0, destino.x - x0),
      largo = Math.hypot(destino.x - x0, destino.y - y0);
    ponerZona({
      P,
      k: 'e',
      x: x0,
      y: y0,
      t: kit.dura,
      cada: CADA,
      tic: () => c.danar(c.enemigos().filter((m) => enLinea(m, { x: x0, y: y0, a, largo, ancho: kit.ancho }))),
    });
  },
  r({ P, x, y, kit, danoBase, grande, k }) {
    for (const o of kit.anillos)
      H.aw.push({
        x,
        y,
        r: o.radio * grande,
        r0: o.radio0 * grande,
        t: o.t,
        m: o.t,
        own: P,
        dmg: danoBase,
        ally: 1,
        k,
      });
  },
};
