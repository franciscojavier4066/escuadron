import { MON } from '../../../mundos/monstruos.js';
import { avisarSuceso } from '../avisar.js';
import { aturdir, mover } from '../control.js';
import { ponerZona } from '../zonas.js';

export default {
  q(c) {
    const { P, kit } = c,
      lista = c.enCono();
    for (const m of lista) {
      mover(m, P.x, P.y, -kit.empuja);
      aturdir(m, kit.aturde);
    }
    c.danar(lista);
  },
  // Los proyectiles los devuelve proyectiles.js mientras dure `reso`.
  w({ P, kit, S }) {
    P.guardia = kit;
    P.bf.reso = kit.dura;
    P.tsh = Math.max(P.tsh || 0, S.maxhp * kit.escudo);
    P.bf.tsh = Math.max(P.bf.tsh || 0, kit.dura);
  },
  e(c) {
    const { P, kit } = c;
    P.bf.marcha = kit.dura;
    P.bf.lag = 0;
    P.bf.taunt = kit.provoca;
    for (const m of c.enemigos())
      if (!MON[m.t].stat && Math.hypot(m.x - P.x, m.y - P.y) < kit.radio) {
        m.taunt = kit.provoca;
        m.tp = P;
      }
  },
  r({ P, kit, S }) {
    const rango = P.rk?.[3] || 1;
    ponerZona({
      P,
      k: 'r',
      x: P.x,
      y: P.y,
      radio: kit.radio,
      t: kit.dura,
      domo: S.maxhp * kit.absorbe * (1 + 0.3 * (rango - 1)),
      alRomper: (z) => avisarSuceso(P, 'r', z.x, z.y),
    });
  },
};
