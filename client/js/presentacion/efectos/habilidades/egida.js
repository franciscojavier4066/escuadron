import { setShake } from '../../partida/estado.js';
import { pxb } from '../crear.js';

export default {
  q(c) {
    const { x, y } = c.aqui(),
      { largo, apertura } = c.kit;
    c.poner({ k: 'embate', x, y, r: largo, h: apertura, t: 0.4 });
    c.impactar(c.enCono());
    setShake(0.12);
  },
  // El escudo de frente se dibuja con su estado: dibujo/estados-heroe.js.
  w: (c) => c.poner({ k: 'wave', ...c.aqui(), r: 80, t: 0.4, pi: c.i }),
  e: (c) => c.poner({ k: 'wave', ...c.aqui(), r: c.kit.radio, t: 0.55 }, { k: 'bang', ...c.aqui(), t: 0.8, pi: c.i }),
  r(c) {
    const { x, y } = c.aqui();
    c.zona({ k: 'domo', x, y, r: c.kit.radio, t: c.kit.dura, suelo: 0 });
    c.poner({ k: 'wave', x, y, r: c.kit.radio, t: 0.5 });
    pxb(x, y, c.pal, 40, 60, 0.7, { r: c.kit.radio, up: 90, dr: 1 });
  },
};
