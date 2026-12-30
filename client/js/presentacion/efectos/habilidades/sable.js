import { setShake } from '../../partida/estado.js';
import { pxb } from '../crear.js';
import { rastro } from './rastro.js';

export default {
  q(c) {
    const { x, y } = c.aqui(),
      { balas, abre, ancho } = c.kit,
      largo = c.kit.largo * c.lejos,
      d = (m) => Math.hypot(m.x - x, m.y - y);
    for (let n = 0; n < balas; n++) {
      const giro = (n - (balas - 1) / 2) * abre,
        [m] = c.enLinea(largo, ancho, giro).sort((p, q) => d(p) - d(q));
      c.poner({ k: 'trazadora', x, y, a: c.a + giro, len: m ? d(m) : largo, t: 0.2 + n * 0.03 });
      if (m) c.impactar([m]);
    }
  },
  w(c) {
    const r = c.kit.radio * c.grande;
    c.impactar(c.enCirculo(c.x, c.y, r));
    c.poner({ k: 'wave', x: c.x, y: c.y, r: r * 1.2, t: 0.35 });
    c.zona({ k: 'humo', x: c.x, y: c.y, r, t: c.kit.dura, suelo: 0 });
    setShake(0.15);
  },
  e(c) {
    c.sombra({ x: c.x0, y: c.y0, t: c.kit.dura, zona: c.i + 'e', firme: 1 });
    c.poner({ k: 'gancho', ...c.aqui(), pi: c.i, x1: c.destino.x, y1: c.destino.y, t: 0.28 });
    rastro(c, 3);
  },
  r(c) {
    const { x, y } = c.aqui();
    c.poner({ k: 'ejecucion', x, y, len: c.kit.largo, w: c.kit.ancho, t: 0.45 });
    pxb(x, y, c.pal, 22, 420, 0.4, { a: c.a, h: 0.35, dr: 3 });
    c.impactar(c.enLinea(c.kit.largo, c.kit.ancho));
    setShake(0.35);
  },
};
