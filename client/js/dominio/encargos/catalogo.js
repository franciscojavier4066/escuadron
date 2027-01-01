import { DIF } from '../mundos/dificultad.js';
import { MATS } from '../objetos/mejora.js';
import { QN } from '../objetos/calidad.js';

// Encargos (pedido de Francisco): misiones opcionales que se aceptan en el menú antes de empezar y se cumplen dentro de
// una sola partida. Entre más estrellas, más difícil y mejor recompensa.
// `meta`: [qué se cuenta, cuánto] · `gana`: hay que ganar la partida · `df`: dificultad mínima
// `sinCaer` y `sinFuria`: condiciones al ganar · `premio`: lo que se cobra al terminar (perfil/encargos.js lo entrega).
// `id` es lo que se guarda en el perfil: no cambiarlo.
const DIFICIL = 1,
  EXPERTO = 2,
  DIABOLICO = 3;
const NUCLEO = 0,
  CRISTAL = 1,
  BRASA = 2,
  ABISMO = 3; // lugares en MATS
const EPICO = 2,
  PIEZA_DIABOLICA = 3; // lugares en QN

export const ENCARGOS = [
  // ★
  { id: 'caza1', n: 'Limpieza', nivel: 1, meta: ['enemigos', 150], premio: { oro: 200 } },
  { id: 'cofres1', n: 'Buscatesoros', nivel: 1, meta: ['cofres', 2], premio: { oro: 150, alimento: 1 } },
  { id: 'subjefe1', n: 'Abrir paso', nivel: 1, meta: ['subjefes', 1], premio: { oro: 200 } },
  { id: 'nivel1', n: 'Entrenamiento', nivel: 1, meta: ['nivel', 12], premio: { oro: 150, alimento: 1 } },
  { id: 'gana1', n: 'De vuelta a casa', nivel: 1, gana: 1, premio: { oro: 250 } },
  // ★★
  { id: 'caza2', n: 'Exterminio', nivel: 2, meta: ['enemigos', 400], gana: 1, premio: { oro: 500, mat: [NUCLEO, 1] } },
  { id: 'intacto2', n: 'Siempre de pie', nivel: 2, gana: 1, sinCaer: 1, premio: { oro: 500, mat: [CRISTAL, 1] } },
  { id: 'cofres2', n: 'Saqueo completo', nivel: 2, meta: ['cofres', 5], gana: 1, premio: { oro: 450, alimento: 3 } },
  {
    id: 'rapido2',
    n: 'Contra el reloj',
    nivel: 2,
    meta: ['subjefes', 2],
    gana: 1,
    sinFuria: 1,
    premio: { oro: 500, mat: [NUCLEO, 2] },
  },
  { id: 'gana2', n: 'Un paso más', nivel: 2, gana: 1, df: DIFICIL, premio: { oro: 600, mat: [BRASA, 1] } },
  // ★★★
  { id: 'intacto3', n: 'Voluntad de hierro', nivel: 3, gana: 1, sinCaer: 1, df: DIFICIL, premio: { oro: 1000, piedra: 1 } },
  { id: 'jefe3', n: 'Cazador de jefes', nivel: 3, meta: ['jefes', 1], gana: 1, df: DIFICIL, premio: { oro: 1000, gemas: 2 } },
  {
    id: 'caza3',
    n: 'Nadie queda en pie',
    nivel: 3,
    meta: ['enemigos', 600],
    gana: 1,
    df: DIFICIL,
    premio: { oro: 1100, objeto: EPICO },
  },
  {
    id: 'reliquia3',
    n: 'Explorador perdido',
    nivel: 3,
    meta: ['reliquias', 1],
    gana: 1,
    df: DIFICIL,
    premio: { oro: 900, escamas: 3, pieles: 3 },
  },
  {
    id: 'rapido3',
    n: 'Golpe relámpago',
    nivel: 3,
    gana: 1,
    sinFuria: 1,
    df: DIFICIL,
    premio: { oro: 1000, mat: [ABISMO, 2], gemas: 1 },
  },
  // ★★★★
  { id: 'jefe4', n: 'El nido del jefe', nivel: 4, meta: ['jefes', 1], gana: 1, df: EXPERTO, premio: { oro: 2000, huevo: 1 } },
  {
    id: 'intacto4',
    n: 'Inmortal',
    nivel: 4,
    gana: 1,
    sinCaer: 1,
    df: EXPERTO,
    premio: { oro: 1800, piedra: 2, gemas: 2 },
  },
  { id: 'gana4', n: 'Pesadilla', nivel: 4, gana: 1, df: DIABOLICO, premio: { oro: 2500, objeto: PIEZA_DIABOLICA } },
  {
    id: 'rapido4',
    n: 'Sin un segundo de más',
    nivel: 4,
    gana: 1,
    sinFuria: 1,
    df: EXPERTO,
    premio: { oro: 1800, escamas: 5, pieles: 5 },
  },
  {
    id: 'leyenda4',
    n: 'Leyenda',
    nivel: 4,
    meta: ['jefes', 1],
    gana: 1,
    sinCaer: 1,
    df: DIABOLICO,
    premio: { oro: 3000, huevo: 1, piedra: 2 },
  },
];
export const NIVELES_ENCARGO = [1, 2, 3, 4];
export const ENCARGO = Object.fromEntries(ENCARGOS.map((E) => [E.id, E]));
export const delNivel = (nivel) => ENCARGOS.filter((E) => E.nivel === nivel);
export const PRECIO_CAMBIAR = 100; // oro por ver otros encargos
export const GEMAS_SIN_HUEVO = 3; // gemas de astucia en lugar del huevo, para quien ya tiene todas las mascotas

