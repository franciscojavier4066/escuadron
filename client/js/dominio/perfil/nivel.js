import { MAX_POR_ESTADISTICA, PUNTOS, escribirPuntos, leerPuntos, normPuntos } from '../heroes/puntos.js';

// Nivel permanente del jugador. No es el nivel 1 a 20 del héroe, que se reinicia en cada misión.
// En el perfil, `exp` es toda la experiencia ganada y `pts` los puntos repartidos.
export const NIVEL_JUGADOR_MAXIMO = 50;
const EXP_POR_NIVEL_DE_HEROE = 10,
  EXP_POR_GANAR = 100,
  POR_DIFICULTAD = [1, 1.25, 1.5, 2];
// Lo ya jugado antes de que existiera el nivel: por cada misión y por cada victoria.
const EXP_MISION_ANTERIOR = 50,
  EXP_VICTORIA_ANTERIOR = 150;

export const expParaSubir = (nivel) => 100 + 25 * (nivel - 1);
export const puntosDe = (nivel) => nivel - 1; // cada nivel ganado da 1 punto

export function nivelDe(exp) {
  let nivel = 1,
    resto = exp;
  while (nivel < NIVEL_JUGADOR_MAXIMO && resto >= expParaSubir(nivel)) resto -= expParaSubir(nivel++);
  return { nivel, lleva: resto, pide: nivel < NIVEL_JUGADOR_MAXIMO ? expParaSubir(nivel) : null };
}
// `nivelHeroe`: el que alcanzó en la misión. Salir sin haber subido de nivel no da nada.
export const expDeMision = ({ nivelHeroe, victoria, dificultad }) =>
  Math.round(
    (EXP_POR_NIVEL_DE_HEROE * (Math.max(1, Math.min(20, nivelHeroe)) - 1) + (victoria ? EXP_POR_GANAR : 0)) *
      (POR_DIFICULTAD[dificultad] ?? 1),
  );

export const normExp = (v, tot) =>
  Math.max(0, Math.round(v == null ? EXP_MISION_ANTERIOR * (+tot.m || 0) + EXP_VICTORIA_ANTERIOR * (+tot.win || 0) : +v || 0));
export const normPts = (v, exp) => normPuntos(v, puntosDe(nivelDe(exp).nivel));

export const puntosLibres = (p) => puntosDe(nivelDe(p.exp).nivel) - Object.values(p.pts).reduce((a, n) => a + n, 0);

export function sumarExp(p, exp) {
  const antes = nivelDe(p.exp).nivel;
  p.exp += exp;
  const { nivel } = nivelDe(p.exp);
  return { exp, nivel, subio: nivel - antes, libres: puntosLibres(p) };
}
// Pone (`cuanto` 1) o quita (-1) un punto. Dice si se pudo.
export function moverPunto(p, id, cuanto) {
  const tiene = p.pts[id] || 0,
    queda = tiene + cuanto;
  if (!PUNTOS.some((x) => x.id === id) || queda < 0 || queda > MAX_POR_ESTADISTICA) return false;
  if (cuanto > 0 && puntosLibres(p) < cuanto) return false;
  p.pts = { ...p.pts, [id]: queda };
  return true;
}
// Lo que viaja al anfitrión, y cómo lo lee sin aceptar más puntos de los posibles.
export const puntosDeMision = (p) => escribirPuntos(p.pts);
export const leerPuntosDeMision = (lista) => leerPuntos(lista, puntosDe(NIVEL_JUGADOR_MAXIMO));
