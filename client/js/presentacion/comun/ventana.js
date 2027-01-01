import { $ } from './dom.js';

// Ventana que comparten Enciclopedia, Logros, Controles, Herrero y la oferta del tutorial.
export function abrirVentana(titulo, html, pestanas = '') {
  $('enc').querySelector('.ench b').textContent = titulo;
  $('encBusca').hidden = true; // solo lo muestra la Enciclopedia
  $('encTabs').classList.remove('buscando');
  $('encTabs').innerHTML = pestanas;
  $('encC').innerHTML = html;
  $('enc').style.display = 'flex';
}
export const subirVentana = () => ($('encC').scrollTop = 0);
export const cerrarVentana = () => ($('enc').style.display = 'none');
export function iniciarVentana() {
  $('encX').addEventListener('click', cerrarVentana);
  $('enc').addEventListener('click', (e) => {
    if (e.target.id === 'enc') cerrarVentana();
  });
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || $('enc').style.display === 'none') return;
    e.preventDefault(); // la app de Android sabe así que «atrás» ya sirvió para cerrar algo
    cerrarVentana();
  });
}
