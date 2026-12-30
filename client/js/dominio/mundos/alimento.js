import { srng } from '../comun/util.js';
import { sueloLibre } from './escondites.js';
import { CURM, ZN } from './mapa.js';
import { sitioEnZona } from './plantas.js';
import { estorbaDefensa } from './vigilia/defensa.js';

// Alimento para mascotas que se encuentra dentro de los mapas. Se recoge al tocarlo y da uno a cada jugador.
export const ALIMENTO = {
  recoger: 60, // distancia a la que se recoge
  porMapa: 2, // uno por zona, en zonas distintas; en las arenas y en la Vigilia, uno solo
};
const CUERPO = 26,
  SEPARADO = 200,
  INTENTOS = 1500;
const lejos = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function zonas(R) {
  if (CURM.arena || CURM.vigilia) return [0];
  const quedan = Array.from({ length: ZN }, (_, z) => z);
  return Array.from({ length: Math.min(ALIMENTO.porMapa, ZN) }, () => quedan.splice(Math.floor(R() * quedan.length), 1)[0]);
}
// Sale de la semilla de la misión. En los últimos intentos ya no pide separación, para que no falte.
export function lugaresDeAlimento(mid, ocupados = []) {
  const R = srng(mid + 'alimento'),
    L = [];
  for (const z of zonas(R))
    for (let k = 0; k < INTENTOS; k++) {
      const p = sitioEnZona(R, z);
      if (!sueloLibre(p, CUERPO, mid) || (CURM.vigilia && estorbaDefensa({ ...p, r: CUERPO }))) continue;
      if (k < INTENTOS * 0.75 && ocupados.some((o) => lejos(o, p) < SEPARADO)) continue;
      L.push(p);
      break;
    }
  return L;
}
