import { MATERIALES } from '../mundos/materiales.js';
import { CATA, WORLDS } from '../mundos/mundos.js';
import { wpOf } from '../mundos/progreso.js';
import { calidadDe, idec } from '../objetos/calidad.js';
import { ITEMS } from '../objetos/catalogo.js';
import { GK } from '../objetos/piedras.js';
import { oroPorRepetido } from '../objetos/precios.js';
import { desgasteDe } from '../partida/leer-resumen.js';
import { leerParaMascotas } from '../partida/mascotas/botin.js';
import { reliquiaRecogida } from '../partida/reliquia.js';
import { cobrarDesgaste, gastadasPuestas } from './efectividad.js';
import { cobrarMascotas } from './mascotas.js';
import { expDeMision, sumarExp } from './nivel.js';
import { ACH, BKK, achVal } from './logros.js';
import { anotarReliquia } from './reliquias.js';

const ORO_AL_PERDER = 0.7,
  MAX_HISTORIAL = 15;
const entre = (n, max) => Math.max(0, Math.min(max, +n || 0));
const lista = (v) => (Array.isArray(v) ? v : []);
export const botinDe = (st) =>
  lista(st[16])
    .map((c) => idec(+c || 0))
    .filter((d) => ITEMS[d.i])
    .map((d) => ({ it: ITEMS[d.i], q: d.q, sd: d.sd }));

function guardarObjeto(p, { it, q, sd }) {
  const nuevo = !p.items[it.id];
  if (nuevo || q > calidadDe(p, it.id).q) {
    p.items[it.id] = q ? { q, sd } : 1;
    delete p.dur[it.id]; // la pieza nueva llega al 100 %
  }
  if (!nuevo) p.gold += oroPorRepetido(it);
}
function guardarMateriales(p, st, gastados) {
  const materiales = lista(st[36]);
  p.esc = (p.esc || 0) + Math.max(0, +st[28] || 0);
  p.pie = (p.pie || 0) + entre(st[32], 8);
  p.mat = [0, 1, 2, 3].map((i) => (p.mat[i] || 0) + entre((+materiales[i] || 0) - gastados[i], 40));
  MATERIALES.forEach(({ clave }, i) => (p[clave] = (p[clave] || 0) + entre(lista(st[39])[i], 10)));
  lista(st[29]).forEach((n, i) => {
    if (GK[i]) p.gm[GK[i]] = (p.gm[GK[i]] || 0) + entre(n, 5);
  });
}
// Marca el mapa como ganado y dice qué se abrió.
function avanzarMundo(p, g) {
  const w = g.wd | 0,
    m = g.mp | 0,
    mundo = WORLDS[w],
    ganados = wpOf(p, w).slice(),
    primeraVez = ganados[m] < 0;
  ganados[m] = Math.max(ganados[m], g.df | 0);
  p.wp = { ...p.wp, [mundo.id]: ganados };
  if (!primeraVez || mundo.free) return ''; // en un mundo libre ya estaba todo abierto
  if (m + 1 < mundo.maps.length) return ganados[m + 1] < 0 ? mundo.maps[m + 1].n : '';
  return WORLDS.filter((x, i) => !x.soon && !x.free && i > 0 && (x.req ?? i - 1) === w)
    .map((x) => x.n)
    .join(', ');
}
function sumarLogros(p, st, ahora) {
  const jefes = lista(st[35]);
  BKK.forEach((k, i) => (p.bk[k] = (p.bk[k] || 0) + entre(jefes[i], 60)));
  const nuevos = [];
  // Cada logro se revisa con lo anterior ya sumado.
  for (const a of ACH) {
    if (p.ach[a.id] || achVal(a, p) < a.n) continue;
    p.ach[a.id] = ahora;
    p.gold += a.g;
    nuevos.push(a);
  }
  return nuevos;
}

export function nombreMapa(g) {
  return g.cat ? CATA.n : WORLDS[g.wd | 0]?.maps?.[g.mp | 0]?.n || '';
}
// Pasa al perfil `p` lo que el jugador ganó en la misión `g`. `st` son sus datos en el resumen de la partida.
// `gastados` y `oroGastado` son los materiales y el oro de la misión que ya usó con el herrero: no se entregan otra vez.
// Al perder se queda con el 70 % del oro (también el de la reliquia); objetos y materiales siempre completos.
export function cobrarMision(p, { g, st, resultado, heroe, gastados, oroGastado = 0, ahora, fecha }) {
  const victoria = resultado === 'Victoria',
    mapa = nombreMapa(g),
    botin = botinDe(st),
    encontrada = reliquiaRecogida(g),
    reliquia = encontrada && anotarReliquia(p, encontrada, g.df),
    oro = Math.max(0, (+st[8] || 0) - oroGastado) + (reliquia?.oro || 0),
    completo = victoria || (g.pw == null && !!g.win),
    oroGanado = completo ? oro : Math.floor(oro * ORO_AL_PERDER);
  p.gold += oroGanado;
  guardarMateriales(p, st, gastados);
  cobrarDesgaste(p, desgasteDe(st));
  const mascotas = cobrarMascotas(p, leerParaMascotas(st), { fue: !WORLDS[g.wd | 0]?.maps?.[g.mp | 0]?.pvp });
  botin.forEach((o) => guardarObjeto(p, o));
  const abierto = (victoria || g.cat) && WORLDS[g.wd | 0]?.maps ? avanzarMundo(p, g) : '';
  const jugador = sumarExp(p, expDeMision({ nivelHeroe: +st[2] || 1, victoria: completo, dificultad: g.df | 0 }));
  p.tot.m++;
  if (victoria) p.tot.win++;
  p.tot.k += +st[13] || 0;
  // Defender no es avanzar por zonas: ahí `zona` dice la oleada y no cuenta para la mejor.
  const zona = g.vg ? g.vg[0] : +(g.zr || 0);
  if (!g.vg) p.tot.best = Math.max(p.tot.best, zona);
  const logros = sumarLogros(p, st, ahora);
  p.hist = [
    {
      d: fecha,
      rl: heroe,
      r: resultado + (mapa ? ' · ' + mapa : ''),
      w: zona,
      lvl: +st[2] || 1,
      k: +st[13] || 0,
      g: oroGanado,
      it: botin.map((o) => o.it.id),
    },
    ...p.hist,
  ].slice(0, MAX_HISTORIAL);
  return {
    oro,
    oroGanado,
    oroGastado,
    abierto,
    logros,
    jugador,
    reliquia,
    mascotas,
    gastadas: gastadasPuestas(p),
  };
}
