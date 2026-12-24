import { $ } from './dom.js';

// Escucha los clics de una pantalla y llama a la acción del primer data-* que coincida, en el orden dado:
//   alPulsar('shop', { buy: (id) => … })  atiende <button data-buy="…">
export function alPulsar(id, acciones, evento = 'click') {
  $(id).addEventListener(evento, (e) => {
    for (const [dato, accion] of Object.entries(acciones)) {
      const b = e.target.closest(`[data-${dato}]`);
      if (b) return accion(b.dataset[dato], b, e);
    }
  });
}
