import { avisarSuceso } from '../avisar.js';
import { aturdir } from '../control.js';
import { encadenar, masCercano, rebotar } from '../objetivos.js';
import { ponerSenuelo } from '../senuelo.js';
import { ponerZona } from '../zonas.js';

export default {
  q(c) {
    const { x, y, kit } = c,
      lista = c.enemigos();
    encadenar(lista, masCercano(lista, x, y, kit.busca), kit.saltos, kit.salta).forEach((m, n) => c.danar([m], kit.baja ** n));
  },
  w(c) {
    const { P, x, y, kit, grande } = c,
      borde = kit.radio * grande,
      donde = new Map(), // por enemigo: si estaba dentro, y desde cuándo puede volver a recibirlo
      adentro = (m) => Math.hypot(m.x - x, m.y - y) < borde;
    ponerZona({
      P,
      k: 'w',
      x,
      y,
      t: kit.dura,
      paso(z) {
        for (const m of c.enemigos()) {
          const clave = m.pv || m, // en Enfrentamiento la sombra del héroe es nueva en cada paso
            antes = donde.get(clave) ?? { dentro: adentro(m), libre: Infinity },
            dentro = adentro(m);
          if (dentro !== antes.dentro && z.t < antes.libre) {
            aturdir(m, kit.aturde);
            c.danar([m]);
            avisarSuceso(P, 'w', m.x, m.y);
            antes.libre = z.t - kit.repite;
          }
          donde.set(clave, { ...antes, dentro });
        }
      },
    });
  },
  e(c) {
    const { P, k, kit } = c;
    ponerSenuelo(P, k, { dura: kit.dura, radio: kit.atrae }, (z) => {
      avisarSuceso(P, k, z.x, z.y);
      c.danar(c.enCirculo(z.x, z.y, kit.radio));
    });
  },
  r(c) {
    const { P, x, y, kit } = c;
    for (const { m, repite } of rebotar(c.enemigos(), P, { x, y }, kit)) {
      if (!repite) aturdir(m, kit.aturde);
      c.danar([m], repite ? 0.5 : 1);
    }
  },
};
