import { SVE } from '../partida/pasivas-catalogo.js';

// Combinaciones de pasivas que el jugador ya descubrió: lista de ids guardada en el perfil.
export const normComb = (v) => (Array.isArray(v) ? SVE.map((E) => E.id).filter((id) => v.includes(id)) : []);

// `evos` son los índices de SVE que el jugador tiene en la partida. Devuelve solo los ids nuevos.
export const porDescubrir = (comb, evos) =>
  (Array.isArray(evos) ? evos : []).map((e) => SVE[e]?.id).filter((id) => id && !comb.includes(id));
