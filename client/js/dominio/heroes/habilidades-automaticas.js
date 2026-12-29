import { MON } from '../mundos/monstruos.js';
import { SOLO_A_MANO } from './basico.js';
import { ENER } from './energia.js';

// Habilidades automáticas: cuándo lanza cada una el héroe por su cuenta. Las que lo mueven de lugar las decide el jugador.
//   alcance   qué tan cerca debe estar el enemigo; apunta al más cercano
//   juntos    cuántos enemigos hacen falta dentro del alcance (un jefe basta)
//   vida      solo si alguien está por debajo de esa parte de su vida: el propio héroe o, con `aliados`, el más herido
//   revive    también si hay un compañero caído
const VARIOS = 2,
  MUCHOS = 4;
export const AUTOMATICAS = {
  luchador: { q: { alcance: 110 }, w: { alcance: 260, vida: 0.75 }, e: { alcance: 170 }, r: { alcance: 250, juntos: MUCHOS } },
  tanque: {
    q: { alcance: 220 },
    w: { alcance: 300, vida: 0.8 },
    e: { alcance: 300, juntos: VARIOS },
    r: { alcance: 200, juntos: MUCHOS },
  },
  soporte: {
    q: { alcance: 480 },
    w: { alcance: 700, vida: 0.75, aliados: 580 },
    e: { alcance: 520, juntos: VARIOS },
    r: { alcance: Infinity, vida: 0.35, aliados: Infinity, revive: 1 },
  },
  tirador: {
    q: { alcance: 600 },
    w: { alcance: 440 },
    e: { alcance: 560, juntos: VARIOS },
    r: { alcance: 700, juntos: MUCHOS },
  },
  mago: { q: { alcance: 560 }, w: { alcance: 190 }, e: { alcance: 540 }, r: { alcance: 500, juntos: MUCHOS } },
  voltra: { q: { alcance: 600 }, w: { alcance: 500, juntos: VARIOS }, r: { alcance: 500, juntos: MUCHOS } },
  kael: { q: { alcance: 130 }, w: { alcance: 130 }, e: { alcance: 180 }, r: { alcance: 300, vida: 0.35 } },
  gorrak: { q: { alcance: 140 }, w: { alcance: 300, vida: 0.8 }, e: { alcance: 200, juntos: VARIOS } },
  tempo: {
    q: { alcance: 500 },
    w: { alcance: 700, vida: 0.7, aliados: 580 },
    e: { alcance: 300, juntos: MUCHOS },
    r: { alcance: 450, juntos: MUCHOS },
  },
  sable: { q: { alcance: 700 }, e: { alcance: 540 }, r: { alcance: 700, juntos: MUCHOS } },
};
const ORDEN = ['r', 'w', 'e', 'q'];
const VIDA_PARA_PAGAR = 0.5; // quien paga con vida no ataca solo por debajo de esto

// Energía que hace falta para lanzarla sola: su costo y lo que cuesta la más cara de las otras que ya aprendió.
// La definitiva solo se reserva cuando está recargada, y al lanzarse no guarda nada: tarda mucho y sale en el momento importante.
// Sin esa reserva, la más barata se gasta la energía apenas alcanza y el jugador nunca puede usar las demás.
const energiaNecesaria = (costos, k, { aprendidas, listas }) =>
  costos[k] +
  (k === 'r' ? 0 : Math.max(0, ...aprendidas.filter((o) => o !== k && (o !== 'r' || listas.includes(o))).map((o) => costos[o])));

// Qué habilidad lanzar ahora y a dónde: { k, x, y }, o null.
//   yo { x, y, vida }   aliados [{ x, y, vida, caido }]   vida: de 0 a 1
//   aprendidas  teclas que ya tiene
//   listas    las aprendidas que están recargadas, alcance o no la energía
//   energia   la que tiene ahora
//   enemigos  [{ x, y, t, inv }]
// Si la que toca aún no tiene energía, espera a juntarla en vez de gastarla en una más barata.
export function habilidadAutomatica({ energia, ...caso }) {
  const elegida = conveniente(caso);
  return elegida && energia >= energiaNecesaria(ENER[caso.rl].c, elegida.k, caso) ? elegida : null;
}
// La primera que sirve en este momento, sin mirar la energía.
function conveniente({ rl, yo, aliados = [], listas, enemigos }) {
  const d = (p) => Math.hypot(p.x - yo.x, p.y - yo.y),
    blancos = enemigos.filter((m) => !m.inv && !SOLO_A_MANO.includes(m.t)).sort((a, b) => d(a) - d(b));
  for (const k of ORDEN) {
    const U = AUTOMATICAS[rl][k];
    if (!U || !listas.includes(k)) continue;
    if (U.revive && aliados.some((a) => a.caido)) return { k, x: yo.x, y: yo.y };
    const cerca = blancos.filter((m) => d(m) <= U.alcance);
    if (!cerca.length) continue;
    if (U.vida) {
      const heridos = [yo, ...aliados.filter((a) => !a.caido && d(a) <= (U.aliados || 0))].sort((a, b) => a.vida - b.vida);
      if (heridos[0].vida < U.vida) return { k, x: heridos[0].x, y: heridos[0].y };
      continue;
    }
    if (ENER[rl].h && yo.vida < VIDA_PARA_PAGAR) continue;
    if (cerca.length >= (U.juntos || 1) || cerca.some((m) => MON[m.t]?.boss)) return { k, x: cerca[0].x, y: cerca[0].y };
  }
  return null;
}
