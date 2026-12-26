import { SOLO_A_MANO } from '../heroes/basico.js';
import { maxEn } from '../heroes/energia.js';
import { MON } from '../mundos/monstruos.js';
import { EFECTO } from '../objetos/mundos-objetos.js';
import { dmgMon } from './dano.js';
import { DK, FC, H, setDK, setFC } from './estado.js';
import { addPoison, psnM } from './estados-alterados.js';
import { enCharco } from './peste/charcos.js';
import { svEvt } from './pasivas.js';

// Lo que hacen los objetos con efecto propio. Corre en la PC del anfitrión; lo que se ve viaja como evento (svEvt)
// y se dibuja en presentacion/efectos/objetos.js. Los números están en objetos/mundos-objetos.js.
const lleva = (P, id) => !!P.ef?.has(id);
// Los efectos funcionan, como todo objeto, al llegar a su nivel.
export function activarEfectos(P) {
  P.ef = new Set((P.it || []).filter((x) => EFECTO[x.id] && x.lv <= P.lvl).map((x) => x.id));
}
// Un efecto con espera: true si ya puede salir, y la reinicia.
function listo(P, id) {
  P.efc = P.efc || {};
  if (P.efc[id] > H.t) return false;
  P.efc[id] = H.t + EFECTO[id].cada;
  return true;
}
function darEscudo(P, S, parte, dura) {
  P.tsh = Math.max(P.tsh || 0, Math.round(S.maxhp * parte));
  P.bf.tsh = Math.max(P.bf.tsh || 0, dura);
}
// Enemigos a los que puede pegarle un efecto (en Enfrentamiento también los otros héroes), del más cercano al más lejano.
const cercanos = (P, x, y, radio, menos) =>
  H.mons
    .filter((m) => m.hp > 0 && !SOLO_A_MANO.includes(m.t) && !(m.fly > 0) && m !== menos && m.pv !== P)
    .map((m) => ({ m, d: Math.hypot(m.x - x, m.y - y) - m.r }))
    .filter(({ d }) => d < radio)
    .sort((a, b) => a.d - b.d)
    .map(({ m }) => m);
// El daño de un efecto no cuenta como básico ni como habilidad, ni hereda el crítico asegurado del golpe que lo provocó.
function danar(P, S, blancos, dano) {
  const antes = DK,
    critico = FC;
  setDK('sv');
  setFC(0);
  for (const m of blancos) dmgMon(m, dano, P, S);
  setDK(antes);
  setFC(critico);
}
const porNivel = ([base, nivel], P) => base + nivel * P.lvl;
const arco = (x, y, m) => svEvt('oa', x, y, m.x, m.y);

// Cota de Espinas Carmesí, Yelmo del Penitente y Rodela de Obsidiana
const suma = (P, clave) => [...(P.ef || [])].reduce((a, id) => a + (EFECTO[id][clave] || 0), 0);
export const frenoDeEquipo = (P) => suma(P, 'freno');
export const parteDeGolpe = (P) => 1 - suma(P, 'reduce');
// Le devuelve al atacante parte de un golpe físico. Devuelve cuánto daño le hizo.
export function reflejar(P, m, recibio, S) {
  if (!lleva(P, 'cotaesp') || !(recibio > 0)) return 0;
  const { refleja, dano } = EFECTO.cotaesp,
    antes = m.hp;
  danar(P, S, [m], recibio * refleja + porNivel(dano, P));
  return Math.max(0, antes - m.hp);
}

// Botas de Espora Tóxica
export const parteDeVeneno = (P) => (lleva(P, 'botasesp') ? 1 - EFECTO.botasesp.veneno : 1);
export const lentitudEnCharco = (P) => (lleva(P, 'botasesp') ? EFECTO.botasesp.charco : 1);

