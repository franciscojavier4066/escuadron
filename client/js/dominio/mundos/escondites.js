import { WW } from '../comun/constantes.js';
import { srng } from '../comun/util.js';
import { FORMAS } from './formas.js';
import { CURM, WH, ZH, ZN } from './mapa.js';
import { alcanzable, tocaRoca } from './obstaculos.js';
import { inRiver } from './rios.js';
import { centroArena } from './terreno/arena.js';
import { charcosFijos } from './terreno/charcos.js';
import { enGrieta } from './terreno/grietas.js';
import { cercaDeFranja } from './terreno/losas.js';
import { pozaEn } from './terreno/pozas.js';

// Dónde se esconde una reliquia: fuera del camino, lejos de la salida y antes del jefe final.
const CUERPO = 40,
  FUERA_DEL_CAMINO = 320, // del centro del mapa, que es por donde se avanza
  SEPARADO = 220, // de los cofres y de lo demás que ya está puesto
  LEJOS_DEL_INICIO = 900,
  CANDIDATOS = 5,
  INTENTOS = 4000;

const lejos = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Donde hay hileras de rocas a los lados, los huecos entre ellas son muy angostos para mandar ahí a nadie.
const orilla = () => 120 + 125 * (FORMAS[CURM.lay]?.paredes || 0);
const delCamino = (p) => Math.abs(p.x - WW / 2);
const peligroso = (x, y, mid) =>
  inRiver(x, y) || enGrieta(mid, x, y) || !!pozaEn(mid, x, y) || charcosFijos(mid).some((c) => lejos(c, { x, y }) < c.r);
// En una arena queda donde la tormenta llega después de la segunda oleada: hay que decidirse a ir pronto.
function enSuZona(p) {
  if (CURM.arena) {
    const d = lejos(p, centroArena());
    return d > CURM.arena.radios.at(-1) && d < CURM.arena.radios[1];
  }
  const inicio = { x: WW / 2, y: WH - 260 };
  return lejos(p, inicio) > LEJOS_DEL_INICIO && (ZN < 2 || p.y > ZH); // la última zona es la del jefe
}

// Donde cabe algo que hay que ir a buscar: sin rocas ni peligros fijos encima, y con camino para llegar.
export const sueloLibre = (p, cuerpo, mid) =>
  !tocaRoca(p.x, p.y, cuerpo, mid) &&
  !cercaDeFranja(p.y, cuerpo) &&
  alcanzable(p.x, p.y, mid) &&
  ![
    [0, 0],
    [cuerpo, 0],
    [-cuerpo, 0],
    [0, cuerpo],
    [0, -cuerpo],
  ].some(([a, b]) => peligroso(p.x + a, p.y + b, mid));
export function sirveDeEscondite(p, mid, ocupados = []) {
  return (
    p.x > orilla() &&
    p.x < WW - orilla() &&
    p.y > 120 &&
    p.y < WH - 120 &&
    p.y % ZH > 140 &&
    p.y % ZH < ZH - 140 &&
    delCamino(p) >= FUERA_DEL_CAMINO &&
    enSuZona(p) &&
    sueloLibre(p, CUERPO, mid) &&
    !ocupados.some((o) => lejos(o, p) < SEPARADO)
  );
}
// Sale de la semilla de la misión: el mismo mapa la esconde siempre en el mismo lugar. De varios sitios buenos se queda
// con el más apartado del camino. En los últimos intentos ya no pide separación, para que nunca falte.
export function buscarEscondite(mid, ocupados = []) {
  const R = srng(mid + 'reliquia'),
    buenos = [];
  for (let k = 0; k < INTENTOS && buenos.length < CANDIDATOS; k++) {
    const p = { x: Math.round(R() * WW), y: Math.round(R() * WH) },
      exige = k < INTENTOS * 0.75;
    if (!exige && buenos.length) break;
    if (sirveDeEscondite(p, mid, exige ? ocupados : [])) buenos.push(p);
  }
  return buenos.sort((a, b) => delCamino(b) - delCamino(a))[0] || null;
}
