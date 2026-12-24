import { $ } from '../../comun/dom.js';
import { crearPestanasVM } from './viewmodel.js';

const vm = crearPestanasVM();

function pintarPestanas() {
  const s = vm.estado();
  $('pestanas').innerHTML = s.pestanas
    .map((p) => `<button type="button" data-ir="${p.id}" ${p.abierta ? 'aria-current="page"' : ''}>${p.n}</button>`)
    .join('');
  for (const el of document.querySelectorAll('#menu [data-pestana]')) el.hidden = el.dataset.pestana !== s.abierta;
}
export function irA(id) {
  if (!vm.ir(id)) return;
  pintarPestanas();
  scrollTo(0, 0);
}
// Cualquier botón del menú con data-ir="…" lleva a esa sección.
export function iniciarPestanas() {
  $('menu').addEventListener('click', (e) => {
    const b = e.target.closest('[data-ir]');
    if (!b) return;
    irA(b.dataset.ir);
    // Al repintar las pestañas se pierde el foco del teclado: se devuelve a la que quedó abierta.
    if (b.closest('#pestanas')) document.querySelector('#pestanas [aria-current]')?.focus({ preventScroll: true });
  });
  pintarPestanas();
}