// Yelmo de Tormenta
export const parteDeDescarga = (P) => (lleva(P, 'yelmot') ? EFECTO.yelmot.descarga : 1);
export function alRecibirCritico(P, S) {
  if (!lleva(P, 'yelmot') || !listo(P, 'yelmot')) return;
  darEscudo(P, S, EFECTO.yelmot.escudo, EFECTO.yelmot.dura);
  svEvt('oy', P.x, P.y, H.pl.indexOf(P));
}

// Coraza de Vacío
export const parteDeVerdadero = (P) => (lleva(P, 'corazav') ? 1 - EFECTO.corazav.verdadero : 1);
export function alRomperEscudo(P, S) {
  if (!lleva(P, 'corazav') || !listo(P, 'corazav')) return;
  const { radio, dano } = EFECTO.corazav;
  svEvt('op', P.x, P.y, radio);
  danar(P, S, cercanos(P, P.x, P.y, radio), porNivel(dano, P));
}

// Broquel Pararrayos
function cargarBroquel(P, S) {
  const { cargas, blancos, radio, dano } = EFECTO.broquel;
  P.brq = Math.min(cargas, (P.brq || 0) + 1);
  if (P.brq < cargas) return;
  const cerca = cercanos(P, P.x, P.y, radio).slice(0, blancos);
  if (!cerca.length) return; // guarda la carga hasta que haya a quién darle
  P.brq = 0;
  for (const m of cerca) arco(P.x, P.y, m);
  danar(P, S, cerca, porNivel(dano, P));
}

// Faja de Larva
export const poderDePocion = (P) => (lleva(P, 'fajal') ? EFECTO.fajal.pocion : 1);
function soltarEsporas(P, S) {
  const { radio, veneno, dura, escudo } = EFECTO.fajal;
  darEscudo(P, S, escudo, dura);
  svEvt('oe', P.x, P.y, radio);
  for (const m of cercanos(P, P.x, P.y, radio)) {
    if (m.pv) {
      addPoison(m.pv, 0.5);
      continue;
    }
    psnM(m, P, porNivel(veneno, P));
    m.vn = Math.max(m.vn, dura);
    m.slow = Math.max(m.slow, 2);
  }
}

// Después de cada daño recibido. `escudo`: el que tenía antes; `golpe`: false si fue veneno, fuego o hielo.
export function alRecibirGolpe(P, S, escudo, golpe) {
  if (!P.ef?.size) return;
  if (escudo > 0 && (P.sh || 0) + (P.tsh || 0) <= 0) alRomperEscudo(P, S);
  if (golpe && escudo > 0 && lleva(P, 'broquel')) cargarBroquel(P, S);
  if (P.hp > 0 && P.hp < S.maxhp * EFECTO.fajal.vida && lleva(P, 'fajal') && listo(P, 'fajal')) soltarEsporas(P, S);
}

// Filo de Peste
const enCharcoToxico = (m) => enCharco(H, m.x, m.y) || (H.pz || []).some((p) => Math.hypot(m.x - p.x, m.y - p.y) < p.r);
export const extraEnCharco = (P, m) => (lleva(P, 'filop') && enCharcoToxico(m) ? 1 + EFECTO.filop.charco : 1);
function envenenar(P, m, S) {
  if (m.pv) {
    addPoison(m.pv, 0.5);
    return;
  }
  const { cargas, veneno, dura } = EFECTO.filop;
  m.fpc = m.vn > 0 && m.fpp === P ? Math.min(cargas, m.fpc + 1) : 1;
  m.fpp = P;
  psnM(m, P, S.atk * veneno * m.fpc);
  m.vn = Math.max(m.vn, dura);
}

