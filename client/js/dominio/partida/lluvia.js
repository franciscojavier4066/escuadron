import { WW } from '../comun/constantes.js';
import { clamp, rnd } from '../comun/util.js';
import { WH } from '../mundos/mapa.js';

// Meteoritos pequeños que solo hacen daño: no dejan roca, ni monstruos, ni recompensa.
// Los usan el asedio de la Torre (asedio.js) y la furia final (tiempo.js). `dano`: parte de la vida máxima.
export function lanzarMeteoritos(h, live, { radio, aviso, dano, alHeroe, cerca }) {
  for (let i = 0; i < Math.ceil(live.length / 2); i++) {
    const P = live[Math.floor(Math.random() * live.length)],
      d = Math.random() < alHeroe ? 0 : rnd(radio, cerca),
      a = rnd(0, 6.283);
    h.aw.push({
      x: clamp(P.x + Math.cos(a) * d, 60, WW - 60),
      y: clamp(P.y + Math.sin(a) * d, 60, WH - 60),
      r: radio,
      t: aviso,
      m: aviso,
      dmg: 0,
      pct: dano,
      met: 1,
    });
  }
}
