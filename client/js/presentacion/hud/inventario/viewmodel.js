import { QC, QN, calidadDe, idec } from '../../../dominio/objetos/calidad.js';
import { ITEMS } from '../../../dominio/objetos/catalogo.js';
import { oroPorRepetido } from '../../../dominio/objetos/precios.js';
import { segunCalidad } from '../../../dominio/objetos/segun-calidad.js';
import { mascotaPuesta } from '../../menu/equipo/mascota.js';
import { aspectoPerfil, casillasEquipo, rayosPerfil } from '../../menu/equipo/viewmodel.js';

const ESPACIOS = 16;

// Inventario de la partida. `leerMision` da { nivel, botin, heroe, piezas, mascota }; `piezas` es cuántas cuentan en esa misión
// y `mascota` la que salió con el héroe: { M, nivel } o null.
export function crearBolsaVM({ leer, leerMision }) {
  // Dice si el objeto es nuevo, mejor que el que ya tenía, o cuánto oro dará por repetido.
  function clasificar(p, objetos) {
    const vistos = new Set();
    return objetos.map(({ it, q }) => {
      const nuevo = !p.items[it.id] && !vistos.has(it.id),
        mejor = !nuevo && q > (vistos.has(it.id) ? 0 : calidadDe(p, it.id).q),
        oro = nuevo || mejor ? 0 : oroPorRepetido(it);
      if (nuevo || mejor) vistos.add(it.id);
      return {
        it: segunCalidad(it, q),
        c: QC[q],
        nota: `${q ? QN[q] : 'Nv ' + it.lv} · ${nuevo ? 'Nuevo' : mejor ? 'Mejor' : `+${oro} oro`}`,
        oro,
      };
    });
  }
  return {
    cuantos: () => leerMision().botin.length,
    estado() {
      const p = leer(),
        m = leerMision(),
        botin = clasificar(
          p,
          m.botin
            .map((c) => idec(+c || 0))
            .filter((d) => ITEMS[d.i])
            .map((d) => ({ it: ITEMS[d.i], q: d.q || 0 })),
        );
      return {
        nivel: m.nivel || 1,
        heroe: m.heroe,
        aspecto: aspectoPerfil(p, m.piezas),
        rayos: rayosPerfil(p, m.piezas),
        mascota: m.mascota ? mascotaPuesta(m.mascota.M, m.mascota.nivel) : null,
        casillas: casillasEquipo(p, m.nivel || 1, m.desgaste),
        botin,
        espacios: ESPACIOS,
        libres: Math.max(0, ESPACIOS - botin.length),
        oroRepetidos: botin.reduce((a, b) => a + b.oro, 0),
      };
    },
  };
}
