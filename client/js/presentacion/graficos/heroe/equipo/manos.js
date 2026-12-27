import { dePareja } from '../../parejas/paletas.js';
import { pD, pP, pR } from '../../pixel.js';

// Lo que va en la otra mano, dibujado desde su esquina (x, y).
// Escudo con punta: [marco, principal, sombra, centro].
const escudo =
  ([marco, principal, sombra, centro]) =>
  (g, { x, y, borde }) => {
    pR(g, x, y, x + 5, y + 5, principal);
    pR(g, x + 4, y, x + 5, y + 5, sombra);
    pR(g, x, y, x + 5, y, borde ?? marco);
    pR(g, x + 1, y + 6, x + 4, y + 6, principal);
    pR(g, x + 2, y + 7, x + 3, y + 7, sombra);
    pR(g, x + 2, y + 2, x + 3, y + 4, centro);
  };
// Escudo redondo: [marco, principal, centro].
const rodela =
  ([marco, principal, centro]) =>
  (g, { x, y, borde }) => {
    pD(g, x + 3, y + 4, 3, borde ?? marco);
    pD(g, x + 3, y + 4, 2, principal);
    pR(g, x + 3, y + 3, x + 3, y + 5, centro);
    pP(g, x + 2, y + 4, centro);
  };
// Libro: [tapa, lomo, hojas, sello].
const libro =
  ([tapa, lomo, hojas, sello]) =>
  (g, { x, y, borde }) => {
    pR(g, x, y + 2, x + 5, y + 7, tapa);
    pR(g, x + 5, y + 2, x + 5, y + 7, lomo);
    pR(g, x, y + 7, x + 4, y + 7, hojas);
    pR(g, x + 2, y + 4, x + 3, y + 5, borde ?? sello);
  };
// Orbe que flota junto a la mano: [principal, sombra, luz].
const orbe =
  ([principal, sombra, luz], anillo) =>
  (g, { x, y, borde }) => {
    pD(g, x + 2, y + 3, 2, principal, sombra);
    pP(g, x + 1, y + 2, luz);
    pP(g, x + 2, y + 2, luz);
    if (anillo) for (const [dx, dy] of [[-1, 5], [0, 4], [2, 3], [4, 2], [5, 1]]) pP(g, x + dx, y + dy, anillo); // prettier-ignore
    pR(g, x + 1, y + 6, x + 3, y + 6, borde ?? luz);
  };
export const MANOS = {
  nucleo: rodela(['#7dd3fc', '#0284c7', '#e0f2fe']),
  egida: escudo(['#ede9fe', '#8b5cf6', '#5b21b6', '#f5f3ff']),
  descudo: escudo(['#fbbf24', '#dc2626', '#7f1d1d', '#fbbf24']),
  hescudo: escudo(['#f0f9ff', '#3b82c4', '#1e4e79', '#e0f2fe']),
  broquel: rodela(['#cbd5e1', '#1d4ed8', '#fde047']),
  rodelao: rodela(['#52525b', '#18181b', '#e11d48']),
  tomo: libro(['#7c3aed', '#4c1d95', '#f5f3ff', '#facc15']),
  grimorio: libro(['#e11d48', '#881337', '#fff1f2', '#fecdd3']),
  orbe: orbe(['#a78bfa', '#7c3aed', '#f5f3ff']),
  dorbe: orbe(['#f97316', '#b91c1c', '#fde68a']),
  horbe: orbe(['#60a5fa', '#1d4ed8', '#e0f2fe']),
  orbes: orbe(['#3b0764', '#1e0538', '#c084fc'], '#f0abfc'),
  ...dePareja('mano', ({ luz, principal, sombra, detalle }, familia) =>
    familia === 'penumbra' ? rodela([luz, principal, detalle]) : escudo([luz, principal, sombra, detalle]),
  ),
};
