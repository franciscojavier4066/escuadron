import { $ } from '../comun/dom.js';

// Tienda, inventario y combinaciones comparten el mismo lugar: al abrir uno se cierran los demás.
const alCerrar = {};
const PANELES = ['gshop', 'gbag', 'gcomb'];

export const estaAbierto = (id) => $(id).style.display === 'block';
// `f` se llama cuando otro panel cierra este.
export const alCerrarPanel = (id, f) => (alCerrar[id] = f);
export function cerrarPanel(id) {
  $(id).style.display = 'none';
  alCerrar[id]?.();
}
export function abrirPanel(id) {
  for (const otro of PANELES) if (otro !== id) cerrarPanel(otro);
  $(id).style.display = 'block';
}
export const cerrarPaneles = () => PANELES.forEach(cerrarPanel);
