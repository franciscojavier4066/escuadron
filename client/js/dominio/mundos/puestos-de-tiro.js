import { WW } from '../comun/constantes.js';
import { rnd } from '../comun/util.js';
import { FRANCO } from './francotiradores.js';
import { CURM, WH, ZH, mapOf } from './mapa.js';
import { alcanzable, tocaRoca } from './obstaculos.js';
import { inRiver } from './rios.js';
import { centroArena } from './terreno/arena.js';
import { cercaDeFranja } from './terreno/losas.js';

// Desde dónde dispara un francotirador: en los flancos de su zona y, si se puede, junto a una roca que lo cubra.
const CUERPO = 26,
  FLANCO = [130, 780], // distancia a la orilla del mapa
  COBERTURA = 130,
  INTENTOS = 240;

const lejos = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const cubierto = (p, mid) => mapOf(mid).some((o) => lejos(o, p) < o.r + COBERTURA);
// En una arena se quedan dentro del círculo más chico: ir por ellos no debe costar vida.
const enArena = (p) => !CURM.arena || lejos(p, centroArena()) < Math.min(...CURM.arena.radios) * 0.85;

export function sirveDePuesto(p, zona, mid) {
  const abajo = WH - zona * ZH;
  return (
    p.x > 60 &&
    p.x < WW - 60 &&
    p.y > abajo - ZH + 140 &&
    p.y < abajo - 140 &&
    lejos(p, { x: WW / 2, y: WH - 260 }) > FRANCO.lejosDelInicio * (CURM.arena ? 0.5 : 1) &&
    enArena(p) &&
    !tocaRoca(p.x, p.y, CUERPO, mid) &&
    !inRiver(p.x, p.y) &&
    !cercaDeFranja(p.y, 40) &&
    alcanzable(p.x, p.y, mid)
  );
}

// `lado`: -1 izquierda, 1 derecha. `ocupados`: puntos de los que debe quedar separado. `desde`: de dónde viene y hasta
// dónde puede ir, { x, y, min, max }. Primero pide todo; si no encuentra, va soltando la cobertura, el flanco y lo demás.
export function buscarPuesto({ zona, lado, mid, ocupados = [], desde = null }) {
  const arriba = WH - (zona + 1) * ZH;
  for (let k = 0; k < INTENTOS; k++) {
    const flanco = k < INTENTOS * 0.6,
      d = flanco ? rnd(...FLANCO) : rnd(80, WW - 80),
      p = { x: lado < 0 ? d : WW - d, y: rnd(arriba + 140, arriba + ZH - 140) };
    if (!sirveDePuesto(p, zona, mid)) continue;
    if (k < INTENTOS * 0.3 && !cubierto(p, mid)) continue;
    if (k < INTENTOS * 0.8) {
      if (ocupados.some((o) => lejos(o, p) < FRANCO.separados)) continue;
      if (desde && (lejos(desde, p) < desde.min || lejos(desde, p) > desde.max)) continue;
    }
    return p;
  }
  return null;
}
