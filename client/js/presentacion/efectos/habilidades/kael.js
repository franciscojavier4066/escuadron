import { masCercano } from '../../../dominio/partida/habilidades/objetivos.js';
import { setShake } from '../../partida/estado.js';
import { pxb } from '../crear.js';
import { enemigos } from './contexto.js';

export default {
  q(c) {
    const { x, y } = c.aqui(),
      { largo, apertura } = c.kit;
    c.poner({ k: 'tajo', x, y, h: apertura, r: largo, t: 0.32 });
    pxb(x, y, c.pal, 26, largo * 2.6, 0.45, { a: c.a, h: apertura, dr: 3.5, g: 500 });
    c.impactar(c.enCono());
  },
  w: (c) => c.poner({ k: 'aura', ...c.aqui(), r: 34, t: 0.7, pi: c.i }, { k: 'wave', ...c.aqui(), r: 70, t: 0.4, pi: c.i }),
  e(c) {
    const m = masCercano(enemigos(), c.x, c.y, 150);
    c.sombra({ x: c.x0, y: c.y0, t: 0.4 });
    c.sombra({ x: (c.x0 + c.destino.x) / 2, y: (c.y0 + c.destino.y) / 2, t: 0.5 });
    if (!m) return;
    c.poner({ k: 'cruce', x: m.x, y: m.y, r: 46 + m.r, t: 0.42 });
    c.impactar([m]);
  },
  r(c) {
    const { x, y } = c.aqui(),
      r = c.kit.radio * c.grande;
    c.poner({ k: 'puas', x, y, r, t: 0.6 }, { k: 'wave', x, y, r, t: 0.45 });
    c.impactar(c.enCirculo(x, y, r));
    setShake(0.3);
  },
};
