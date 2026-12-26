import { WW } from '../../comun/constantes.js';
import { CURM, WH, ZH, ZN } from '../../mundos/mapa.js';
import { MON } from '../../mundos/monstruos.js';
import { alcanzable, tocaRoca } from '../../mundos/obstaculos.js';
import { sinEnjambre } from '../enjambre.js';
import { svEvt } from '../pasivas.js';
import { llamarEn } from '../terreno/estructuras.js';

// Defensa: en cada zona hay una semilla sana. Crece mientras haya un héroe en su círculo y, ya crecida, sale el subjefe.
// Si todos se alejan deja de crecer, pero no pierde lo avanzado.
export const SEMILLA = { radio: 190, tarda: 25, porHeroe: 0.15, oleada: 10, primera: 5, libre: 600 };

export function sembrar(h) {
  if (!CURM.semilla) return;
  h.semillas = [];
  for (let z = 0; z < ZN; z++) {
    const y0 = WH - (z + 0.5) * ZH;
    let lugar = { x: WW / 2, y: y0 };
    busca: for (let d = 0; d <= 500; d += 50)
      for (let k = 0; k < (d ? 12 : 1); k++) {
        const x = WW / 2 + Math.cos((k / 12) * 6.283) * d,
          y = y0 + Math.sin((k / 12) * 6.283) * d;
        if (tocaRoca(x, y, 70, h.mid) || !alcanzable(x, y, h.mid)) continue;
        lugar = { x, y };
        break busca;
      }
    h.semillas.push({ ...lugar, crece: 0, sig: SEMILLA.primera });
  }
}
// Los grupos no nacen junto a la semilla: la pelea de ahí la ponen sus oleadas.
export const juntoASemilla = (h, x, y) => !!h.semillas?.some((s) => Math.hypot(s.x - x, s.y - y) < SEMILLA.libre);
export function pasoSemilla(h, live, dt) {
  const s = h.semillas?.[h.gz];
  if (!s || s.crece >= 1) return;
  const cerca = live.filter((P) => !P.dead && Math.hypot(P.x - s.x, P.y - s.y) < SEMILLA.radio).length;
  if (!cerca) return;
  s.crece = Math.min(1, s.crece + (dt / SEMILLA.tarda) * (1 + SEMILLA.porHeroe * (cerca - 1)));
  if (s.crece >= 1) {
    svEvt('qs', s.x, s.y, 0, 0);
    return;
  }
  s.sig -= dt;
  if (s.sig > 0) return;
  const n = h.pl.filter((P) => !P.left).length,
    encima = sinEnjambre(h).filter(
      (m) => m.hp > 0 && !m.plant && !MON[m.t].stat && Math.hypot(m.x - s.x, m.y - s.y) < 700,
    ).length;
  // Con mucha pelea encima la siguiente oleada espera.
  if (encima > 2 + 2 * n) return;
  s.sig = SEMILLA.oleada;
  const tipos = CURM.mon[Math.min(h.gz, CURM.mon.length - 1)].filter((t) => MON[t] && t !== 'h');
  llamarEn(h, tipos[Math.floor(Math.random() * tipos.length)], 1 + n, s.x, s.y, 420);
}
// Avance de la zona para el objetivo de arriba: [porcentaje, 100].
export const avanceSemilla = (h, z) => [Math.floor((h.semillas?.[z]?.crece ?? 1) * 100), 100];
// Lo que ve la pantalla: [x, y, porcentaje] de la semilla de la zona actual.
export function infoSemilla(h) {
  const s = h.semillas?.[h.gz];
  return s ? [Math.round(s.x), Math.round(s.y), Math.floor(s.crece * 100)] : null;
}
