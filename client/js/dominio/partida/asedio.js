import { rnd } from '../comun/util.js';
import { ASEDIO } from '../mundos/asedio.js';
import { cuantosEnjambre, ponerCerca, sinEnjambre } from './enjambre.js';
import { lanzarMeteoritos } from './lluvia.js';
import { enemigosConPacto } from './pacto.js';

const jugadores = (h) => h.pl.filter((P) => !P.left).length;
const porJugador = ([base, cada], h) => Math.round((base + cada * jugadores(h)) * enemigosConPacto(h));
const alguno = (lista) => lista[Math.floor(Math.random() * lista.length)];

export const topeDemonios = (h) => porJugador(ASEDIO.demonios.tope, h);
function salenDemonios(h, live) {
  const { grupo, lejos } = ASEDIO.demonios,
    P = alguno(live),
    faltan = topeDemonios(h) - cuantosEnjambre(h),
    a0 = rnd(0, 6.283);
  for (let i = 0; i < Math.min(faltan, porJugador(grupo, h)); i++) ponerCerca(h, 'Di', P, a0 + rnd(-0.5, 0.5), rnd(...lejos));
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
    lanzarMeteoritos(h, live, { ...ASEDIO.meteoritos, dano: ASEDIO.meteoritos.dano[h.df | 0] });
  }
}
