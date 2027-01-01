import { prof } from '../../datos/perfil-repositorio.js';
import { hostG, me, myPeer, peers, push } from '../../datos/sala.js';
import { WW } from '../../dominio/comun/constantes.js';
import { CURM, FCOLS, FROWS, WH, inicioDelMapa, setMap, setMapGuarida } from '../../dominio/mundos/mapa.js';
import { runeSet } from '../../dominio/objetos/runas.js';
import { dupInfo } from '../../dominio/partida/crear.js';
import { pvSpots } from '../../dominio/partida/enfrentamiento.js';
import { $ } from '../comun/dom.js';
import { conA } from '../../dominio/comun/frases.js';
import { setMode } from '../comun/modo.js';
import { toast } from '../comun/toast.js';
import { armarBarra } from '../hud/barra/armar.js';
import { cerrarPaneles } from '../hud/paneles.js';
import { SLOTC } from '../graficos/figuras.js';
import { cerrarSubida } from '../menu/subida/vista.js';
import { TITLE, setTITLE } from '../menu/titulo.js';
import { olvidarAspectos } from './aspecto.js';
import { olvidarMascotas } from './mascotas.js';
import { kbMode } from './controles.js';
import {
  G,
  L,
  idx,
  setANIM,
  setFX,
  setG,
  setINTRO_FX,
  setINTRO_T0,
  setIdx,
  setL,
  setLastG,
  setMV,
  setMaxHt,
  setPART,
  setPDEAD,
  setPV,
  setRUL,
  setSeenAct,
  setShake,
  setTXT,
} from './estado.js';
import { vaciarAgenda } from '../efectos/agenda.js';
import { olvidarSeguido } from './espectador.js';
import { hechizosQueLleva } from './hechizos.js';
import { FOG, setFOG } from './niebla.js';
import { sfx } from '../sonido/efectos.js';
import { MUS } from '../sonido/musica.js';
import { dupMsg } from '../textos.js';

export function findGame() {
  for (const p of peers()) {
    const g = p.sameTab ? hostG : p.presence && p.presence.g;
    if (g && Array.isArray(g.ps) && g.ps.includes(myPeer) && Array.isArray(g.pl)) return g;
  }
  return null;
}
export function clientGuarida(g) {
  setMapGuarida();
  me.mid = g.mid;
  setG(g);
  setFOG(new Uint8Array(FCOLS * FROWS));
  const i = g.ps.indexOf(myPeer),
    a = (i / Math.max(1, g.ps.length)) * 6.283;
  L.x = WW / 2 + Math.cos(a) * 90;
  L.y = WH - 260 + Math.sin(a) * 90;
  L.mv = false;
  L.jt = 0;
  setMV(new Map());
  setFX([]);
  vaciarAgenda();
  setPART([]);
  me.act = [];
  toast(`¡Entraron ${conA(CURM.guarida.la)}!`, 3);
  setShake(0.6);
  sfx('lvl');
  push(true);
}
export function enterGame(g) {
  if (TITLE) {
    setTITLE(0);
    $('title').style.display = 'none';
    $('menu').style.display = '';
  }
  setMap(g.wd | 0, g.mp | 0);
  if (g.cat) setMapGuarida();
  setINTRO_T0(g.ia != null ? performance.now() / 1000 - g.ia : -1e9);
  setINTRO_FX({});
  setG(g);
  setIdx(g.ps.indexOf(myPeer));
  olvidarAspectos();
  olvidarMascotas();
  me.mid = g.mid;
  if (g.dup > 0)
    setTimeout(() => {
      if (G && G.mid === g.mid) toast(dupMsg(dupInfo(g.rl)), 7);
    }, 400);
  me.act = [];
  me.rdy = 0;
  const a = (idx / Math.max(1, g.ps.length)) * Math.PI * 2,
    inicio = inicioDelMapa(),
    pvp0 = CURM.pvp ? pvSpots()[Math.max(0, idx) % 5] : null;
  setFOG(new Uint8Array(FCOLS * FROWS));
  setL({
    x: pvp0 ? pvp0[0] : inicio.x + Math.cos(a) * 90,
    y: pvp0 ? pvp0[1] : inicio.y + Math.sin(a) * 90,
    tx: 0,
    ty: 0,
    mv: false,
    jt: 0,
    jvx: 0,
    jvy: 0,
    jcd: 0,
    hech: hechizosQueLleva(g.tu), // los de D y F
    hcd: {}, // lo que le falta a cada uno; el Destello usa jcd
    fantasma: 0, // segundos que aún atraviesa las rocas
    cds: { b: 0, q: 0, w: 0, e: 0, r: 0 },
    seq: 0,
    atk: false,
    mira: null, // a quién acaba de pegar el automático: { x, y, t }
    lvl: 1,
    res: false,
  });
  if (CURM.arena || CURM.vigilia) FOG.fill(1); // se ven enteros: hay que saber de dónde viene cada enemigo
  olvidarSeguido();
  setFX([]);
  vaciarAgenda();
  setTXT([]);
  setPART([]);
  setMV(new Map());
  setPV(new Map());
  setSeenAct({});
  setANIM({});
  setMaxHt(0);
  setPDEAD([]);
  {
    const q = runeSet(prof.ru);
    setRUL({
      as: (q.s.has('ritmo') ? 0.08 : 0) + 0.04 * q.f.ata,
      ms: (q.s.has('agil') ? 0.05 : 0) + (q.s.has('brisa') ? 0.03 : 0) + 0.03 * q.f.vel,
    });
  }
  setLastG(performance.now());
  me.x = L.x;
  me.y = L.y;
  setMode('game');
  cerrarSubida(); // la sala pudo arrancar mientras celebraba
  $('menu').style.display = 'none';
  ['team', 'wave', 'defensa', 'ficha', 'bottom', 'toast', 'registro', 'palanca', 'girar'].forEach(
    (i) => ($(i).style.display = i === 'bottom' || i === 'team' ? 'grid' : i === 'defensa' ? 'flex' : 'block'),
  );
  $('potbar').style.display = 'flex';
  $('ficha').style.setProperty('--c', SLOTC[idx]);
  armarBarra({ heroe: me.rl, hechizos: L.hech, musica: MUS.on, teclado: kbMode(), auto: prof.auto });
  cerrarPaneles();
  if (!g.tu) toast(g.ps.length > 1 ? `Misión con ${g.ps.length} pilotos` : 'Misión en solitario', 2.5);
  push(true);
}
