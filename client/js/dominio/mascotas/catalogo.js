import { DIF } from '../mundos/dificultad.js';
import { WORLDS } from '../mundos/mundos.js';
import { describir } from '../objetos/parejas/texto.js';

// Mascotas (pedido de Francisco): un animal por cada mundo con jefe. Acompaña al héroe, le da un bono y ataca sola.
// El orden viaja por la red y `mundo` es lo que se guarda en el perfil: las nuevas van al final.
// `bono`: lo propio de cada una, además de la BASE que dan todas: [en nivel 1, lo que suma cada nivel], con las mismas estadísticas que los objetos (partida/estadisticas.js).
// `golpe`: qué hace su ataque además de dañar (partida/mascotas/ataque.js).
export const MASCOTAS = [
  {
    mundo: 'ceniza',
    n: 'Zorro de Ceniza',
    col: '#fb923c',
    bono: { dmg: [0.02, 0.005] },
    golpe: 'quema',
    d: 'Su mordida quema.',
  },
  {
    mundo: 'peste',
    n: 'Sapo de Ciénaga',
    col: '#a3e635',
    bono: { hp: [40, 15] },
    golpe: 'envenena',
    d: 'Su lengua envenena.',
  },
  {
    mundo: 'glaciar',
    n: 'Pingüino de Escarcha',
    col: '#7dd3fc',
    bono: { ar: [5, 1], mr: [5, 1] },
    golpe: 'frena',
    d: 'Su picotazo helado frena.',
  },
  {
    mundo: 'abismo',
    n: 'Cuervo del Abismo',
    col: '#f43f5e',
    bono: { crit: [0.02, 0.005] },
    golpe: 'acecha',
    d: 'Pega el doble a jefes y subjefes.',
  },
  {
    mundo: 'tormenta',
    n: 'Halcón del Trueno',
    col: '#facc15',
    bono: { as: [0.04, 0.01] },
    golpe: 'rayo',
    d: 'Su rayo golpea a 3 enemigos.',
  },
  {
    mundo: 'vacio',
    n: 'Gato del Vacío',
    col: '#c084fc',
    bono: { cdr: [0.02, 0.005] },
    golpe: 'aturde',
    d: 'Su zarpazo aturde un instante. A los jefes no.',
  },
  {
    mundo: 'carmesi',
    n: 'Murciélago Carmesí',
    col: '#fb7185',
    bono: { ls: [0.01, 0.002] },
    golpe: 'sangra',
    d: 'Te cura cada vez que muerde.',
  },
  {
    mundo: 'vigilia',
    n: 'Mastín de la Vigilia',
    col: '#fbbf24',
    bono: { sh: [40, 12] },
    golpe: 'protege',
    d: 'Te cubre con un escudo cada vez que muerde.',
  },
];
// Estadísticas base que da cualquier mascota. Son pocas a propósito (pedido de Francisco).
const BASE = { hp: [20, 5], atk: [2, 0.5] };
export const NIVEL_MASCOTA = 10;
export const HAMBRE = {
  llena: 100,
  gasta: 25, // por misión acompañando al héroe; en 0 se queda en casa y no ayuda
  racion: 25, // lo que llena un alimento
  precio: 150, // oro de un alimento en el menú
};
// Suerte de cada jugador de que el jefe final suelte el huevo de su mundo, por dificultad. En Normal no hay huevos.
export const PROB_HUEVO = [0, 0.25, 0.35, 0.5];
export const HUEVO_REPETIDO = 2; // alimentos que da un huevo que ya tenías
// Gema de astucia (reglas de Francisco): solo la sueltan los jefes desde Difícil, con 20 % de base; más difícil o con menos
// objetos puestos, más probable. Cada jugador prueba suerte con el jefe final de cada mapa.
export const ASTUCIA = {
  prob: [0, 0.2, 0.3, 0.4], // por dificultad, con todos los objetos que esa dificultad deja usar
  porObjetoMenos: 0.03, // suma por cada objeto que lleves de menos
};
export const probAstucia = (df, objetos) =>
  ASTUCIA.prob[df] ? ASTUCIA.prob[df] + ASTUCIA.porObjetoMenos * Math.max(0, DIF[df].sl - objetos) : 0;
// Para explicarla en los menús: por cada dificultad que las suelta, la suerte con todo puesto, con `objetos` y sin ninguno.
export const tablaAstucia = (objetos = 0) =>
  DIF.map((D, df) => ({
    n: D.n,
    maximo: D.sl,
    llena: probAstucia(df, D.sl),
    tuya: probAstucia(df, Math.min(objetos, D.sl)),
    vacia: probAstucia(df, 0),
  })).filter((f) => f.llena);

export const lugarDeMascota = (mundo) => MASCOTAS.findIndex((M) => M.mundo === mundo);
export const mascotaDe = (mundo) => MASCOTAS[lugarDeMascota(mundo)] || null;
export const mundoDe = (M) => WORLDS.find((W) => W.id === M.mundo);
// El huevo sale en el último mapa de cada mundo, que es el de su jefe.
export const mapaDelHuevo = (M) => mundoDe(M).maps.at(-1);
export const lugarDelHuevo = (M) => {
  const mapa = mapaDelHuevo(M).n,
    mundo = mundoDe(M).n;
  return mapa === mundo ? mundo : `${mapa} (${mundo})`;
};
// Lo que cuesta subir desde cada nivel (el primero es del 1 al 2).
const GEMAS_POR_NIVEL = [1, 1, 1, 1, 2, 2, 2, 3, 3],
  ORO_POR_NIVEL = 400; // por el nivel que tiene
export const costoDeNivel = (nivel) =>
  nivel < NIVEL_MASCOTA ? { gemas: GEMAS_POR_NIVEL[nivel - 1], oro: ORO_POR_NIVEL * nivel } : null; // null: está al máximo
export function bonoDeMascota(M, nivel) {
  const total = {};
  for (const [k, [base, sube]] of [...Object.entries(M.bono), ...Object.entries(BASE)])
    total[k] = (total[k] || 0) + base + sube * (nivel - 1);
  return total;
}
export const textoBonoMascota = (M, nivel) => describir(bonoDeMascota(M, nivel));
