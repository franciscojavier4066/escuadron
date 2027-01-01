import { ajustarEnvio } from './ajustar-envio.js';
import { avisar } from './avisos.js';
import { MODO, usar } from './conexion/index.js';
import { inst, prof } from './perfil-repositorio.js';
import { defMap } from '../dominio/mundos/progreso.js';
import { normRu } from '../dominio/objetos/runas.js';
import { efectividadGuardada } from '../dominio/perfil/efectividad.js';
import { hechizosDeMision } from '../dominio/perfil/hechizos.js';
import { mascotaDeMision } from '../dominio/perfil/mascotas.js';
import { puntosDeMision } from '../dominio/perfil/nivel.js';
import { pasivasDeMision } from '../dominio/perfil/pasivas.js';
import { H } from '../dominio/partida/estado.js';

export let room = null,
  myPeer = 'local',
  roomState = 'wait';
export const me = {
  nm: prof.name,
  rl: prof.role,
  rdy: 0,
  rt: 0,
  lo: prof.lo.slice(),
  lq: [],
  ru: normRu(prof.ru),
  pas: pasivasDeMision(prof),
  msc: mascotaDeMision(prof),
  hch: hechizosDeMision(prof),
  pts: puntosDeMision(prof),
  au: prof.auto,
  df: 0,
  wm: defMap(prof),
  mid: '',
  x: 0,
  y: 0,
  a: 0,
  j: 0,
  act: [],
};
export function publicarPartida(g) {
  hostG = g;
  push(true);
}
let lastPush = 0;
export let hostG = null;
export function syncMe() {
  me.nm = prof.name;
  me.rl = prof.role;
  me.lo = prof.lo.slice();
  me.lq = me.lo.map((id) => {
    const o = inst(id);
    return [o.q, o.sd, (prof.up || {})[id] | 0, efectividadGuardada(prof, id)];
  });
  me.lg = me.lo.map((id) => (prof.sk || {})[id] || '');
  me.ru = normRu(prof.ru);
  me.pas = pasivasDeMision(prof);
  me.msc = mascotaDeMision(prof);
  me.hch = hechizosDeMision(prof);
  me.pts = puntosDeMision(prof);
  me.au = prof.auto;
  push(true);
}
// Avisa al anfitrión si el básico automático está prendido, también a media partida.
export function publicarAuto() {
  me.au = prof.auto;
  push(true);
}
export function peers() {
  if (room) {
    const a = room.peers();
    if (a && a.length) return a.filter((p) => p.sameTab || String((p.presence || {}).rc || '') === rcode);
  }
  return [{ peer: myPeer, sameTab: true, isMe: true, presence: me }];
}
export function presOf(peer) {
  if (peer === myPeer) return me;
  const p = peers().find((q) => q.peer === peer);
  return p && p.presence;
}
// Lo más que ocupa la partida en cada envío. La sala de Claude acepta menos; con más espacio, los invitados ven más monstruos.
const TOPE = MODO === 'claude' ? 3300 : 6000;
const CADA = 48; // tres cuadros de una pantalla de 60; con 50 justos, a veces se iba hasta el cuarto
export function push(force) {
  if (!room) return;
  const now = performance.now();
  if (!force && now - lastPush < CADA) return;
  lastPush = now;
  room
    .presence({
      rc: rcode,
      nm: me.nm,
      rl: me.rl,
      rdy: me.rdy,
      rt: me.rt,
      lo: me.lo,
      lq: me.lq,
      lg: me.lg || [],
      ru: me.ru,
      pas: me.pas,
      msc: me.msc,
      hch: me.hch,
      pts: me.pts,
      au: me.au,
      df: me.df | 0,
      wm: me.wm,
      mid: me.mid,
      tm: Math.round(now), // cuándo se manda: con esto los demás dibujan el recorrido sin tirones
      x: Math.round(me.x),
      y: Math.round(me.y),
      a: Math.round(me.a * 100) / 100,
      j: me.j,
      act: me.act,
      g: hostG ? ajustarEnvio(JSON.parse(JSON.stringify(hostG)), TOPE) : null,
    })
    .catch(() => {});
}
export function setNet(s) {
  roomState = s;
  avisar('red', s);
}
export let room0 = null,
  rcode = '';
const RBOUND = new WeakSet();
function bindRoom(r) {
  room = r;
  if (!RBOUND.has(r)) {
    RBOUND.add(r);
    r.onPeers(
      (ch) => {
        if (room !== r) return;
        const m = ch.peers.find((p) => p.sameTab);
        if (m && m.peer !== myPeer) {
          const old = myPeer;
          myPeer = m.peer;
          if (H)
            H.pl.forEach((P) => {
              if (P.peer === old) P.peer = myPeer;
            });
        }
        avisar('jugadores');
      },
      () => {
        if (room === r) {
          room = null;
          setNet('off');
        }
      },
    );
    r.onConnection(
      (c) => {
        if (room === r) setNet(c ? 'on' : 'wait');
      },
      () => {},
    );
    r.onProblem?.((t) => {
      if (room === r) avisar('problema', t);
    });
  }
  setNet(r.connected() ? 'on' : 'wait');
  push(true);
  avisar('sala', false);
}
export async function connectRoom() {
  avisar('sala', false);
  try {
    room0 = await usar('room');
  } catch (e) {
    room0 = null;
  }
  if (!room0) {
    setNet('off');
    avisar('sala', true);
    return;
  }
  bindRoom(room0);
}
const RCH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newCode() {
  let c = '';
  for (let i = 0; i < 5; i++) c += RCH[Math.floor(Math.random() * RCH.length)];
  return c;
}
// Reserva un código nuevo: quien lo crea será el anfitrión de la conexión.
export function crearCodigo() {
  const c = newCode();
  room0?.abrirSala?.(c);
  return c;
}
export const enSala = () =>
  peers()
    .filter((p) => p.kind !== 'agent')
    .map((p) => ({ peer: p.peer, s: p.sameTab ? me : p.presence }));
export function setHostG(v) {
  return (hostG = v);
}
export function setRcode(v) {
  return (rcode = v);
}
