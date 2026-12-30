import { encadenar, esElite, masCercano, rebotar } from '../../../dominio/partida/habilidades/objetivos.js';
import { setShake } from '../../partida/estado.js';
import { luego } from '../agenda.js';
import { bolt } from '../crear.js';
import { enemigos } from './contexto.js';

export default {
  q(c) {
    const lista = enemigos();
    let { x, y } = c.aqui();
    encadenar(lista, masCercano(lista, c.x, c.y, c.kit.busca), c.kit.saltos, c.kit.salta).forEach((m, n) => {
      const [px, py] = [x, y];
      luego(n * 0.05, () => {
        bolt(px, py - 8, m.x, m.y, n ? '#7dd3fc' : '#e0f2fe', 0.26);
        c.impactar([m]);
      });
      ({ x, y } = m);
    });
  },
  w: (c) => c.zona({ k: 'jaula', x: c.x, y: c.y, r: c.kit.radio * c.grande, t: c.kit.dura, suelo: 0 }),
  e(c) {
    c.sombra({ x: c.x0, y: c.y0, t: c.kit.dura, zona: c.i + 'e', firme: 1, tinte: '#7dd3fc' });
    c.zona({ k: 'electrico', x: c.x0, y: c.y0, r: 40, t: c.kit.dura, suelo: 0 });
    bolt(c.x0, c.y0, c.destino.x, c.destino.y, '#7dd3fc', 0.25);
    luego(0.18, () => c.poner({ k: 'electrico', ...c.aqui(), pi: c.i, r: 46, t: 0.35 }));
  },
  r(c) {
    let { x, y } = c.aqui();
    rebotar(enemigos(), { x, y }, c, c.kit).forEach(({ m }, n) => {
      const [px, py] = [x, y];
      luego(n * 0.07, () => {
        bolt(px, py - 8, m.x, m.y, '#a5b4fc', 0.3);
        c.poner({ k: 'relampago', x: m.x, y: m.y, lado: ((n * 37) % 90) - 45, elite: esElite(m), t: 0.34 });
        c.impactar([m]);
      });
      ({ x, y } = m);
    });
    setShake(0.25);
  },
};
