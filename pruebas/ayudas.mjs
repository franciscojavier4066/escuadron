// Ayudas para probar las reglas sin navegador ni red.
import { newHost } from '../client/js/dominio/partida/crear.js';
import { setH } from '../client/js/dominio/partida/estado.js';
import { pstats } from '../client/js/dominio/partida/estadisticas.js';
import { conectarPuertos } from '../client/js/dominio/partida/puertos.js';

// Azar repetible: la misma semilla da siempre la misma partida.
export function semilla(n) {
  let s = n >>> 0;
  Math.random = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
export const siempre = (v) => {
  Math.random = () => v;
};

export const jugador = (rl, mas = {}) => ({ nm: rl, rl, lo: [], lq: [], lg: [], ru: null, df: 0, wm: [0, 0], act: [], ...mas });

// Crea una partida con esos jugadores. `presencia` es lo que cada uno "envía" por la red.
export function partida(...jugadores) {
  const presencia = jugadores.map((s) => ({ ...s, x: 0, y: 0, j: 0 }));
  const h = newHost(presencia.map((s, i) => ({ peer: 'p' + i, s })));
  setH(h);
  presencia.forEach((s, i) => Object.assign(s, { mid: h.mid, x: h.pl[i].x, y: h.pl[i].y }));
  const publicados = [];
  conectarPuertos({ leerJugador: (id) => presencia[+id.slice(1)], publicar: (g) => publicados.push(g) });
  return { h, presencia, publicados, P: h.pl[0], S: pstats(h.pl[0]) };
}
