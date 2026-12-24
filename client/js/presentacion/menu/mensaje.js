import { $ } from '../comun/dom.js';

const DURA = 5000;
let espera = 0;

// Aviso corto sobre la barra de la misión: qué compraste, qué cambiaste o por qué no se pudo.
export function mostrarMensaje(t) {
  if (!t) return;
  $('menuAviso').textContent = t;
  clearTimeout(espera);
  espera = setTimeout(() => ($('menuAviso').textContent = ''), DURA);
}
