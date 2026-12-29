import { rnd } from '../../comun/util.js';
import { CURM } from '../../mundos/mapa.js';
import { METEO, METEORITOS } from '../../mundos/meteoritos.js';
import { FLANCOS, PERSISTENTE, centroVigilia, estructurasDelMapa, flancoDe } from '../../mundos/vigilia/defensa.js';
import { sellar } from '../carmesi/robo.js';
import { sinEnjambre } from '../enjambre.js';
import { impacto, lugarDeCaida, poner, sueloArdiente } from '../meteorito.js';
import { svEvt } from '../pasivas.js';
import { premiarRoca } from './premios.js';

// Meteoritos persistentes, solo de este modo: la roca llama enemigos sin parar hasta que la rompen.
// Cada uno: { tipo, x, y, flanco, fase: 'cae' | 'roca' }. Caída, golpe y suelo ardiente son los de partida/meteorito.js.
const INTENTOS = 40;

function lugar(h) {
  const c = centroVigilia(),
    [cerca, lejos] = PERSISTENTE.lejos,
    sirve = (p, exige) =>
      Math.hypot(p.x - c.x, p.y - c.y) >= cerca - 60 &&
      (!exige ||
        (h.vg.mets.every((M) => Math.hypot(p.x - M.x, p.y - M.y) > PERSISTENTE.separados) &&
          estructurasDelMapa().every((e) => e.campamento || Math.hypot(p.x - e.x, p.y - e.y) > PERSISTENTE.torre)));
  for (let k = 0; k < INTENTOS; k++) {
    const a = rnd(0, 6.283),
      d = rnd(cerca, lejos),
      p = lugarDeCaida(h, { x: c.x + Math.cos(a) * d, y: c.y + Math.sin(a) * d });
    if (p && sirve(p, k < INTENTOS * 0.7) && CURM.vigilia.flancos.includes(flancoDe(p.x, p.y))) return p;
  }
  return null;
}
function lanzar(h) {
  const p = lugar(h);
  if (!p) return false;
  const M = { ...p, tipo: h.vg.bolsas.meteorito(), flanco: flancoDe(p.x, p.y), fase: 'cae', t: METEO.aviso };
  h.vg.mets.push(M);
  svEvt('kc', M.x, M.y, M.tipo, FLANCOS.indexOf(M.flanco));
  return true;
}
// Los que faltan por caer de la oleada salen separados y sin pasar del máximo del mapa.
export const cabeOtroMeteorito = (h) => h.vg.mets.length < CURM.vigilia.meteoritosJuntos;
function pasoPorCaer(h, dt) {
  const V = h.vg;
  V.entre = (V.entre || 0) - dt;
  if (!V.porCaer || V.entre > 0 || !cabeOtroMeteorito(h)) return;
  if (lanzar(h)) V.porCaer--;
  V.entre = PERSISTENTE.entre;
}
const asedia = (m, de) => Object.assign(m, { asedia: 1, oleada: 1, deRoca: de });

function llamar(h, M) {
  const { grupo, vivos, tope } = PERSISTENTE,
    { crias } = METEORITOS[M.tipo],
    suyos = h.mons.filter((m) => m.sinBotin && m.deRoca === M.m.id && m.hp > 0).length,
    n = Math.min(
      Math.round(grupo[0] + grupo[1] * h.pl.filter((P) => !P.left).length),
      vivos - suyos,
      tope - sinEnjambre(h).length,
    );
  if (n <= 0) return;
  M.van = (M.van || 0) + 1;
  for (let i = 0; i < n; i++) {
    const a = rnd(0, 6.283);
    asedia(poner(h, crias[(i + M.van) % crias.length], M.x + Math.cos(a) * 100, M.y + Math.sin(a) * 100), M.m.id).sinBotin = 1;
  }
  svEvt('mo', M.x, M.y, M.tipo, M.van);
}
function pasoRoca(h, M, live, dt) {
  const T = METEORITOS[M.tipo];
  sueloArdiente(h, M, live, dt);
  if (M.m.hp < M.m.mh * 0.5) M.m.ph2 = 1;
  if (M.guardian > 0 && (M.guardian -= dt) <= 0) {
    asedia(poner(h, T.guardian, M.x, M.y), M.m.id);
    svEvt('mg', M.x, M.y, M.tipo, 0);
  }
  M.sale -= dt;
  if (M.sale > 0) return;
  M.sale = PERSISTENTE.cada;
  llamar(h, M);
}
export function pasoMeteoritos(h, live, dt) {
  const V = h.vg;
  pasoPorCaer(h, dt);
  for (const M of V.mets) {
    if (M.fase === 'cae') {
      M.t -= dt;
      if (M.t > 0) continue;
      impacto(h, M, live);
      M.m = Object.assign(poner(h, METEORITOS[M.tipo].roca, M.x, M.y), { oleada: 1 });
      Object.assign(M, { fase: 'roca', guardian: PERSISTENTE.guardian, sale: PERSISTENTE.primero });
      svEvt('ki', M.x, M.y, M.tipo, FLANCOS.indexOf(M.flanco));
    } else if (M.m.hp > 0) pasoRoca(h, M, live, dt);
    else {
      M.fase = 'rota';
      if (METEORITOS[M.tipo].sello) live.forEach(sellar);
      svEvt('kr', M.x, M.y, M.tipo, premiarRoca(h, M));
    }
  }
  V.mets = V.mets.filter((M) => M.fase !== 'rota');
}
// Cinco números por meteorito: tipo, x, y, fase (0 cae · 1 roca en pie) y avance de la caída o vida de la roca (0-100).
export const infoMeteoritos = (h) =>
  h.vg.mets.map((M) => [
    M.tipo,
    Math.round(M.x),
    Math.round(M.y),
    M.fase === 'cae' ? 0 : 1,
    M.fase === 'cae' ? Math.round((1 - M.t / METEO.aviso) * 100) : Math.max(1, Math.ceil((M.m.hp / M.m.mh) * 100)),
  ]);
