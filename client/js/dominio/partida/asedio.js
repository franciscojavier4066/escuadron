import { WW } from '../comun/constantes.js';
import { clamp, rnd } from '../comun/util.js';
import { ASEDIO } from '../mundos/asedio.js';
import { WH, gateY } from '../mundos/mapa.js';
import { MON } from '../mundos/monstruos.js';
import { spawnMon } from './grupos.js';

export const esEnjambre = (m) => !!MON[m.t].enjambre;
// Los monstruos sin contar el enjambre: así los demonios no le quitan lugar a los retos de cada piso ni al jefe.
export const sinEnjambre = (h) => h.mons.filter((m) => !esEnjambre(m));

const jugadores = (h) => h.pl.filter((P) => !P.left).length;
const alguno = (lista) => lista[Math.floor(Math.random() * lista.length)];

export const topeDemonios = (h) => ASEDIO.demonios.tope[0] + ASEDIO.demonios.tope[1] * jugadores(h);
function salenDemonios(h, live) {
  const { grupo, lejos } = ASEDIO.demonios,
    P = alguno(live),
    faltan = topeDemonios(h) - (h.mons.length - sinEnjambre(h).length),
    a0 = rnd(0, 6.283);
  for (let i = 0; i < Math.min(faltan, grupo[0] + grupo[1] * jugadores(h)); i++) {
    spawnMon('Di');
    const m = h.mons[h.mons.length - 1],
      a = a0 + rnd(-0.5, 0.5),
      d = rnd(...lejos);
    m.x = clamp(P.x + Math.cos(a) * d, 40, WW - 40);
    m.y = clamp(P.y + Math.sin(a) * d, Math.max(40, gateY(h.gz) + 40), WH - 40);
  }
}
// Solo hacen daño: no dejan roca, ni monstruos, ni recompensa.
function caeMeteorito(h, live) {
  const { radio, aviso, dano, alHeroe, cerca } = ASEDIO.meteoritos;
  for (let i = 0; i < Math.ceil(live.length / 2); i++) {
    const P = alguno(live),
      d = Math.random() < alHeroe ? 0 : rnd(radio, cerca),
      a = rnd(0, 6.283);
    h.aw.push({
      x: clamp(P.x + Math.cos(a) * d, 60, WW - 60),
      y: clamp(P.y + Math.sin(a) * d, 60, WH - 60),
      r: radio,
      t: aviso,
      m: aviso,
      dmg: 0,
      pct: dano[h.df | 0],
      met: 1,
    });
  }
}

export function pasoAsedio(h, live, dt) {
  if (h.ex) {
    // Con el jefe vencido termina el asedio: el herrero y la nave quedan en paz.
    h.mons = sinEnjambre(h);
    return;
  }
  if (h.t < ASEDIO.inicio || !live.length) return;
  const A = (h.asedio ??= { demonios: 0, meteorito: 2 });
  A.demonios -= dt;
  if (A.demonios <= 0) {
    A.demonios = ASEDIO.demonios.cada;
    salenDemonios(h, live);
  }
  A.meteorito -= dt;
  if (A.meteorito <= 0) {
    A.meteorito = ASEDIO.meteoritos.cada[h.df | 0] * (1 - ASEDIO.meteoritos.porPiso * h.gz) * rnd(0.8, 1.2);
    caeMeteorito(h, live);
  }
}

// Viajan aparte y apretados, cuatro números por demonio (id, x, y, estado), para que quepan todos en cada mensaje.
export const infoEnjambre = (h) =>
  h.mons
    .filter(esEnjambre)
    .flatMap((m) => [
      m.id,
      Math.round(m.x),
      Math.round(m.y),
      Math.max(1, Math.ceil((m.hp / m.mh) * 100)) + (m.stun > 0 ? 128 : 0) + (m.slow > 0 ? 256 : 0),
    ]);
