import { heal } from '../../dano.js';
import { herir, sangrar } from '../control.js';
import { masCercano } from '../objetivos.js';

const SANGRADO = 0.12, // parte del ataque por segundo
  A_MANO = 150; // qué tan lejos de donde cayó puede estar el degollado: en línea se mueve antes de que llegue el aviso

export default {
  q(c) {
    const lista = c.enCono();
    for (const m of lista) {
      sangrar(m, c.P, c.kit.herida, c.S.atk * SANGRADO);
      herir(m, c.kit.herida);
    }
    c.danar(lista);
  },
  w({ P, kit }) {
    P.bf.velo = kit.dura;
  },
  e(c) {
    const m = masCercano(c.enemigos(), c.x, c.y, A_MANO);
    if (m && Math.hypot(m.x - c.x0, m.y - c.y0) < c.kit.salto.alcance + A_MANO) c.danar([m], 1, 1);
  },
  r(c) {
    const { P, S, kit } = c,
      falta = 1 - Math.min(1, P.hp / S.maxhp),
      lista = c.enCirculo(P.x, P.y, kit.radio),
      antes = lista.reduce((a, m) => a + Math.max(0, m.hp), 0);
    c.danar(lista, 1 + falta);
    const hizo = antes - lista.reduce((a, m) => a + Math.max(0, m.hp), 0);
    if (hizo > 0) heal(P, Math.min(S.maxhp * kit.tope, hizo * kit.cura), true);
  },
};