// Guanteletes de Voltaje
export const ataqueDeVoltaje = (P) => (P.bf.volt > 0 ? (P.volt || 0) * EFECTO.guantesv.as : 0);
function cargarVoltaje(P, m, S) {
  const { cargas, dura, blancos, radio, dano } = EFECTO.guantesv;
  // Un golpe que alcanza a varios cuenta una sola vez.
  if (P.voltT === H.t) return;
  P.voltT = H.t;
  P.volt = Math.min(cargas, (P.bf.volt > 0 ? P.volt || 0 : 0) + 1);
  P.bf.volt = dura;
  P.voltN = (P.voltN || 0) + 1;
  if (P.voltN < cargas) return;
  P.voltN = 0;
  const cerca = cercanos(P, m.x, m.y, radio, m).slice(0, blancos);
  let desde = m;
  for (const q of cerca) {
    arco(desde.x, desde.y, q);
    desde = q;
  }
  danar(P, S, cerca, S.atk * dano);
}
// Cada enemigo que alcanza un ataque básico.
export function alAcertarBasico(P, m, S) {
  if (lleva(P, 'filop')) envenenar(P, m, S);
  if (lleva(P, 'guantesv')) cargarVoltaje(P, m, S);
}

// Orbe de Singularidad: habilidades con área redonda (héroe + tecla), las que crecen y atraen.
export const AREA_REDONDA = [
  'luchadorr',
  'soporteq',
  'soportee',
  'tiradore',
  'tiradorr',
  'kaelq',
  'gorrake',
  'gorrakr',
  'tempoq',
  'tempor',
  'sablee',
  'magoq',
  'magoe',
  'magor',
  'voltraw',
];
export const tamanoDeArea = (P) => (lleva(P, 'orbes') ? EFECTO.orbes.area : 1);
// Acerca a los enemigos comunes al centro. A jefes, guardianes, lo que no se mueve y héroes no los mueve.
export function atraer(P, x, y, r) {
  if (!lleva(P, 'orbes')) return;
  let movio = false;
  for (const m of H.mons) {
    const D = MON[m.t],
      d = Math.hypot(m.x - x, m.y - y);
    if (m.hp <= 0 || m.pv || m.plant || m.fijo || m.gd > 0 || D.boss || D.stat || m.fly > 0 || d < 1 || d >= r + m.r) continue;
    const paso = Math.min(EFECTO.orbes.jala, d);
    m.x += ((x - m.x) / d) * paso;
    m.y += ((y - m.y) / d) * paso;
    movio = true;
  }
  if (movio) svEvt('os', x, y, r);
}

// Manto del Eco Nulo: el destello lo lleva la pantalla de cada jugador, así que se le avisa con un evento.
export function alEsquivar(P) {
  if (lleva(P, 'mantoe') && listo(P, 'mantoe')) svEvt('oj', P.x, P.y, H.pl.indexOf(P));
}

// Anillo de Horizonte
export const masAlcance = (P) => (lleva(P, 'anilloh') ? EFECTO.anilloh.alcance : 1);
export const parteDeCostoEnVida = (P) => (lleva(P, 'anilloh') ? 1 - EFECTO.anilloh.vida : 1);

// Relicario de Ciclón
export const pasoDeCiclon = (P) => (P.bf.cicl > 0 ? P.cicl || 0 : 0);
export function alGastarEnergia(P, gasto) {
  if (!lleva(P, 'relicario')) return;
  const { porEnergia, tope, conVida, dura } = EFECTO.relicario,
    gana = maxEn(P.rl, P.lvl) > 0 ? Math.min(tope, gasto * porEnergia) : conVida;
  P.cicl = Math.max(pasoDeCiclon(P), gana);
  P.bf.cicl = dura;
}

// Lo que las pantallas necesitan para dibujar el tamaño real de los ataques: 1 más alcance, 2 áreas más grandes.
export const efectosVisibles = (P) => (lleva(P, 'anilloh') ? 1 : 0) | (lleva(P, 'orbes') ? 2 : 0);
export const alcanceVisible = (marca) => (marca & 1 ? EFECTO.anilloh.alcance : 1);
export const areaVisible = (marca) => (marca & 2 ? EFECTO.orbes.area : 1);
