import { WW } from '../../comun/constantes.js';
import { srng } from '../../comun/util.js';
import { CURM, WH, ZH, ZN } from '../mapa.js';

// El viento de los mapas con `viento` depende solo del reloj de la partida: no hace falta mandarla por la red.
// Cada mapa cambia lo que quiera de VIENTO en mundos.js.
export const VIENTO = {
    cada: 18,
    dura: 5,
    heroe: 70, // px por segundo que empuja a un héroe
    monstruo: 45,
    vista: 330, // hasta dónde se ve bien mientras dura; 0 no la tapa
    refugios: 0, // 1 pone fogatas donde no empuja
    electrico: 0, // 1: mientras sopla, tocar una roca da una descarga
    trae: '', // clave en MON del monstruo que llega con el viento
  },
  FOGATA = { radio: 170, energia: 1.25, porZona: 2 };

// { activa, dx, dy, falta }: `falta` son los segundos para la siguiente.
export function vientoEn(mid, t) {
  if (!CURM.viento) return null;
  const n = Math.floor(t / CURM.viento.cada),
    s = t - n * CURM.viento.cada,
    a = srng(mid + 'v' + n)() * 6.283;
  return { n, activa: n > 0 && s < CURM.viento.dura, dx: Math.cos(a), dy: Math.sin(a), falta: CURM.viento.cada - s };
}

let FOGATAS = { k: '', a: [] };
export function fogatas(mid) {
  if (!CURM.viento?.refugios) return [];
  if (FOGATAS.k === mid) return FOGATAS.a;
  const R = srng(mid + 'fogata'),
    a = [];
  for (let z = 0; z < ZN; z++)
    for (let i = 0; i < FOGATA.porZona; i++)
      a.push({
        x: WW * (i ? 0.72 : 0.28) + (R() - 0.5) * 420,
        y: WH - (z + 1) * ZH + ZH * (i ? 0.68 : 0.36) + (R() - 0.5) * 240,
      });
  FOGATAS = { k: mid, a };
  return a;
}
export const enFogata = (mid, x, y) => fogatas(mid).some((f) => Math.hypot(f.x - x, f.y - y) < FOGATA.radio);
