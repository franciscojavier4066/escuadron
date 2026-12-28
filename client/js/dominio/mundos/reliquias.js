import { describir } from '../objetos/parejas/texto.js';
import { WORLDS } from './mundos.js';

// Reliquias de exploración (pedido de Francisco): una por mundo, escondida lejos del camino en cada mapa que se juega.
// Quien la recoge le da su bono a todo el equipo hasta el final de la misión.
export const RELIQUIA = {
  recoger: 70, // distancia a la que se recoge
  pista: 1100, // distancia a la que la pantalla empieza a señalarla
  oro: { nueva: 200, repetida: 60 }, // al terminar la misión, en Normal; sube con la dificultad como el demás oro
};

// `bono`: las mismas estadísticas que dan los objetos (ver partida/estadisticas.js).
export const RELIQUIAS = [
  {
    mundo: 'glaciar',
    n: 'Corazón de Eco',
    col: '#7dd3fc',
    bono: { ms: 0.05 },
    d: 'Un cristal que repite los pasos de quienes cruzaron el hielo antes que tú.',
  },
  {
    mundo: 'peste',
    n: 'Frasco del Primer Brote',
    col: '#a3e635',
    bono: { hp: 150 },
    d: 'La cura que nadie llegó a usar. Todavía burbujea.',
  },
  {
    mundo: 'tormenta',
    n: 'Diapasón del Trueno',
    col: '#facc15',
    bono: { as: 0.1 },
    d: 'Vibra un instante antes de cada rayo.',
  },
  {
    mundo: 'vacio',
    n: 'Lente del Umbral',
    col: '#c084fc',
    bono: { cdr: 0.08 },
    d: 'Quien mira por ella ve lo que está a punto de pasar.',
  },
  {
    mundo: 'carmesi',
    n: 'Relicario del Linaje',
    col: '#fb7185',
    bono: { ls: 0.04 },
    d: 'Guarda una gota de sangre que nunca se secó.',
  },
];
export const reliquiaDeMundo = (id) => RELIQUIAS.find((r) => r.mundo === id) || null;
// `w`: índice en WORLDS, como viaja por la red.
export const reliquiaDe = (w) => reliquiaDeMundo(WORLDS[w]?.id);
export const textoBono = (r) => describir(r.bono);
