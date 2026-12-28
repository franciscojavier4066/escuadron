import { ROLES } from '../../../dominio/heroes/heroes.js';
import { ITEM } from '../../../dominio/objetos/catalogo.js';
import { coleccionReliquias } from '../../../dominio/perfil/reliquias.js';

export function crearHistorialVM({ leer }) {
  return {
    estado() {
      const p = leer(),
        { tot, hist } = p,
        reliquias = coleccionReliquias(p);
      return {
        totales: [
          { n: 'Misiones', v: tot.m },
          { n: 'Victorias', v: tot.win },
          { n: 'Mejor zona', v: tot.best },
          { n: 'Monstruos', v: tot.k },
          { n: 'Reliquias', v: `${reliquias.filter((r) => r.veces).length}/${reliquias.length}` },
        ],
        // Fecha, rol, resultado, zona, nivel, monstruos, oro y objetos
        misiones: hist.map((h) => [
          h.d,
          ROLES[h.rl]?.n || '',
          h.r,
          +h.w || 0,
          +h.lvl || 1,
          +h.k || 0,
          +h.g || 0,
          (h.it || []).map((id) => ITEM[id]?.n || id).join(', ') || '—',
        ]),
      };
    },
  };
}
