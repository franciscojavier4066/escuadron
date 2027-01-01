import { avanceEnPartida } from '../../../dominio/encargos/avance.js';
import { nombreMeta, textosPremio } from '../../../dominio/encargos/catalogo.js';

const VACIO = { texto: '', estado: '' };

// Lo que falta por hacer, en pocas palabras: va en un renglón bajo el objetivo.
function pendiente(E, { lleva, pide }) {
  const nombre = nombreMeta(E),
    unica = ['jefes', 'reliquias'].includes(E.meta?.[0]), // no hace falta contar
    cuenta = !pide ? '' : unica ? (lleva ? '✓ ' : '') + nombre : `${nombre} ${lleva}/${pide}`,
    gana = E.gana ? ['gana', E.sinCaer && 'sin caer', E.sinFuria && 'antes de la furia'].filter(Boolean).join(' ') : '';
  return [cuenta, cuenta ? gana : gana.replace('g', 'G')].filter(Boolean).join(' y ');
}
// El renglón del encargo aceptado `E` (null si no hay). `g` es la partida y `st` los datos del jugador.
export function vistaEncargo(E, g, st) {
  if (!E || g.tu || g.pw != null || g.pvt > 0) return VACIO;
  const a = avanceEnPartida(E, g, st);
  if (a.cumplido) return { texto: '📋 ¡Encargo cumplido!', estado: 'listo' };
  if (a.fallo) return { texto: `📋 Encargo: ${a.fallo}`, estado: 'fallo' };
  return { texto: `📋 ${pendiente(E, a)}`, estado: 'va' };
}
// Avisa una sola vez por partida cuando se cumple, y cuando ya no se puede.
export function crearAvisosEncargoVM() {
  let partida = '',
    antes = '';
  return {
    revisar(mid, E, { estado }) {
      // La Catacumba sigue siendo la misma partida: su nombre es el de antes con una «c».
      if (!partida || !mid.startsWith(partida)) {
        partida = mid;
        antes = '';
      }
      const cambio = estado !== antes;
      antes = estado;
      if (!E || !cambio) return null;
      if (estado === 'listo')
        return {
          clase: 'reliquia',
          clave: 'encargo',
          importante: true,
          titulo: 'Encargo',
          texto: `¡Cumpliste «${E.n}»! Al terminar cobras: ${textosPremio(E.premio).join(', ')}.`,
          corto: '📋 ¡Encargo cumplido!',
        };
      if (estado === 'fallo')
        return {
          clase: 'peligro',
          clave: 'encargo',
          titulo: 'Encargo',
          texto: `«${E.n}» ya no se puede en esta partida. Sigue aceptado para la próxima.`,
        };
      return null;
    },
  };
}
