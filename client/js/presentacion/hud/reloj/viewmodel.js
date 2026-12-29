import { TIEMPO } from '../../../dominio/mundos/tiempo.js';

const dos = (n) => String(n).padStart(2, '0');
const mmss = (s) => `${Math.floor(s / 60)}:${dos(s % 60)}`;

const POCO = 10; // segundos
// En el Bastión de la Vigilia cuenta lo que falta para la siguiente oleada o para que acabe la que se pelea.
export const relojDeOleada = ({ fin, descanso, segundos }) =>
  fin || (!descanso && !segundos)
    ? { texto: '', estado: '' }
    : { texto: mmss(segundos), estado: descanso || segundos <= POCO ? 'poco' : 'bien' };
// El reloj de la misión. `limite`: segundo en que se acaba el tiempo (0 si no hay) · `ahora`: segundo de la partida.
export function vistaReloj(limite, ahora) {
  if (!limite) return { texto: '', estado: '' };
  const queda = limite - ahora;
  if (queda <= 0) return { texto: `¡Furia! +${mmss(Math.floor(-queda))}`, estado: 'furia' };
  return { texto: mmss(Math.ceil(queda)), estado: queda <= TIEMPO.aviso ? 'poco' : 'bien' };
}
