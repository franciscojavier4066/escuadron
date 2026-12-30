import { CURM } from '../mundos/mapa.js';
import { nivelDePasiva } from './leer-resumen.js';
import { ROMANO } from './pasivas-catalogo.js';
import { nivelDe } from './refuerzos/catalogo.js';

// Pacto de Sangre: los enemigos pegan más a toda la sala y, a cambio, toda la sala gana más oro y más objetos.
// Un valor por nivel, desde 0. Los niveles IV y V solo se compran: el peligro es el del III y la recompensa crece.
export const PACTO = {
  dano: [0, 0.25, 0.6, 1.2, 1.2, 1.2],
  oro: [0, 0.3, 0.65, 1.1, 1.3, 1.5],
  botin: [0, 0.25, 0.5, 1, 1.2, 1.4],
};
// No se guarda en ningún lado: sale de quién está en la partida ahora, así que se va solo al terminar o si esa persona sale.
// Dos pactos no se suman: cuenta el de más nivel. En Enfrentamiento no hay.
const elMayor = (niveles) => (CURM.pvp ? 0 : Math.max(0, ...niveles));
export const nivelDelPacto = (h) => elMayor(h.pl.filter((P) => !P.left).map((P) => nivelDe(P, 'pacto')));
export const danoConPacto = (h) => 1 + PACTO.dano[nivelDelPacto(h)];
export const oroConPacto = (h) => 1 + PACTO.oro[nivelDelPacto(h)];
export const botinConPacto = (h) => 1 + PACTO.botin[nivelDelPacto(h)];

// Para las pantallas: el nivel según los datos de los jugadores que viajan por la red.
export const leerPacto = (pl) => elMayor(pl.filter((st) => !st[15]).map((st) => nivelDePasiva(st, 'pacto')));
const mas = (parte) => `+${Math.round(parte * 100)} %`;
export const textoPacto = (nivel) =>
  `Enemigos ${mas(PACTO.dano[nivel])} de daño · oro ${mas(PACTO.oro[nivel])} · objetos ${mas(PACTO.botin[nivel])}`;
export const avisoPacto = (nivel) => `⚠ Riesgo alto: Pacto ${ROMANO[nivel]}, enemigos ${mas(PACTO.dano[nivel])}`;
