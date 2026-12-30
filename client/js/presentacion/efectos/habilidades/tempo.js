import { masCercano } from '../../../dominio/partida/habilidades/objetivos.js';
import { G } from '../../partida/estado.js';
import { posOf } from '../../partida/actualizar.js';
import { enemigos } from './contexto.js';

export default {
  q(c) {
    const m = masCercano(enemigos(), c.x, c.y, c.kit.busca);
    if (!m) return;
    c.zona({ k: 'aguja', x: m.x, y: m.y, sigue: m, t: c.kit.eco, suelo: 0 });
    c.impactar([m]);
  },
  w: (c) => c.zona({ k: 'burbuja', x: c.x, y: c.y, r: c.kit.radio * c.grande, t: c.kit.dura, suelo: 0 }),
  e(c) {
    const { x, y } = c.aqui();
    c.poner({ k: 'wave', x, y, r: c.kit.radio, t: 0.6 });
    G.ps.forEach((_, j) => {
      const p = posOf(j);
      if (!G.pl[j][6] && Math.hypot(p.x - x, p.y - y) < c.kit.radio) c.poner({ k: 'acelera', x: p.x, y: p.y, pi: j, t: 1 });
    });
  },
  r(c) {
    const r = c.kit.radio * c.grande;
    c.zona({ k: 'detenido', x: c.x, y: c.y, r, t: c.kit.dura });
    c.poner({ k: 'wave', x: c.x, y: c.y, r, t: 0.45 });
    c.impactar(c.enCirculo(c.x, c.y, r));
  },
};
