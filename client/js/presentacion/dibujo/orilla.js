import { WW } from '../../dominio/comun/constantes.js';
import { WH } from '../../dominio/mundos/mapa.js';
import { $ } from '../comun/dom.js';
import { camX, camY } from '../partida/estado.js';
import { H2, W } from '../partida/lienzo.js';
import { librarPaneles, limiteAbajo } from './librar-paneles.js';

// Paneles a los lados que taparían la flecha: la ayuda, el registro, los botones, la tienda y el inventario.
const PANELES = ['tuto', 'registro', 'potbar', 'gshop', 'gbag'];

export const enPantalla = (wx, wy) => {
  const sx = wx - camX,
    sy = wy - camY;
  return sx > 30 && sx < W - 30 && sy > 60 && sy < H2 - 30;
};
// En qué punto del borde de la pantalla va la flecha hacia (wx, wy), sin tapar el equipo, el minimapa ni la barra,
// y sin que la tape un panel.
export function puntoEnOrilla(wx, wy) {
  const top = 70,
    bot = limiteAbajo($('bottom').querySelector('.bars').getBoundingClientRect(), H2, top),
    lf = 50,
    rt = W - 50,
    cxm = W / 2,
    cym = (top + bot) / 2,
    dx = wx - camX - cxm,
    dy = wy - camY - cym,
    k = Math.min((rt - cxm) / Math.abs(dx || 1e-6), (bot - cym) / Math.abs(dy || 1e-6)),
    a = Math.atan2(dy, dx),
    x = cxm + dx * k,
    tb = $('team').getBoundingClientRect(),
    mw = Math.min(200, W * 0.22);
  let y = cym + dy * k;
  if (x < tb.right + 30 && y < tb.bottom + 30) y = tb.bottom + 40;
  if (x > W - mw - 40 && y < (mw * WH) / WW + 50) y = (mw * WH) / WW + 60;
  const libre = librarPaneles(
    { x, y: Math.min(y, bot) },
    PANELES.map((id) => $(id).getBoundingClientRect()),
    W,
    bot,
  );
  return { ...libre, a };
}
