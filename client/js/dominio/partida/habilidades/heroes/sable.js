import { cegar, mover } from '../control.js';
import { ponerSenuelo } from '../senuelo.js';
import { ponerZona } from '../zonas.js';

export default {
  q(c) {
    const { P, kit, mas } = c,
      d = (m) => Math.hypot(m.x - P.x, m.y - P.y) - m.r;
    for (let n = 0; n < kit.balas; n++) {
      const [m] = c.enLinea(kit.largo * mas, kit.ancho, (n - (kit.balas - 1) / 2) * kit.abre).sort((a, b) => d(a) - d(b));
      if (m) c.danar([m]);
    }
  },
  w(c) {
    const { P, x, y, kit, grande } = c,
      lista = c.enCirculo(x, y, kit.radio);
    for (const m of lista) {
      cegar(m, kit.ciega);
      mover(m, x, y, -kit.empuja);
    }
    c.danar(lista);
    ponerZona({
      P,
      k: 'w',
      x,
      y,
      radio: kit.radio * grande,
      humo: 1,
      t: kit.dura,
      paso(z) {
        for (const m of c.enemigos()) if (Math.hypot(m.x - x, m.y - y) < z.radio + m.r) cegar(m, kit.ciega);
      },
    });
  },
  // Queda donde estaba antes del tirón: el efecto sale justo al terminar la anticipación.
  e: ({ P, k, kit }) => ponerSenuelo(P, k, kit),
  r(c) {
    c.danar(c.enLinea(c.kit.largo, c.kit.ancho), (m) => 2 - Math.max(0, Math.min(1, m.hp / m.mh)));
  },
};
