import { calidadDe } from '../objetos/calidad.js';
import { oroPorRepetido } from '../objetos/precios.js';

// Guarda en el perfil un objeto ganado. Uno repetido se cambia por oro y, si es de mejor calidad, reemplaza al anterior.
export function guardarObjeto(p, { it, q, sd }) {
  const nuevo = !p.items[it.id];
  if (nuevo || q > calidadDe(p, it.id).q) {
    p.items[it.id] = q ? { q, sd } : 1;
    delete p.dur[it.id]; // la pieza nueva llega al 100 %
  }
  if (!nuevo) p.gold += oroPorRepetido(it);
}
