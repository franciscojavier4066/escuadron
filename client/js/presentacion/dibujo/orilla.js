import { WW } from '../../dominio/comun/constantes.js';
import { WH } from '../../dominio/mundos/mapa.js';
import { $ } from '../comun/dom.js';
import { tactil } from '../comun/tactil.js';
import { camX, camY } from '../partida/estado.js';
import { H2, W, rectEnLienzo } from '../partida/lienzo.js';
import { librarPaneles, limiteAbajo } from './librar-paneles.js';

// Paneles a los lados que taparían la flecha: la ayuda, las barras del bastión, el registro, los botones, la tienda y el inventario.
const PANELES = ['tuto', 'defensa', 'registro', 'potbar', 'ficha', 'team', 'gshop', 'gbag'];
// En un celular las habilidades van en la esquina: se esquivan como un panel más.
const PANELES_TACTIL = [...PANELES, 'abil'];
const ABAJO_TACTIL = 60;
// Sobre las habilidades van las pasivas, cuando hay.
const barraDeAbajo = () => $($('stats').offsetHeight ? 'stats' : 'abil');

export const enPantalla = (wx, wy) => {
  const sx = wx - camX,
    sy = wy - camY;
  return sx > 30 && sx < W - 30 && sy > 60 && sy < H2 - 30;
};
// En qué punto del borde de la pantalla va la flecha hacia (wx, wy), sin tapar el equipo, el minimapa ni la barra,
// y sin que la tape un panel.
export function puntoEnOrilla(wx, wy) {
  const top = 70,
    bot = tactil() ? H2 - ABAJO_TACTIL : limiteAbajo(rectEnLienzo(barraDeAbajo()), H2, top),
    lf = 50,
    rt = W - 50,
    cxm = W / 2,
    cym = (top + bot) / 2,
    dx = wx - camX - cxm,
    dy = wy - camY - cym,
    k = Math.min((rt - cxm) / Math.abs(dx || 1e-6), (bot - cym) / Math.abs(dy || 1e-6)),
    a = Math.atan2(dy, dx),
    x = cxm + dx * k,
    tb = rectEnLienzo($('team')),
    mw = Math.min(200, W * 0.22);
  let y = cym + dy * k;
  if (tactil() && x < tb.right + 30 && y < tb.bottom + 30) y = tb.bottom + 40;
  if (x > W - mw - 40 && y < (mw * WH) / WW + 50) y = (mw * WH) / WW + 60;
  const libre = librarPaneles(
    { x, y: Math.min(y, bot) },
    (tactil() ? PANELES_TACTIL : PANELES).map((id) => rectEnLienzo($(id))),
    W,
    bot,
  );
  return { ...libre, a };
}
