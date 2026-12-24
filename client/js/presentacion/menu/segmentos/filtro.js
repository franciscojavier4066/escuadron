import { SEGMENTOS, porSegmento } from '../../../dominio/objetos/segmentos.js';

export const TODO = 'todo';

// Filtro por tipo de objeto que comparten los ViewModels del inventario y de la tienda.
export function crearFiltro(idDe) {
  let abierto = TODO;
  return {
    elegir(id) {
      if (id === TODO || SEGMENTOS.some((s) => s.id === id)) abierto = id;
    },
    aplicar(lista) {
      const grupos = porSegmento(lista, idDe),
        cuantos = (id) => grupos.find((g) => g.id === id)?.objetos.length ?? 0;
      return {
        segmento: SEGMENTOS.find((s) => s.id === abierto) ?? null,
        segmentos: [{ id: TODO, n: 'Todo' }, ...SEGMENTOS].map(({ id, n }) => ({
          id,
          n,
          cuantos: id === TODO ? lista.length : cuantos(id),
          abierto: id === abierto,
        })),
        grupos: abierto === TODO ? grupos : grupos.filter((g) => g.id === abierto),
      };
    },
  };
}
