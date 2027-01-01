import { ROLES } from '../../../dominio/heroes/heroes.js';
import { leerJugador } from '../../../dominio/partida/leer-resumen.js';

// El panel de quien cayó: a quién está viendo y cuánto falta para que lo revivan.
// `sigue` es el lugar del piloto que mira la cámara; `pvp`, si es un enfrentamiento (ahí no se revive).
export function vistaEspectador({ G, idx, sigue, pvp = false }) {
  const propio = sigue === idx,
    j = leerJugador(G.pl[sigue]),
    revivir = Math.min(100, leerJugador(G.pl[idx]).revivir);
  return {
    sigue,
    propio,
    titulo: propio ? (pvp ? 'Donde caíste' : 'Tu círculo') : String(G.nm[sigue]).slice(0, 16),
    detalle: propio ? '' : `${ROLES[G.rl[sigue]]?.hn || ''} · Nv ${j.nivel}`,
    vida: propio ? null : Math.round((j.vida / j.vidaMax) * 100),
    nota: pvp ? 'Te eliminaron. Espera a que termine.' : `Caíste. Te reviven en tu círculo: ${revivir} %`,
  };
}
