import { MON } from '../mundos/monstruos.js';
import { dmgMon, heal } from './dano.js';
import { H } from './estado.js';
import { burnM, psnM } from './estados-alterados.js';
import { fuerzaEvolucion } from './evoluciones.js';
import { orbitar } from './pasivas-orbita.js';
import { svEvt } from './pasivas.js';

// Lo que hace cada evolución. `dano`, `quema` y `veneno` son partes del daño base de las pasivas; `cura` y `escudo`, de la vida máxima.
export const PODER = {
  plaga: {
    rastro: { cada: 0.5, radio: 85, dura: 3, veneno: 0.9 },
    bolas: { cada: 1.4, alcance: 600, cuantas: 3, dano: 1.3, quema: 0.3 },
  },
  cero: { cada: 1.1, alcance: 680, rayos: 8, dano: 1.5, lento: 2.5, cadaCuantas: 3, radio: 260, congela: 1.2 },
  supernova: { cuantas: 10, radio: 130, giro: 4.6, dano: 1, quema: 0.3, cada: 3, explosion: 210, golpe: 2.2 },
  hidra: { cada: 0.5, radio: 140, dano: 0.7, veneno: 0.4, lento: 0.8, cura: 0.0012, tope: 6 },
  cataclismo: { cada: 2.4, alcance: 620, meteoros: 3, radio: 125, dano: 1.2, quema: 0.3, lento: 1.5, aturde: 0.5 },
  huracan: { cuantas: 6, radio: 105, giro: 5, dano: 0.9, cada: 2.6, onda: 190, golpe: 1.9, aturde: 0.6 },
  fenix: { cura: 0.01, cada: 6, dura: 4, escudo: 0.12, latido: 1.5, radio: 170, dano: 1.1, quema: 0.3 },
};
const lejos = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const dentro = (L, c, radio) => L.filter((m) => lejos(m, c) < radio + m.r);
const resiste = (m) => MON[m.t].boss || m.gd; // a los jefes y guardianes no se les aturde
const aturdir = (m, s) => {
  if (!resiste(m)) m.stun = Math.max(m.stun || 0, s);
};
const frenar = (m, s) => (m.slow = Math.max(m.slow || 0, s));
const alAzar = (L, n) => {
  const quedan = [...L];
  return Array.from({ length: Math.min(n, L.length) }, () => quedan.splice(Math.floor(Math.random() * quedan.length), 1)[0]);
};

function plaga(P, f, { h, B, cd, cercanos }, { rastro, bolas }) {
  if (cd('eplr', rastro.cada)) h.pz.push({ x: P.x, y: P.y, r: rastro.radio, t: rastro.dura, k: 1, P, d: B * rastro.veneno * f });
  const cerca = dentro(cercanos, P, bolas.alcance);
  if (!cerca.length || !cd('eplb', bolas.cada)) return;
  for (const m of alAzar(cerca, bolas.cuantas))
    h.svp.push({ x: P.x, y: P.y - 20, m, k: 3, d: B * bolas.dano * f, b: B * bolas.quema * f, P });
}
function cero(P, f, { S, B, cd, cercanos }, c) {
  const cerca = dentro(cercanos, P, c.alcance);
  if (!cerca.length || !cd('ece', c.cada)) return;
  P.glc = (P.glc | 0) + 1;
  for (const m of alAzar(cerca, c.rayos)) {
    svEvt('g', m.x, m.y);
    frenar(m, c.lento);
    dmgMon(m, B * c.dano * f, P, S);
  }
  if (P.glc % c.cadaCuantas) return;
  svEvt('sc', P.x, P.y, c.radio);
  for (const m of dentro(cercanos, P, c.radio)) aturdir(m, c.congela);
}
function supernova(P, f, paso, c) {
  const { S, B, cd, cercanos } = paso;
  if (cd('ob', 0.1)) orbitar(P, paso, { ...c, dano: B * c.dano * f, quema: B * c.quema * f });
  const cerca = dentro(cercanos, P, c.explosion);
  if (!cerca.length || !cd('esn', c.cada)) return;
  svEvt('sn', P.x, P.y, c.explosion);
  for (const m of cerca) {
    burnM(m, P, B * c.quema * f);
    dmgMon(m, B * c.golpe * f, P, S);
  }
}
function hidra(P, f, { S, B, cd, cercanos }, c) {
  if (!cd('ehi', c.cada)) return;
  const cerca = dentro(cercanos, P, c.radio);
  for (const m of cerca) {
    psnM(m, P, B * c.veneno * f);
    frenar(m, c.lento);
    dmgMon(m, B * c.dano * f, P, S);
  }
  heal(P, S.maxhp * c.cura * f * Math.min(c.tope, cerca.length), false);
}
function cataclismo(P, f, { S, B, cd, cercanos }, c) {
  let quedan = dentro(cercanos, P, c.alcance);
  if (!quedan.length || !cd('eca', c.cada)) return;
  // Cada meteoro va al grupo más grande que los anteriores no tocaron; si no queda nadie, repite sobre el primero.
  let centro = null;
  for (let n = 0; n < c.meteoros; n++) {
    if (quedan.length)
      centro = quedan.map((m) => ({ m, n: dentro(cercanos, m, c.radio).length })).reduce((a, b) => (b.n > a.n ? b : a)).m;
    const { x, y } = centro,
      tocados = dentro(cercanos, { x, y }, c.radio);
    svEvt('sx', x, y, c.radio, n);
    for (const m of tocados) {
      if (n === 0) burnM(m, P, B * c.quema * f);
      if (n === 1) frenar(m, c.lento);
      if (n === 2) aturdir(m, c.aturde);
      dmgMon(m, B * c.dano * f, P, S);
    }
    quedan = quedan.filter((m) => !tocados.includes(m));
  }
}
function huracan(P, f, paso, c) {
  const { S, B, cd, cercanos } = paso;
  if (cd('ob', 0.1)) orbitar(P, paso, { ...c, dano: B * c.dano * f });
  const cerca = dentro(cercanos, P, c.onda);
  if (!cerca.length || !cd('ehu', c.cada)) return;
  svEvt('sh', P.x, P.y, c.onda);
  for (const m of cerca) {
    aturdir(m, c.aturde);
    dmgMon(m, B * c.golpe * f, P, S);
  }
}
function fenix(P, f, { S, B, dt, cd, cercanos }, c) {
  heal(P, S.maxhp * c.cura * f * dt, false);
  if (cd('efe', c.cada)) {
    P.tsh = Math.max(P.tsh || 0, Math.round(S.maxhp * c.escudo * f));
    P.bf.tsh = Math.max(P.bf.tsh || 0, c.dura);
    svEvt('sl', P.x, P.y, H.pl.indexOf(P));
  }
  const cerca = dentro(cercanos, P, c.radio);
  if (!cerca.length || !cd('efl', c.latido)) return;
  svEvt('sf', P.x, P.y, c.radio);
  for (const m of cerca) {
    burnM(m, P, B * c.quema * f);
    dmgMon(m, B * c.dano * f, P, S);
  }
}
const HACE = { plaga, cero, supernova, hidra, cataclismo, huracan, fenix };

// Un paso de las evoluciones del jugador.
export function pasivasEvolucionadas(P, paso) {
  if (!P.su?.length) return;
  for (const [id, hacer] of Object.entries(HACE)) {
    const fuerza = fuerzaEvolucion(P, id);
    if (fuerza) hacer(P, fuerza, paso, PODER[id]);
  }
}
