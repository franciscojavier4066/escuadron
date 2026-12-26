import { CURM } from '../mapa.js';

// Eclipse de la Catedral: mientras dura, los enemigos roban más vida. Depende solo del reloj de la partida.
export const ECLIPSE = {
  cada: 30, // segundos entre el inicio de uno y el siguiente
  dura: 8,
  primero: 20,
  robo: 1.5, // por cuánto se multiplica el robo de vida enemigo
};
// null si el mapa no tiene; si no, { activa, falta } con los segundos que faltan para que empiece o termine.
export function eclipseEn(t) {
  const E = CURM.eclipse;
  if (!E) return null;
  if (t < E.primero) return { activa: false, falta: E.primero - t };
  const u = (t - E.primero) % E.cada;
  return u < E.dura ? { activa: true, falta: E.dura - u } : { activa: false, falta: E.cada - u };
}
