import { ROLES } from '../../../dominio/heroes/heroes.js';
import { leerJugador } from '../../../dominio/partida/leer-resumen.js';

const notaDeCaido = ({ revivir, vuelve }) =>
  revivir > 0
    ? `Te reviven: ${Math.min(100, revivir)} %${vuelve ? ` · o vuelves solo en ${vuelve} s` : ''}`
    : `Caíste. ${vuelve ? `Vuelves solo en ${vuelve} s, con poca vida` : 'Te reviven en tu círculo'}`;
// El panel de quien cayó: a quién está viendo y cuánto falta para que vuelva.
// `sigue` es el lugar del piloto que mira la cámara; `pvp`, si es un enfrentamiento (ahí no se revive).
export function vistaEspectador({ G, idx, sigue, pvp = false }) {
  const propio = sigue === idx,
    j = leerJugador(G.pl[sigue]),
    yo = leerJugador(G.pl[idx]);
  return {
    sigue,
    propio,
    titulo: propio ? (pvp ? 'Donde caíste' : 'Tu círculo') : String(G.nm[sigue]).slice(0, 16),
    detalle: propio ? '' : `${ROLES[G.rl[sigue]]?.hn || ''} · Nv ${j.nivel}`,
    vida: propio ? null : Math.round((j.vida / j.vidaMax) * 100),
    nota: pvp ? 'Te eliminaron. Espera a que termine.' : notaDeCaido(yo),
  };
}
