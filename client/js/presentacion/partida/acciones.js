import { me, myPeer, push } from '../../datos/sala.js';
import { ENER } from '../../dominio/heroes/energia.js';
import { RKI, rkCap, rkPts } from '../../dominio/heroes/habilidades.js';
import { ROLES } from '../../dominio/heroes/heroes.js';
import { CURM } from '../../dominio/mundos/mapa.js';
import { POT } from '../../dominio/objetos/pociones.js';
import { $ } from '../comun/dom.js';
import { mode } from '../comun/modo.js';
import { conTecla } from '../comun/tactil.js';
import { toast } from '../comun/toast.js';
import { spawnFx } from '../efectos/crear.js';
import { cdLocal } from './actualizar.js';
import { autoActivo } from './automatico.js';
import { sinCursor, kbPt } from './controles.js';
import { G, L, TXT, camX, camY, enPausa, idx, introLock, mouse, seenAct } from './estado.js';
import { sfx } from '../sonido/efectos.js';
import { conPendientes } from './subidas.js';

export function mouseWorld() {
  return { x: mouse.x + camX, y: mouse.y + camY };
}
export function limPt(x, y, tx, ty, r) {
  const d = Math.hypot(tx - x, ty - y);
  return d > r ? { x: x + ((tx - x) / d) * r, y: y + ((ty - y) / d) * r } : { x: tx, y: ty };
}
const rangosAhora = () => conPendientes(G.pl[idx][24] || [0, 0, 0, 0], L?.subidas || {}, performance.now());
function noEnergy(k, need, have) {
  toast(`Energía insuficiente para ${ROLES[me.rl].ab[k][0]}: necesitas ${need} y tienes ${have}`, 1.8);
  const el = $('ab_' + k);
  if (el) {
    el.classList.remove('nef');
    void el.offsetWidth;
    el.classList.add('nef');
  }
  if (L) TXT.push({ x: L.x, y: L.y - 50, s: 'Sin energía', c: '#60a5fa', z: 16, t: 1, m: 1 });
  sfx('no');
}
// `blanco` es a dónde lanzarla; sin él, va hacia el cursor (o al más cercano si juega sin cursor).
export function doAct(k, blanco) {
  if (mode !== 'game' || !G || G.st !== 'play' || enPausa() || introLock() || G.pl[idx][14] & 4096) return;
  const st = G.pl[idx];
  if (st[6]) return;
  if (k !== 'b' && !rangosAhora()[RKI[k]]) {
    toast(
      k === 'r' && st[2] < 6
        ? 'La definitiva se aprende en nivel 6'
        : 'Aún no la aprendes: sube de nivel para ganar un punto de habilidad',
      1.8,
    );
    return;
  }
  if (L.cds[k] > 0) return;
  if (k !== 'b') {
    const E = ENER[me.rl];
    if ((st[21] ?? 1e9) < E.c[k]) {
      noEnergy(k, E.c[k], Math.floor(st[21] || 0));
      return;
    }
    if (E.h && st[0] <= Math.round(st[1] * E.h[k]) + 1) {
      toast('Vida insuficiente para la habilidad', 1.2);
      return;
    }
  }
  if (k === 'b') {
    if (autoActivo()) return; // lo da el automático, sin detener al héroe ni pegar al aire
    if (L.wu > 0) return;
    if (!sinCursor()) L.mv = false;
    const cd = cdLocal('b');
    L.cds.b = cd;
    L.wu = L.wuM = Math.min(0.22, cd * 0.3);
    L.bs = 0;
    return;
  }
  sendAct(k, blanco);
}
// Su tecla, un clic o un toque en su casilla: si hay un punto la aprende o la sube; si no, la lanza.
export function pulsarHabilidad(k, blanco) {
  if (!upAct(k)) doAct(k, blanco);
}
// Golpe del automático: sale al instante y no detiene al héroe, así que siempre le llega a quien eligió.
export function basicoAutomatico(blanco) {
  if (G.st !== 'play' || L.wu > 0) return;
  L.cds.b = cdLocal('b');
  L.mira = { ...blanco, t: 0.25 };
  sendAct('b', blanco);
}
export function pushAct(k) {
  L.seq++;
  me.act.push([L.seq, k, 0, 0]);
  if (me.act.length > 8) me.act.shift();
  seenAct[myPeer] = L.seq;
  push(true);
}
// Devuelve si la pudo subir.
function upAct(k) {
  if (mode !== 'game' || !G || !L || G.st !== 'play') return false;
  const st = G.pl[idx],
    rk = rangosAhora();
  if (rkPts(st[2], rk) <= 0 || rk[RKI[k]] >= rkCap(st[2], k)) return false;
  (L.subidas ||= {})[k] = { rango: rk[RKI[k]] + 1, t: performance.now() };
  pushAct('u' + k);
  sfx('ab');
  return true;
}
export function drinkPot(i) {
  if (mode !== 'game' || !G || G.st !== 'play' || enPausa()) return;
  const st = G.pl[idx];
  if (st[6]) return;
  if (st[2] < POT[i].lv) {
    toast(POT[i].n + ' se desbloquea en nivel ' + POT[i].lv, 1.6);
    return;
  }
  if (!((st[25] || [])[i] > 0)) {
    toast('No tienes ' + POT[i].n + ': ' + conTecla('cómprala en la tienda', 'T'), 1.6);
    return;
  }
  pushAct('o' + i);
  sfx('pick');
}
export function sendAct(k, blanco) {
  const w = blanco || (sinCursor() ? kbPt() : mouseWorld());
  if (blanco || sinCursor()) me.a = Math.atan2(w.y - L.y, w.x - L.x);
  if (k !== 'b') L.cds[k] = cdLocal(k);
  if (me.rl === 'tempo' && k !== 'b') for (const o of ['q', 'w', 'e', 'r']) if (o !== k && L.cds[o] > 0) L.cds[o] -= 1;
  if (me.rl === 'gorrak' && k === 'r') {
    const p = limPt(L.x, L.y, w.x, w.y, 600),
      d = Math.hypot(p.x - L.x, p.y - L.y) || 1;
    L.jt = d / 1500;
    L.jvx = ((p.x - L.x) / d) * 1500;
    L.jvy = ((p.y - L.y) / d) * 1500;
    L.mv = false;
    L.wu = 0;
    L.bs = 0;
  }
  if (me.rl === 'voltra' && k === 'e') {
    const p = limPt(L.x, L.y, w.x, w.y, 380),
      d = Math.hypot(p.x - L.x, p.y - L.y) || 1;
    L.jt = d / 1900;
    L.jvx = ((p.x - L.x) / d) * 1900;
    L.jvy = ((p.y - L.y) / d) * 1900;
    L.mv = false;
    L.wu = 0;
    L.bs = 0;
  }
  if (me.rl === 'sable' && k === 'w') {
    const d = Math.hypot(w.x - L.x, w.y - L.y) || 1;
    L.jt = 0.2;
    L.jvx = (-(w.x - L.x) / d) * 1500;
    L.jvy = (-(w.y - L.y) / d) * 1500;
    L.mv = false;
    L.wu = 0;
    L.bs = 0;
  }
  L.seq++;
  me.act.push([L.seq, k, Math.round(w.x), Math.round(w.y), ...(blanco?.id != null ? [blanco.id] : [])]);
  if (me.act.length > 8) me.act.shift();
  seenAct[myPeer] = L.seq;
  spawnFx(idx, me.rl, k, L.x, L.y, w.x, w.y, me.au);
  sfx(k === 'b' ? 'shot' : 'ab');
  push(true);
}
const esperaDestello = () => CURM.destello * (1 - G.pl[idx][19] / 100);
// Adelanta esa parte de la recarga del Destello.
export function recargarDestello(parte) {
  L.jcd -= esperaDestello() * parte;
}
export function jump() {
  if (
    mode !== 'game' ||
    !G ||
    G.st !== 'play' ||
    enPausa() ||
    introLock() ||
    G.pl[idx][14] & (4096 | 8192) ||
    G.pl[idx][6] ||
    L.jcd > 0 ||
    L.jt > 0
  )
    return;
  const w = sinCursor()
      ? { x: L.x + Math.cos(L.face ?? -Math.PI / 2) * 100, y: L.y + Math.sin(L.face ?? -Math.PI / 2) * 100 }
      : mouseWorld(),
    d = Math.hypot(w.x - L.x, w.y - L.y) || 1;
  L.jt = 0.22;
  L.jvx = ((w.x - L.x) / d) * 960;
  L.jvy = ((w.y - L.y) / d) * 960;
  L.jcd = esperaDestello();
  L.mv = false;
  if (L.wu > 0) {
    L.wu = 0;
    L.cds.b = 0;
  }
  L.bs = 0;
  sfx('ab');
}
