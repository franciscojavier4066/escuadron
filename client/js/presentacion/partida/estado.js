import { WW } from '../../dominio/comun/constantes.js';
import { rnd } from '../../dominio/comun/util.js';
import { WH } from '../../dominio/mundos/mapa.js';

let INTRO_T0 = -1e9;
export let INTRO_FX = {};
export const introAge = () => performance.now() / 1000 - INTRO_T0,
  introLock = () => introAge() < 3.6,
  // Jugando solo, la partida se detiene mientras eliges una pasiva.
  enPausa = () => !!G && G.st === 'play' && !!G.pau,
  // ¿Sigue alguien más en la partida? st[15]: se fue.
  conAmigos = () => !!G && G.pl.filter((st) => !st[15]).length > 1;
export const stars = Array.from({ length: 220 }, () => ({ x: Math.random(), y: Math.random(), z: rnd(0.15, 1) }));
const deco = Array.from({ length: 22 }, () => ({
  x: rnd(0, WW),
  y: rnd(0, WH),
  r: rnd(5, 14),
  rot: rnd(0, 6),
  v: Array.from({ length: 11 }, () => rnd(0.7, 1.12)),
}));
export let ANIM = {};
export const LANZA = {}; // última habilidad de cada piloto: { desde, prep }, para su pose
export let G = null,
  idx = -1,
  lastG = 0,
  L = null,
  FX = [],
  TXT = [],
  PART = [],
  MV = new Map(),
  PV = new Map(),
  seenAct = {},
  maxHt = 0,
  PDEAD = [],
  RUL = { as: 0, ms: 0 },
  done = new Set(),
  camX = 0,
  camY = 0,
  mouse = { x: 0, y: 0, t: -1e9 }, // t: cuándo se movió por última vez
  marker = null,
  shake = 0;
// El punto del mapa que mira la cámara: tu héroe o, si caíste, el compañero al que sigues (lo mueve espectador.js).
export const ojo = { x: 0, y: 0 };
// A qué distancia de lo que se está viendo ocurre algo: decide si se oye y si tiembla la pantalla.
export const lejosDelOjo = (x, y) => (L ? Math.hypot(ojo.x - x, ojo.y - y) : 0);
// efectos visuales locales a partir de las acciones de cada piloto
export const VC = {};
export function mvList() {
  return [...MV.values()].filter((v) => v.hp > 0);
}
export function setINTRO_T0(v) {
  return (INTRO_T0 = v);
}
export function setINTRO_FX(v) {
  return (INTRO_FX = v);
}
export function setANIM(v) {
  return (ANIM = v);
}
export function setG(v) {
  return (G = v);
}
export function setIdx(v) {
  return (idx = v);
}
export function setLastG(v) {
  return (lastG = v);
}
export function setL(v) {
  return (L = v);
}
export function setFX(v) {
  return (FX = v);
}
export function setTXT(v) {
  return (TXT = v);
}
export function setPART(v) {
  return (PART = v);
}
export function setMV(v) {
  return (MV = v);
}
export function setPV(v) {
  return (PV = v);
}
export function setSeenAct(v) {
  return (seenAct = v);
}
export function setMaxHt(v) {
  return (maxHt = v);
}
export function setPDEAD(v) {
  return (PDEAD = v);
}
export function setRUL(v) {
  return (RUL = v);
}
export function setCamX(v) {
  return (camX = v);
}
export function setCamY(v) {
  return (camY = v);
}
export function setMarker(v) {
  return (marker = v);
}
export function setShake(v) {
  return (shake = v);
}
