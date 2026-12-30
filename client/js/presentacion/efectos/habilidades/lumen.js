import { G } from '../../partida/estado.js';
import { posOf } from '../../partida/actualizar.js';
import { enLinea } from '../../../dominio/partida/habilidades/objetivos.js';

const vivos = () => G.ps.map((_, i) => i).filter((i) => !G.pl[i][6] && !G.pl[i][15]);
export default {
  q(c) {
    const { x, y } = c.aqui(),
      { largo, ancho } = c.kit;
    c.poner({ k: 'haz', x, y, len: largo, w: ancho, t: 0.45 }, { k: 'plus', x, y, r: 34, t: 0.8 });
    c.impactar(c.enLinea(largo, ancho));
    for (const j of vivos())
      if (j !== c.i && enLinea({ ...posOf(j), r: 20 }, { x, y, a: c.a, largo, ancho }))
        c.poner({ k: 'plus', ...posOf(j), r: 40, t: 0.9 });
  },
  // El lazo se dibuja cuando el anfitrión dice con quién quedó unido: sucesos.js.
  w: (c) => c.poner({ k: 'plus', ...c.aqui(), r: 34, t: 0.8 }),
  e: (c) => c.poner({ k: 'gotas', x: c.x, y: c.y, r: c.kit.radio * c.grande, t: 0.9 }),
  r(c) {
    const { x, y } = c.aqui();
    c.poner({ k: 'columna', x, y, r: c.kit.radio, t: 0.9 });
    c.impactar(c.enCirculo(x, y, c.kit.radio));
    for (const j of vivos()) c.poner({ k: 'plus', ...posOf(j), r: 44, t: 1 });
  },
};
