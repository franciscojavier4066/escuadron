import { heal } from '../../dano.js';
import { aliadosEn } from '../aliados.js';
import { aturdir } from '../control.js';
import { enCruz } from '../objetivos.js';
import { ponerZona } from '../zonas.js';

export default {
  // El giro pega a cada uno cuando la hoja le pasa por encima: ver giro.js.
  q: (c) => {
    c.P.swp = { t: 0, a0: c.a, last: c.a, c, hit: new Set() };
  },
  w({ P, kit, S }) {
    heal(P, S.maxhp * kit.cura, true);
    ponerZona({
      P,
      k: 'w',
      x: P.x,
      y: P.y,
      t: kit.dura,
      paso(z) {
        for (const Q of aliadosEn(P, z.x, z.y, kit.radio)) Q.bf.est = 0.3;
      },
    });
  },
  e(c) {
    const { P, kit } = c,
      lista = c.enCirculo(P.x, P.y, kit.radio);
    for (const m of lista) aturdir(m, kit.aturde);
    c.danar(lista);
  },
  r(c) {
    const { P, a, kit } = c,
      lista = c.enemigos().filter((m) => enCruz(m, { x: P.x, y: P.y, a, ...kit }));
    for (const m of lista) aturdir(m, kit.aturde);
    c.danar(lista);
  },
};
