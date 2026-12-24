// Puertos: lo que las reglas necesitan de fuera, sin saber quién lo da.
//   leerJugador(id) -> lo último que envió ese jugador (posición, equipo y acciones)
//   publicar(estado) -> reparte el estado de la partida a la sala
// principal.js los conecta con la capa de datos.
export const puertos = { leerJugador: () => null, publicar() {} };
export function conectarPuertos(p) {
  Object.assign(puertos, p);
}
