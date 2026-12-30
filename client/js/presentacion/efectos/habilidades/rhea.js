import { setShake } from '../../partida/estado.js';
import { luego } from '../agenda.js';
import { pxb } from '../crear.js';
import { rastro } from './rastro.js';

export default {
  q(c) {
    const largo = c.kit.largo * c.lejos;
    c.poner({ k: 'perforante', ...c.aqui(), len: largo, w: c.kit.ancho, t: 0.34 });
    c.impactar(c.enLinea(largo, c.kit.ancho));
  },
  w: (c) => c.zona({ k: 'trampa', x: c.x, y: c.y, r: c.kit.toca, t: c.kit.dura }),
  e: (c) => rastro(c, 3),
  r(c) {
    for (const o of c.kit.rayos)
      luego(o.t, () => {
        const x = c.x + Math.cos(c.a) * o.lejos,
          y = c.y + Math.sin(c.a) * o.lejos,
          r = o.radio * c.grande;
        c.poner({ k: 'orbital', x, y, r, t: 0.55 });
        pxb(x, y, c.pal, 26, 420, 0.6, { up: 160, g: 600, dr: 1.5, s: 8 });
        c.impactar(c.enCirculo(x, y, r));
        setShake(0.28);
      });
  },
};
