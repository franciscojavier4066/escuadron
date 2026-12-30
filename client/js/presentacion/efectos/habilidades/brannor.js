import { BRAZOS, enCruz } from '../../../dominio/partida/habilidades/objetivos.js';
import { setShake } from '../../partida/estado.js';
import { SLOTC } from '../../graficos/figuras.js';
import { luego } from '../agenda.js';
import { enemigos } from './contexto.js';

export default {
  q(c) {
    const { kit, a, i } = c;
    c.poner(
      { k: 'spin', ...c.aqui(), a, r: kit.radio - 12, c: SLOTC[i], t: kit.gira, pi: i },
      { k: 'tajo', pi: i, a: a + 1.5, h: 3, r: kit.radio, t: kit.gira },
    );
    luego(kit.gira * 0.45, () => c.impactar(c.enCirculo(c.aqui().x, c.aqui().y, kit.radio)));
  },
  w(c) {
    const { x, y } = c.aqui();
    c.zona({ k: 'estandarte', x, y, r: c.kit.radio, t: c.kit.dura, suelo: 0 });
    c.poner({ k: 'wave', x, y, r: c.kit.radio, t: 0.5 });
  },
  e(c) {
    const { x, y } = c.aqui(),
      r = c.kit.radio * c.grande;
    c.poner({ k: 'yunque', x, y, r, t: 0.55 }, { k: 'crack', x, y, h: 3.2, r, n: 8, t: 0.9 });
    c.impactar(c.enCirculo(x, y, r));
    setShake(0.18);
  },
  r(c) {
    const { x, y } = c.aqui(),
      { largo, ancho, radio } = c.kit;
    for (const b of BRAZOS) c.poner({ k: 'grieta', x, y, a: c.a + b, len: largo, w: ancho, t: 0.9 });
    c.poner({ k: 'ring', x, y, r: radio, fill: 1, t: 0.5 }, { k: 'wave', x, y, r: radio * 1.4, t: 0.5 });
    c.impactar(enemigos().filter((m) => enCruz(m, { x, y, a: c.a, ...c.kit })));
    setShake(0.45);
  },
};
