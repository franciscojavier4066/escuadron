import { ENER } from '../dominio/heroes/energia.js';
import { DMGT } from '../dominio/heroes/habilidades.js';
import { DUPDM, DUPHP } from '../dominio/partida/crear.js';

export const costTxt = (rl, k) => {
  const E = ENER[rl],
    c = E.c[k],
    h = E.h ? Math.round(E.h[k] * 100) : 0;
  return [c ? c + ' energía' : '', h ? h + ' % vida' : ''].filter(Boolean).join(' + ');
};
export const abDmgTxt = (rl, k) => {
  const d = (DMGT[rl] || {})[k];
  return d ? ` · Daño: ${d[1] + d[2]} + ${Math.round(d[0] * 100)} % de tu ataque${d[3] ? ' (×' + d[3] + ')' : ''}` : '';
};
export const dupMsg = (d) =>
  `Rol repetido (${d.txt}): los monstruos tienen +${Math.round(DUPHP * d.n * 100)} % de vida y +${Math.round(DUPDM * d.n * 100)} % de daño.`;
