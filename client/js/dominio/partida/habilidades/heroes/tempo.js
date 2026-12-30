import { heal } from '../../dano.js';
import { H } from '../../estado.js';
import { aliados, aliadosEn } from '../aliados.js';
import { avisarRecarga, avisarSuceso } from '../avisar.js';
import { detener, hacerLento } from '../control.js';
import { masCercano } from '../objetivos.js';
import { ponerZona } from '../zonas.js';

export default {
  q(c) {
    const { P, x, y, kit } = c,
      m = masCercano(c.enemigos(), x, y, kit.busca);
    if (!m) return;
    hacerLento(m, kit.lento);
    c.danar([m]);
    // Si cae o se va antes, el eco suena donde estaba.
    ponerZona({
      P,
      k: 'q',
      x: m.x,
      y: m.y,
      t: kit.eco,
      paso: (z) => m.hp > 0 && Object.assign(z, { x: m.x, y: m.y }),
      fin(z) {
        avisarSuceso(P, 'q', z.x, z.y);
        c.danar(c.enCirculo(z.x, z.y, kit.radio));
      },
    });
  },
  w({ P, x, y, kit, grande }) {
    const radio = kit.radio * grande;
    ponerZona({
      P,
      k: 'w',
      x,
      y,
      radio,
      t: kit.dura,
      ritmo: 0,
      cada: 1,
      tic() {
        for (const Q of aliadosEn(P, x, y, radio)) heal(Q, kit.cura[0] + kit.cura[1] * P.lvl, true);
      },
      fin() {
        for (const p of H.ep) if (!p.refl && Math.hypot(p.x - x, p.y - y) < radio) p.t = p.charco = 0;
      },
    });
  },
  e({ P, kit }) {
    const cerca = aliados(P).filter((Q) => Math.hypot(Q.x - P.x, Q.y - P.y) < kit.radio);
    for (const Q of cerca) {
      Q.bf.war = Math.max(Q.bf.war || 0, kit.dura);
      for (const k of 'qwer') if (Q.cd[k] != null && !(Q === P && k === 'e')) Q.cd[k] -= kit.reduce;
    }
    avisarRecarga(P, cerca, kit.reduce);
  },
  r(c) {
    const { P, x, y, kit, grande } = c,
      radio = kit.radio * grande;
    const lista = c.enCirculo(x, y, kit.radio);
    for (const m of lista) if (m.pv) hacerLento(m, kit.dura); // a un héroe no se le puede cambiar el ritmo
    c.danar(lista);
    ponerZona({
      P,
      k: 'r',
      x,
      y,
      radio,
      t: kit.dura,
      ritmo: kit.ritmo,
      paso() {
        for (const m of c.enemigos())
          if (!m.pv && Math.hypot(m.x - x, m.y - y) < radio + m.r) detener(m, 0.15, kit.ritmo, kit.ritmoJefe);
      },
    });
  },
};
