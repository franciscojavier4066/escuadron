import { rnd } from '../comun/util.js';
import { CURM, ZN } from '../mundos/mapa.js';
import { subjefeDe } from '../mundos/poblacion.js';
import { FURIA, TIEMPO, segundosDeMision } from '../mundos/tiempo.js';
import { anotarFuria } from './encargos.js';
import { ponerCerca } from './enjambre.js';
import { lanzarMeteoritos } from './lluvia.js';
import { svEvt } from './pasivas.js';

// El reloj de la misión y la furia final. `h.limite`: en qué segundo de la partida se acaba el tiempo.
const jugadores = (h) => h.pl.filter((P) => !P.left).length;
const alguno = (lista) => lista[Math.floor(Math.random() * lista.length)];

// En la Torre y en Enfrentamiento no hay; en el Bastión de la Vigilia cada oleada lleva su propia cuenta.
export const tieneReloj = (h) => !CURM.tower && !CURM.pvp && !CURM.vigilia && !h.tt;
// Empieza a contar al aterrizar y otra vez al entrar a la Catacumba, que es otro mapa.
export function ponerReloj(h) {
  h.limite = h.t + segundosDeMision(ZN, h.df);
  h.furia = null;
}
// Qué tan lejos va la furia: de 0 al empezar a 1.
export const avanceFuria = (h) => Math.min(1, (h.furia?.t ?? 0) / FURIA.crece);
const segun = (h, [desde, hasta]) => desde + (hasta - desde) * avanceFuria(h);

export function topeSubjefes(h) {
  const { tope, creceTope, maximo } = FURIA.subjefes;
  return Math.min(maximo, tope[0] + tope[1] * jugadores(h) + Math.floor(h.furia.t / creceTope));
}
// No dan nada ni abren el paso (ver `furia` en killMon): quedarse a cazarlos no conviene.
function salenSubjefes(h, live) {
  const { salen, vida, lejos } = FURIA.subjefes,
    faltan = topeSubjefes(h) - h.mons.filter((m) => m.furia === 1).length,
    n = Math.min(faltan, Math.round(salen[0] + salen[1] * jugadores(h)));
  if (n <= 0) return;
  for (let i = 0; i < n; i++) {
    ponerCerca(h, subjefeDe(CURM, Math.floor(Math.random() * ZN)), alguno(live), rnd(0, 6.283), rnd(...lejos));
    const m = h.mons[h.mons.length - 1];
    Object.assign(m, { furia: 1, hp: m.hp * vida, mh: m.mh * vida });
  }
  svEvt('fs', live[0].x, live[0].y, n);
}
// Cuánto más rápido vive un monstruo: solo el jefe final, y solo en la furia.
export const prisa = (h, m) => (m.fin && h.furia ? segun(h, FURIA.jefe.ritmo) : 1);
function enfurecerJefe(h) {
  for (const m of h.mons)
    if (m.fin) {
      m.danoBase ??= m.dmg;
      m.dmg = m.danoBase * segun(h, FURIA.jefe.dano);
    }
}
// Con el jefe vencido todo se calma: la nave queda en paz.
function terminar(h) {
  h.mons = h.mons.filter((m) => !m.furia);
  h.aw = h.aw.filter((a) => !a.met);
  h.furia = null;
}

export function pasoTiempo(h, live, dt) {
  if (!tieneReloj(h)) return;
  if (h.ex) {
    if (h.furia) terminar(h);
    return;
  }
  if (!live.length) return;
  const queda = h.limite - h.t;
  if (queda <= TIEMPO.aviso && h.avisado !== h.limite) {
    h.avisado = h.limite;
    svEvt('fa', live[0].x, live[0].y, queda);
  }
  if (queda > 0) return;
  if (!h.furia) {
    h.furia = { t: 0, subjefes: FURIA.subjefes.primero, meteorito: 1 };
    anotarFuria(h);
    svEvt('ff', live[0].x, live[0].y);
  }
  const F = h.furia;
  F.t += dt;
  enfurecerJefe(h);
  F.subjefes -= dt;
  if (F.subjefes <= 0) {
    F.subjefes = segun(h, FURIA.subjefes.cada);
    salenSubjefes(h, live);
  }
  F.meteorito -= dt;
  if (F.meteorito <= 0) {
    const M = FURIA.meteoritos;
    F.meteorito = segun(h, M.cada) * rnd(0.8, 1.2);
    lanzarMeteoritos(h, live, { ...M, aviso: segun(h, M.aviso), dano: M.dano[h.df | 0] * segun(h, M.masDano) });
  }
}
// Lo que ve la pantalla: el segundo de la partida en que se acaba el tiempo, o 0 si no hay reloj.
export const infoTiempo = (h) => (tieneReloj(h) && !h.ex ? Math.round(h.limite) : 0);
