// Estadísticas base que se suben con los puntos de nivel del jugador y cuánto da cada punto.
// El orden viaja por la red: una nueva va AL FINAL.
export const PUNTOS = [
  { id: 'vida', da: 10 },
  { id: 'energia', da: 5 },
  { id: 'ataque', da: 1 },
  { id: 'armadura', da: 1 },
  { id: 'resistencia', da: 1 },
  { id: 'critico', da: 0.005 },
  { id: 'velocidad', da: 0.005 },
  { id: 'regeneracion', da: 0.001 }, // parte de la energía máxima por segundo
];
export const MAX_POR_ESTADISTICA = 10;

// Deja solo puntos válidos y no más de los que se tienen: { vida: 3, ataque: 1 }.
export function normPuntos(v, disponibles) {
  const r = {};
  let quedan = disponibles;
  for (const { id } of PUNTOS) {
    const n = Math.max(0, Math.min(MAX_POR_ESTADISTICA, quedan, Math.floor(+(v && typeof v === 'object' ? v[id] : 0) || 0)));
    if (n) r[id] = n;
    quedan -= n;
  }
  return r;
}
// Los puntos como viajan al anfitrión, [vida, energía…], y de vuelta.
export const escribirPuntos = (puntos) => PUNTOS.map(({ id }) => puntos[id] || 0);
export const leerPuntos = (lista, disponibles) =>
  normPuntos(Object.fromEntries(PUNTOS.map(({ id }, i) => [id, Array.isArray(lista) ? lista[i] : 0])), disponibles);

const DA = Object.fromEntries(PUNTOS.map(({ id, da }) => [id, da]));
// Lo que el jugador `P` de la partida gana en esa estadística.
export const porPuntos = (P, id) => (P.pts?.[id] || 0) * DA[id];
