import { $ } from '../comun/dom.js';

// Línea de avisos que está debajo de «Iniciar misión».
export function mostrarMensaje(t) {
  if (t) $('lobbyMsg').textContent = t;
}
