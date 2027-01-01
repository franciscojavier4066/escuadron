import { crearNivelVM } from '../nivel/viewmodel.js';

// Celebración del nivel de jugador nuevo. Las estadísticas suben al poner ahí mismo los puntos ganados.
export function crearSubidaVM(puerto) {
  const nivelVM = crearNivelVM(puerto);
  let desde = 1,
    alEmpezar = {}; // el total de cada estadística al abrirse, para mostrar cuánto subió
  return {
    empezar(nivelAnterior) {
      desde = nivelAnterior;
      alEmpezar = Object.fromEntries(nivelVM.estado().fichas.map((f) => [f.id, f.total]));
    },
    subir: (id) => nivelVM.mover(id, 1),
    estado() {
      const { nivel, libres, heroe, fichas } = nivelVM.estado(),
        ganados = nivel - desde;
      return {
        desde,
        nivel,
        premio: `+${ganados} ${ganados === 1 ? 'punto' : 'puntos'} de estadística`,
        aviso: libres
          ? `Elige qué subir: te ${libres === 1 ? 'queda 1 punto' : `quedan ${libres} puntos`}`
          : '¡Listo! Tus estadísticas ya subieron',
        nota: `Números de ${heroe} al empezar la misión. Los puntos valen para todos y los cambias gratis en tu nivel.`,
        salir: libres ? 'Repartir después' : 'Continuar',
        terminado: !libres,
        fichas: fichas.map(({ id, n, c, total, cadaPunto, nota, puntos, maximo, puedeSumar }) => ({
          id,
          n,
          c,
          total,
          antes: alEmpezar[id] === total ? '' : alEmpezar[id],
          detalle: puntos >= maximo ? 'Al máximo' : cadaPunto,
          nota,
          puedeSumar,
        })),
      };
    },
  };
}
