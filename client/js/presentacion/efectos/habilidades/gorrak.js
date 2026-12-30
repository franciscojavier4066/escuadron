import { WW } from '../../../dominio/comun/constantes.js';
import { setShake } from '../../partida/estado.js';
import { luego } from '../agenda.js';
import { pxb } from '../crear.js';

export default {
  q(c) {
    const { x, y } = c.aqui(),
      { largo, ancho } = c.kit;
    c.poner({ k: 'grieta', x, y, len: largo, w: ancho, t: 0.75 });
    c.impactar(c.enLinea(largo, ancho));
    setShake(0.15);
  },
  w: (c) => c.poner({ k: 'wave', ...c.aqui(), r: 70, t: 0.4, pi: c.i }),
  e(c) {
    const { x, y } = c.aqui(),
      r = c.kit.radio * c.grande;
    c.poner({ k: 'hundir', x, y, r, t: 0.75 });
    c.impactar(c.enCirculo(x, y, r));
    setShake(0.2);
  },
  r(c) {
    for (const o of c.kit.ondas)
      luego(o.t, () => {
        const x = c.x0 + Math.cos(c.a) * o.lejos,
          y = c.y0 + Math.sin(c.a) * o.lejos,
          r = o.radio * c.grande;
        if (x < 0 || x > WW) return;
        c.poner({ k: 'derrumbe', x, y, r, t: 0.8 });
        pxb(x, y, c.pal, 26, 380, 0.7, { up: 180, g: 900, dr: 1, s: 8 });
        c.impactar(c.enCirculo(x, y, r));
        setShake(0.3);
      });
  },
};
