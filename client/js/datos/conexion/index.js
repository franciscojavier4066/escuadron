import { MODO } from './configuracion.js';
import { iniciarP2P } from './p2p.js';
import { crearSalaWeb } from './sala-web.js';
import { iniciarServidor } from './servidor.js';

export { MODO };

// Único punto por el que el juego pide servicios de fuera: 'room' (sala), 'user' y 'db' (perfil en línea).
// En Claude los da Claude. Fuera de Claude solo hay sala; el perfil se guarda en el navegador.
export async function usar(servicio) {
  if (MODO === 'claude') return (await window.claude?.use?.(servicio)) ?? null;
  return servicio === 'room' ? crearSalaWeb(MODO === 'p2p' ? iniciarP2P : iniciarServidor) : null;
}
