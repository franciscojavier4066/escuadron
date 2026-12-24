// Quién está en la sala y quién forma el escuadrón. Trabaja con lo que publica cada jugador:
//   rdy: listo para jugar · rt: cuándo se unió (el primero es el anfitrión) · mid: misión en la que está
import { ROLES } from '../heroes/heroes.js';

const MAX = 5;
const listo = (o) => o.s.rdy && ROLES[o.s.rl];
const porLlegada = (a, b) => (+a.s.rt || 0) - (+b.s.rt || 0) || (a.peer < b.peer ? -1 : 1);

// El escuadrón completo. Incluye a quien terminó la misión y sigue viendo su resumen:
// así conserva su lugar, y el anfitrión sigue siendo el mismo en la siguiente partida.
export const escuadron = (jugadores) =>
  jugadores
    .filter((o) => o.s && listo(o))
    .sort(porLlegada)
    .slice(0, MAX);

export const viendoResumen = (o) => !!o.s.mid;

// Los que entran si la misión empieza ahora.
export const paraJugar = (listos) => listos.filter((o) => !viendoResumen(o));

// Los demás de la sala: siguen en una misión o todavía no pulsan «Estoy listo».
export const fueraDelEscuadron = (jugadores) => {
  const dentro = new Set(escuadron(jugadores).map((o) => o.peer));
  return jugadores.filter((o) => o.s && !dentro.has(o.peer)).map((o) => ({ ...o, jugando: !!o.s.mid }));
};

// Al terminar una misión se sigue en el escuadrón, menos quien la abandonó o jugaba solo sin sala.
export const sigueEnEscuadron = ({ abandono, codigo, pilotos }) => !abandono && (!!codigo || pilotos > 1);
