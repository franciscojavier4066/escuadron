import { luego } from '../agenda.js';

// Siluetas que el héroe va dejando mientras se desliza.
export function rastro(c, cuantas) {
  for (let n = 0; n < cuantas; n++) luego(n * 0.045, () => c.sombra({ ...c.aqui(), t: 0.34 }));
}
