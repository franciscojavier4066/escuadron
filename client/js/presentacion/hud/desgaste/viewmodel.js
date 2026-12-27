import { estadoDe } from '../../../dominio/objetos/efectividad.js';

const GRAVEDAD = { bien: 0, baja: 1, nula: 2 };
const unir = (nombres) => nombres.join(', ').replace(/, ([^,]*)$/, ' y $1');

// Avisa una sola vez cuando una pieza puesta baja de 25 % y otra cuando llega a 0 %.
export function crearDesgasteVM() {
  let mision = null,
    vistos = {};
  return {
    // piezas: [{ it, efectividad }]. Devuelve los avisos nuevos para el registro.
    revisar(mid, piezas) {
      if (mid !== mision) {
        mision = mid;
        vistos = {};
      }
      const nuevas = piezas
        .map((x) => ({ n: x.it.n, id: x.it.id, efectividad: x.efectividad, estado: estadoDe(x.efectividad) }))
        .filter((x) => GRAVEDAD[x.estado] > GRAVEDAD[vistos[x.id] ?? 'bien']);
      for (const x of piezas) vistos[x.it.id] = estadoDe(x.efectividad);
      const bajas = nuevas.filter((x) => x.estado === 'baja'),
        nulas = nuevas.filter((x) => x.estado === 'nula');
      return [
        bajas.length && {
          clase: 'peligro',
          titulo: 'Equipo gastado',
          texto: `${unir(bajas.map((x) => `${x.n} (${x.efectividad} %)`))}. Repáralo en Equipo al volver.`,
        },
        nulas.length && {
          clase: 'robo',
          importante: true,
          titulo: 'Equipo en 0 %',
          texto: `${unir(nulas.map((x) => x.n))}: ya no da nada hasta que lo repares.`,
        },
      ].filter(Boolean);
    },
  };
}
