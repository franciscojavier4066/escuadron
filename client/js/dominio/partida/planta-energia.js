import { energiaMaxima } from '../heroes/energia.js';
import { CURM, gateY } from '../mundos/mapa.js';
import { PLANTA_ENERGIA, lugaresDePlantas } from '../mundos/plantas-energia.js';
import { heal } from './dano.js';
import { pstats } from './estadisticas.js';
import { svEvt } from './pasivas.js';

// Las plantas de energía. Corre en la PC del anfitrión: `h.plantas` = [{ x, y, p, brota }], con `p` = segundos que llevan
// tomándola y `brota` = segundos que faltan para que vuelva a crecer (0: lista).
export function ponerPlantasEnergia(h) {
  h.plantas = lugaresDePlantas(h.mid, [...h.ch, ...(h.semillas || []), ...(h.reliquia ? [h.reliquia] : [])]).map((l) => ({
    ...l,
    p: 0,
    brota: 0,
  }));
}
const cerca = (P, l) => !P.dead && !P.bd && Math.hypot(P.x - l.x, P.y - l.y) < PLANTA_ENERGIA.cerca;
const falta = (tiene, maximo) => tiene < maximo * PLANTA_ENERGIA.llena;
const leFalta = (P) => {
  const maxima = energiaMaxima(P);
  return maxima > 0 ? falta(P.en || 0, maxima) : falta(P.hp, pstats(P).maxhp);
};
function recargar(P) {
  const maxima = energiaMaxima(P);
  if (maxima > 0) P.en = Math.min(maxima, (P.en || 0) + maxima * PLANTA_ENERGIA.energia);
  else heal(P, pstats(P).maxhp * PLANTA_ENERGIA.vida, true);
}
// A quiénes recarga: a todo el equipo. En Enfrentamiento, solo a quien la toma.
const reciben = (live, quien) => (CURM.pvp ? [quien] : live).filter((P) => !P.dead);

export function pasoPlantasEnergia(h, live, dt) {
  for (const l of h.plantas || []) {
    if (l.brota > 0) {
      l.brota = Math.max(0, l.brota - dt);
      continue;
    }
    const quien = live.find((P) => cerca(P, l) && reciben(live, P).some(leFalta));
    l.p = quien ? l.p + dt : Math.max(0, l.p - dt);
    if (!quien || l.p < PLANTA_ENERGIA.tarda) continue;
    reciben(live, quien).forEach(recargar);
    l.p = 0;
    l.brota = PLANTA_ENERGIA.brota;
    svEvt('le', l.x, l.y, h.pl.indexOf(quien));
  }
}

// Lo que viaja: [x, y, avance] de cada planta en lo que ya se puede recorrer; avance de 0 a 100, o -1 si está creciendo.
export const infoPlantasEnergia = (h) =>
  (h.plantas || [])
    .filter((l) => l.y > gateY(h.gz + 1) - 60)
    .map((l) => [l.x, l.y, l.brota > 0 ? -1 : Math.round((l.p / PLANTA_ENERGIA.tarda) * 100)]);
export const plantasEnergia = (g) =>
  (Array.isArray(g?.pe) ? g.pe : []).map(([x, y, avance]) => ({ x, y, avance: Math.max(0, avance), lista: avance >= 0 }));
// Lo mismo que `leFalta`, con los datos de un jugador ya leídos de la red (leer-resumen.js).
export const necesitaPlanta = (j) =>
  !j.caido && !j.salio && (j.energiaMax > 0 ? falta(j.energia, j.energiaMax) : falta(j.vida, j.vidaMax));
