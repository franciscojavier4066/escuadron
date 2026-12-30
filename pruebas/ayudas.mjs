// Ayudas para probar las reglas sin navegador ni red.
import { newHost } from '../client/js/dominio/partida/crear.js';
import { setH } from '../client/js/dominio/partida/estado.js';
import { spawnMon } from '../client/js/dominio/partida/grupos.js';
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

// El nombre de la misión lleva la hora y de él salen las rocas del mapa: con la hora de verdad, cada corrida probaba un
// mapa distinto. Aquí cada partida del archivo tiene su propia hora, siempre la misma.
let hora = Date.UTC(2026, 0, 1);
function conHoraFija(fn) {
  const ahora = Date.now;
  hora += 1000;
  Date.now = () => hora;
  try {
    return fn();
  } finally {
    Date.now = ahora;
  }
}

// Crea una partida con esos jugadores. `presencia` es lo que cada uno "envía" por la red.
export function partida(...jugadores) {
  const presencia = jugadores.map((s) => ({ ...s, x: 0, y: 0, j: 0 }));
  const h = conHoraFija(() => newHost(presencia.map((s, i) => ({ peer: 'p' + i, s }))));
  setH(h);
  presencia.forEach((s, i) => Object.assign(s, { mid: h.mid, x: h.pl[i].x, y: h.pl[i].y }));
  const publicados = [];
  conectarPuertos({ leerJugador: (id) => presencia[+id.slice(1)], publicar: (g) => publicados.push(g) });
  return { h, presencia, publicados, P: h.pl[0], S: pstats(h.pl[0]) };
}

// Pone un monstruo común a esa distancia del héroe, con vida de sobra.
export function enemigo(h, P, dx, dy = 0, mas = {}) {
  spawnMon('r');
  return Object.assign(h.mons.at(-1), { x: P.x + dx, y: P.y + dy, hp: 1e6, mh: 1e6, sp: 0, dmg: 0, ...mas });
}
export const perdio = (m) => m.mh - m.hp;
