import { conA } from '../../../dominio/comun/frases.js';
import { CURM, ZN } from '../../../dominio/mundos/mapa.js';

// «al Dragón», «a la Hidra».

// Lo mismo que dice el objetivo en la PC, en pocas palabras: en un celular va en un renglón.
export function tareaCorta(G) {
  if (G.wt) return G.sm ? '¡Victoria! Herrero y nave' : G.pt ? '¡Victoria! Nave o portal' : '¡Victoria! A la nave';
  if (G.sl && G.sl[2] < 100) return `Semilla ${G.sl[2]} %`;
  const faltaPaso = (G.gz || 0) < ZN - 1;
  if (G.zp && G.zp[0] < G.zp[1]) return `${CURM.fisuras ? 'Fisuras' : 'Grupos'} ${G.zp[0]}/${G.zp[1]}`;
  if (faltaPaso) return 'Vence al subjefe';
  return G.cat ? `Vence ${conA(CURM.guarida.jefe)}` : 'Vence al Jefe';
}
