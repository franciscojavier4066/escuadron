// Dónde se guardan las cosas de este aparato: en las apps de Android y iPhone, su base de datos; en la web, el navegador.
// Las dos apps ofrecen `EscuadronAndroid` con leer(clave) y guardar(clave, texto).
const app = globalThis.EscuadronAndroid;

export const LUGAR = app ? 'este dispositivo' : 'este navegador';

export function leer(clave) {
  try {
    return (app ? app.leer(clave) : localStorage.getItem(clave)) ?? null;
  } catch {
    return null; // sin permiso para guardar: se juega sin memoria
  }
}
export function guardar(clave, texto) {
  try {
    if (app) app.guardar(clave, texto);
    else localStorage.setItem(clave, texto);
  } catch {
    // Sin espacio o sin permiso: la partida sigue.
  }
}
