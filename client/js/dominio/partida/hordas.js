import { rnd } from '../comun/util.js';
import { HORDAS, tiposDeHorda } from '../mundos/hordas.js';
import { CURM, ZN } from '../mundos/mapa.js';
import { ENJAMBRE, MON } from '../mundos/monstruos.js';
import { cuantosEnjambre, esEnjambre, ponerCerca, sinEnjambre, ubicar } from './enjambre.js';
import { enemigosConPacto } from './pacto.js';
import { svDrop, svEvt } from './pasivas.js';

const jugadores = (h) => h.pl.filter((P) => !P.left).length;
const alguno = (lista) => lista[Math.floor(Math.random() * lista.length)];
const porJugador = ([base, cada], h) => (base + cada * jugadores(h)) * enemigosConPacto(h);
const hayJefe = (h) => h.mons.some((m) => m.hp > 0 && MON[m.t].boss);

export function topeHorda(h) {
  const [porMinuto, max] = HORDAS.crece,
    n = porJugador(HORDAS.tope, h) + Math.min(max, (h.hordas.t / 60) * porMinuto);
  return Math.min(HORDAS.limite, Math.round(n * (hayJefe(h) ? HORDAS.conJefe : 1)));
}
// De los que tienen `tope` (los que disparan) solo puede haber unos pocos a la vez.
const caben = (h, tipos) => tipos.filter((t) => !MON[t].tope || h.mons.filter((m) => m.t === t).length < MON[t].tope);

function salen(h, live, tipos) {
  const P = alguno(live),
    a = rnd(0, 6.283),
    n = Math.min(Math.round(porJugador(HORDAS.grupo, h)), topeHorda(h) - cuantosEnjambre(h));
  for (let i = 0; i < n; i++) ponerCerca(h, alguno(caben(h, tipos)), P, a + rnd(-0.6, 0.6), rnd(...HORDAS.lejos));
}
function hordaGrande(h, live, tipos) {
  const P = alguno(live),
    t = alguno(tipos.filter((k) => !MON[k].tope)),
    { cuantos, lejos } = HORDAS.grande,
    n = Math.min(Math.round(porJugador(cuantos, h)), HORDAS.limite - cuantosEnjambre(h));
  for (let i = 0; i < n; i++) ponerCerca(h, t, P, (i / n) * 6.283 + rnd(-0.15, 0.15), rnd(...lejos));
  svEvt('hg', P.x, P.y, ENJAMBRE.indexOf(t), n);
}
// Los que se quedaron atrás vuelven a aparecer cerca, para que el equipo no los deje de ver al avanzar.
function alcanzar(h, live) {
  for (const m of h.mons)
    if (esEnjambre(m) && !m.fijo && live.every((P) => Math.hypot(P.x - m.x, P.y - m.y) > HORDAS.perdido)) {
      const P = alguno(live);
      ubicar(h, m, P.x, P.y, rnd(0, 6.283), rnd(...HORDAS.lejos));
    }
}

export const hayHordas = (h) => !CURM.tower && !CURM.pvp && !CURM.vigilia && !h.tt;
export function pasoHordas(h, live, dt) {
  if (!hayHordas(h)) return;
  if (h.ex) {
    // Con el jefe vencido terminan: la nave queda en paz.
    h.mons = sinEnjambre(h);
    return;
  }
  if (h.t < HORDAS.inicio || !live.length) return;
  const A = (h.hordas ??= { t: 0, sale: 0, grande: HORDAS.grande.primera, caidos: 0, dados: 0 }),
    tipos = tiposDeHorda(CURM, Math.min(h.gz, ZN - 1), ZN);
  A.t += dt;
  A.sale -= dt;
  if (A.sale <= 0) {
    A.sale = HORDAS.cada;
    alcanzar(h, live);
    salen(h, live, tipos);
  }
  // La horda grande espera a que no haya un jefe ni la emboscada del mapa.
  A.grande -= dt;
  if (A.grande <= 0 && !hayJefe(h) && h.hd !== 1) {
    A.grande = HORDAS.grande.cada;
    hordaGrande(h, live, tipos);
  }
}

// Al caer uno de la horda: no da oro ni objetos, pero cada tantos caídos suelta un «?».
export function alCaerDeHorda(h, m) {
  const A = h.hordas;
  if (!A) return;
  A.caidos++;
  const n = jugadores(h),
    meta = HORDAS.pasivas[Math.floor(A.dados / n)];
  if (meta == null || A.caidos < meta * n + (A.dados % n)) return;
  A.dados++;
  svDrop(m);
}
