import { WW } from '../comun/constantes.js';
import { srng } from '../comun/util.js';
import { sueloLibre } from './escondites.js';
import { CURM, WH, ZH, ZN, inicioDelMapa } from './mapa.js';
import { centroArena } from './terreno/arena.js';
import { centroVigilia, estorbaDefensa } from './vigilia/defensa.js';

// Plantas de energía y de vida (pedido de Francisco): se toman como los cofres, quedándose junto a ellas, sin golpearlas,
// y ayudan a todo el equipo.
export const TOMAR_PLANTA = {
  cerca: 85, // a esta distancia se toma, igual que un cofre
  tarda: 1.5, // segundos que hay que quedarse
  llena: 0.95, // si todos tienen al menos esta parte, no se gasta
};
export const PLANTA_ENERGIA = {
  n: 'Planta de energía',
  col: '#38bdf8',
  energia: 0.5, // parte de la energía máxima que da a cada héroe
  vida: 0.2, // parte de la vida máxima para quien no usa energía (Kael), como la poción de energía
  brota: 60, // segundos hasta que se puede volver a tomar
  enAbierto: 1, // cuántas hay en las arenas y en la Vigilia; en los demás mapas, una por zona
};
export const PLANTA_VIDA = {
  n: 'Planta de vida',
  col: '#4ade80',
  vida: 0.25, // parte de la vida máxima que cura a cada héroe
  vidaQuien: 0.45, // y a quien la toma
  brota: 40,
  enAbierto: 2,
};
// El orden es el número con el que viaja cada tipo.
export const TIPOS_DE_PLANTA = ['energia', 'vida'];
export const PLANTAS = { energia: PLANTA_ENERGIA, vida: PLANTA_VIDA };
const CUERPO = 30,
  SEPARADA = 260, // de los cofres y de lo demás que ya está puesto
  LEJOS_DEL_INICIO = 450,
  INTENTOS = 1500;

const lejos = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// En una arena queda dentro del último círculo; en la Vigilia, cerca del campamento. En lo demás, una en cada zona.
export function sitioEnZona(R, z) {
  const enCirculo = (c, r0, r1) => {
    const a = R() * 6.283,
      d = r0 + R() * (r1 - r0);
    return { x: Math.round(c.x + Math.cos(a) * d), y: Math.round(c.y + Math.sin(a) * d) };
  };
  if (CURM.arena) return enCirculo(centroArena(), 0, CURM.arena.radios.at(-1) - 80);
  if (CURM.vigilia) return enCirculo(centroVigilia(), 350, 900);
  return { x: Math.round(200 + R() * (WW - 400)), y: Math.round(WH - (z + 1) * ZH + 220 + R() * (ZH - 440)) };
}
const cuantas = (tipo) => (CURM.arena || CURM.vigilia ? PLANTAS[tipo].enAbierto : ZN);

// Sale de la semilla de la misión. En los últimos intentos ya no pide separación, para que no falte.
export function lugaresDePlantas(mid, tipo, ocupados = []) {
  const R = srng(mid + tipo),
    inicio = inicioDelMapa(),
    L = [];
  for (let z = 0; z < cuantas(tipo); z++)
    for (let k = 0; k < INTENTOS; k++) {
      const p = sitioEnZona(R, z),
        exige = k < INTENTOS * 0.75;
      if (!sueloLibre(p, CUERPO, mid) || (CURM.vigilia && estorbaDefensa({ ...p, r: CUERPO }))) continue;
      if (
        exige &&
        (lejos(p, inicio) < (CURM.arena ? 0 : LEJOS_DEL_INICIO) || [...ocupados, ...L].some((o) => lejos(o, p) < SEPARADA))
      )
        continue;
      L.push(p);
      break;
    }
  return L;
}
