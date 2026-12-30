import { energiaMaxima } from '../heroes/energia.js';
import { CURM, gateY } from '../mundos/mapa.js';
import { PLANTAS, TIPOS_DE_PLANTA, TOMAR_PLANTA, lugaresDePlantas } from '../mundos/plantas.js';
import { heal } from './dano.js';
import { pstats } from './estadisticas.js';
import { svEvt } from './pasivas.js';

// Las plantas de energía y de vida. Corre en la PC del anfitrión: `h.plantas` = [{ tipo, x, y, p, brota }], con `p` =
// segundos que llevan tomándola y `brota` = segundos que faltan para que vuelva a crecer (0: lista).
export function ponerPlantas(h) {
  const ocupados = [...h.ch, ...(h.semillas || []), ...(h.reliquia ? [h.reliquia] : [])];
  h.plantas = [];
  for (const tipo of TIPOS_DE_PLANTA)
    h.plantas.push(...lugaresDePlantas(h.mid, tipo, [...ocupados, ...h.plantas]).map((l) => ({ ...l, tipo, p: 0, brota: 0 })));
}
const cerca = (P, l) => !P.dead && !P.bd && Math.hypot(P.x - l.x, P.y - l.y) < TOMAR_PLANTA.cerca;
const falta = (tiene, maximo) => tiene < maximo * TOMAR_PLANTA.llena;
// La de energía le da vida a quien no usa energía.
const daEnergia = (tipo, energiaMax) => tipo === 'energia' && energiaMax > 0;
const leFalta = (P, tipo) => {
  const maxima = energiaMaxima(P);
  return daEnergia(tipo, maxima) ? falta(P.en || 0, maxima) : falta(P.hp, pstats(P).maxhp);
};
function recargar(P, tipo, laToma) {
  const maxima = energiaMaxima(P),
    { energia, vida, vidaQuien = vida } = PLANTAS[tipo];
  if (daEnergia(tipo, maxima)) P.en = Math.min(maxima, (P.en || 0) + maxima * energia);
  else heal(P, pstats(P).maxhp * (laToma ? vidaQuien : vida), true);
}
// A quiénes ayuda: a todo el equipo. En Enfrentamiento, solo a quien la toma.
const reciben = (live, quien) => (CURM.pvp ? [quien] : live).filter((P) => !P.dead);

export function pasoPlantas(h, live, dt) {
  for (const l of h.plantas || []) {
    if (l.brota > 0) {
      l.brota = Math.max(0, l.brota - dt);
      continue;
    }
    const quien = live.find((P) => cerca(P, l) && reciben(live, P).some((Q) => leFalta(Q, l.tipo)));
    l.p = quien ? l.p + dt : Math.max(0, l.p - dt);
    if (!quien || l.p < TOMAR_PLANTA.tarda) continue;
    for (const P of reciben(live, quien)) recargar(P, l.tipo, P === quien);
    l.p = 0;
    l.brota = PLANTAS[l.tipo].brota;
    svEvt('le', l.x, l.y, h.pl.indexOf(quien), TIPOS_DE_PLANTA.indexOf(l.tipo));
  }
}

// Lo que viaja: [x, y, avance, tipo] de cada planta en lo que ya se puede recorrer; avance de 0 a 100, o -1 si está
// creciendo. `tipo` es su lugar en TIPOS_DE_PLANTA.
export const infoPlantas = (h) =>
  (h.plantas || [])
    .filter((l) => l.y > gateY(h.gz + 1) - 60)
    .map((l) => [l.x, l.y, l.brota > 0 ? -1 : Math.round((l.p / TOMAR_PLANTA.tarda) * 100), TIPOS_DE_PLANTA.indexOf(l.tipo)]);
export const plantasDe = (g) =>
  (Array.isArray(g?.pe) ? g.pe : []).map(([x, y, avance, tipo]) => ({
    x,
    y,
    avance: Math.max(0, avance),
    lista: avance >= 0,
    tipo: TIPOS_DE_PLANTA[tipo] || 'energia',
  }));
// Lo mismo que `leFalta`, con los datos de un jugador ya leídos de la red (leer-resumen.js).
export const necesitaPlanta = (j, tipo) =>
  !j.caido && !j.salio && (daEnergia(tipo, j.energiaMax) ? falta(j.energia, j.energiaMax) : falta(j.vida, j.vidaMax));
