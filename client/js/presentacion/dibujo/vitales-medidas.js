import { MAXLV } from '../../dominio/comun/constantes.js';
import { leerJugador } from '../../dominio/partida/leer-resumen.js';

const parte = (n, total) => (total > 0 ? Math.max(0, Math.min(1, n / total)) : 0);

// Cuánto se llena cada barra del héroe, de 0 a 1. Solo hace cuentas. `energia` es null si el héroe no usa energía.
export function medidasVitales(st) {
  const j = leerJugador(st);
  return {
    nivel: j.nivel,
    xp: j.nivel >= MAXLV ? 1 : parte(j.xp, 100),
    vida: parte(j.vida, j.vidaMax),
    escudo: parte(j.escudo, j.vidaMax),
    energia: j.energiaMax ? parte(j.energia, j.energiaMax) : null,
  };
}
