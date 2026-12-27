import { ITEM } from './catalogo.js';
import { KIND } from './equipo.js';

// Cómo se ordenan los objetos en las listas. Casi siempre es su tipo; la mano secundaria se parte en dos.
const ESCUDOS = ['nucleo', 'egida', 'descudo', 'hescudo', 'broquel', 'rodelao'];
export const SEGMENTOS = [
  { id: 'botas', n: 'Botas', tipo: 'botas' },
  { id: 'casco', n: 'Cascos', tipo: 'casco' },
  { id: 'armadura', n: 'Armaduras', tipo: 'armadura' },
  { id: 'escudo', n: 'Escudos', tipo: 'mano' },
  { id: 'arma', n: 'Armas', tipo: 'arma' },
  { id: 'tomo', n: 'Tomos y orbes', tipo: 'mano' },
  { id: 'capa', n: 'Capas', tipo: 'capa' },
  { id: 'guantes', n: 'Guantes', tipo: 'guantes' },
  { id: 'cinturon', n: 'Cinturones', tipo: 'cinturon' },
  { id: 'anillo', n: 'Anillos', tipo: 'anillo' },
  { id: 'amuleto', n: 'Amuletos', tipo: 'amuleto' },
];
export function segmentoDe(id) {
  if (KIND[id] !== 'mano') return KIND[id];
  return ESCUDOS.includes(id) || ITEM[id].escudo ? 'escudo' : 'tomo';
}
// Reparte una lista en sus segmentos, sin los vacíos y sin cambiar el orden. `idDe` dice el objeto de cada elemento.
export const porSegmento = (lista, idDe) =>
  SEGMENTOS.map((s) => ({ ...s, objetos: lista.filter((x) => segmentoDe(idDe(x)) === s.id) })).filter((s) => s.objetos.length);
