import { WW } from '../../comun/constantes.js';
import { WH } from '../mapa.js';

// Un mapa con `arena` es un solo círculo donde se pelea por oleadas mientras la tormenta se cierra.
// Cada mapa cambia lo que quiera de estos valores en mundos.js.
export const ARENA = {
  radios: [1100, 820, 660, 540], // al empezar y después de cada oleada; el último es el del mini-jefe
  niveles: [3, 7, 10, 12], // nivel de los monstruos de cada oleada y del mini-jefe
  cierra: 18, // px por segundo
  dano: 0.03, // parte de la vida máxima por segundo fuera del círculo
  descanso: 4, // segundos entre oleadas
  juntos: 24, // monstruos vivos a la vez; los demás esperan su turno
  cofre: 0.6, // probabilidad de un cofre de oro al final
  clima: 'nieve', // con qué se dibuja lo de afuera (presentacion/dibujo/terreno.js)
  jefe: 'S', // clave en MON del mini-jefe
};
export const oleadasDe = (A) => A.radios.length - 1;
export const centroArena = () => ({ x: WW / 2, y: WH / 2 });
