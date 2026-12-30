import { MASCOTAS, NIVEL_MASCOTA, bonoDeMascota } from '../../mascotas/catalogo.js';
import { CURM } from '../../mundos/mapa.js';

// La mascota que un jugador trae a la misión: [lugar en MASCOTAS, nivel]. Llega por la red, así que se revisa.
export function leerMascota(v) {
  const M = Array.isArray(v) ? MASCOTAS[v[0]] : null,
    nivel = Math.min(NIVEL_MASCOTA, Math.floor(+v?.[1] || 0));
  return M && nivel >= 1 ? { M, i: +v[0], nivel } : null;
}
// En Enfrentamiento nadie lleva mascota: ahí solo cuentan los héroes.
export function traerMascota(P, v) {
  P.mascota = CURM.pvp ? null : leerMascota(v);
  P.bonoMascota = P.mascota ? bonoDeMascota(P.mascota.M, P.mascota.nivel) : null;
}