const varios = (n, uno, mas) => `${n} ${n === 1 ? uno : mas}`;
// Cómo se dice cada cuenta: completa en el menú y corta en la partida.
const METAS = {
  enemigos: { frase: (n) => `derrota a ${n} enemigos`, corto: 'Enemigos' },
  cofres: { frase: (n) => `abre ${varios(n, 'cofre', 'cofres')} con tu equipo`, corto: 'Cofres' },
  subjefes: { frase: (n) => `vence a ${varios(n, 'subjefe', 'subjefes')}`, corto: 'Subjefes' },
  nivel: { frase: (n) => `llega al nivel ${n} en la partida`, corto: 'Nivel' },
  jefes: { frase: () => 'vence al jefe de un mundo', corto: 'Vence al jefe' },
  reliquias: { frase: () => 'encuentra la reliquia escondida', corto: 'Halla la reliquia' },
};
export const nombreMeta = (E) => (E.meta ? METAS[E.meta[0]].corto : '');
export function textoEncargo(E) {
  const gana = E.gana && ['gana', E.sinCaer && 'sin caer', E.sinFuria && 'antes de la furia final'].filter(Boolean).join(' '),
    frase = [E.meta && METAS[E.meta[0]].frase(E.meta[1]), gana].filter(Boolean).join(' y '),
    donde = E.df ? ` en ${DIF[E.df].n}${E.df < DIF.length - 1 ? ' o más' : ''}` : '';
  return frase[0].toUpperCase() + frase.slice(1) + donde + '.';
}
// Cada recompensa en palabras. Sirve para lo que se promete y para lo que se entregó.
const PREMIOS = {
  oro: (n) => `💰 ${n} de oro`,
  alimento: (n) => `🍖 ${n} de alimento`,
  mat: ([i, n]) => `⚒ ${n} ${MATS[i].n}`,
  escamas: (n) => `🐉 ${varios(n, 'escama', 'escamas')}`,
  pieles: (n) => `❄ ${varios(n, 'piel', 'pieles')} de hielo`,
  gemas: (n) => `💚 ${varios(n, 'gema', 'gemas')} de astucia`,
  piedra: (n) => `💎 ${varios(n, 'piedra', 'piedras')} de dragón`,
  objeto: (q) => `🎁 Objeto ${QN[q]}`,
  huevo: () => '🥚 Huevo de mascota',
};
export const textosPremio = (premio) => Object.entries(premio).map(([k, v]) => PREMIOS[k](v));
