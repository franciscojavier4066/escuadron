import { setShake } from '../../partida/estado.js';
import { luego } from '../agenda.js';
import { pxb } from '../crear.js';
import { rastro } from './rastro.js';

export default {
  q(c) {
    const { x, y } = c,
      r = c.kit.radio * c.grande;
    c.poner({ k: 'ring', x, y, r, fill: 1, t: 0.4 });
    pxb(x, y, c.pal, 34, 430, 0.6, { up: 260, g: 700, dr: 1.5, s: 8 });
    c.zona({ k: 'brasas', x, y, r, t: c.kit.dura });
    c.impactar(c.enCirculo(x, y, r));
    setShake(0.16);
  },
  w(c) {
    const g = c.a + Math.PI / 2,
      [dx, dy] = [(Math.cos(g) * c.kit.largo) / 2, (Math.sin(g) * c.kit.largo) / 2];
    c.zona({ k: 'muro', x: c.x - dx, y: c.y - dy, x1: c.x + dx, y1: c.y + dy, t: c.kit.dura, suelo: 0 });
    pxb(c.x, c.y, c.pal, 30, 160, 0.7, { up: 120, dr: 1.5 });
  },
  e(c) {
    c.zona({ k: 'brasas', x: c.x0, y: c.y0, x1: c.destino.x, y1: c.destino.y, w: c.kit.ancho, t: c.kit.dura });
    rastro(c, 3);
  },
  r(c) {
    const { x, y } = c;
    for (const o of c.kit.anillos) {
      const [r0, r] = [o.radio0 * c.grande, o.radio * c.grande],
        medio = (r0 + r) / 2,
        cuantos = r0 ? Math.round(r / 42) : 1;
      for (let n = 0; n < cuantos; n++) {
        const a = (n / cuantos) * Math.PI * 2 + o.t * 3,
          d = r0 ? medio : 0;
        luego(o.t - 0.28, () => c.poner({ k: 'caida', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, r: 15, t: 0.28 }));
      }
      luego(o.t, () => {
        c.poner({ k: 'anillo', x, y, r0, r, t: 0.6 });
        c.impactar(c.enCirculo(x, y, r, r0));
        setShake(0.26);
      });
    }
  },
};
