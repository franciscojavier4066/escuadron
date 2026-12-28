import { alCambiarTactil } from '../comun/tactil.js';
import { iniciarBotonesTactiles, soltarAtaque } from './botones.js';
import { iniciarPalanca, soltarPalanca } from './palanca.js';

// Controles para jugar con el dedo: palanca a la izquierda y botones a la derecha.
function soltarTodo() {
  soltarPalanca();
  soltarAtaque();
}
export function iniciarControlesTactiles() {
  iniciarPalanca();
  iniciarBotonesTactiles();
  alCambiarTactil(soltarTodo);
  addEventListener('blur', soltarTodo);
  // Al girar o cambiar de aplicación el dedo puede levantarse sin avisar.
  addEventListener('resize', soltarTodo);
  document.addEventListener('visibilitychange', soltarTodo);
}
