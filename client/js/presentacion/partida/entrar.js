import { prof } from '../../datos/perfil-repositorio.js';
import { hostG, me, myPeer, peers, push } from '../../datos/sala.js';
import { WW } from '../../dominio/comun/constantes.js';
import { ROLES } from '../../dominio/heroes/heroes.js';
import { CURM, FCOLS, FROWS, WH, setMap, setMapCata } from '../../dominio/mundos/mapa.js';
import { POT } from '../../dominio/objetos/pociones.js';
import { runeSet } from '../../dominio/objetos/runas.js';
import { dupInfo } from '../../dominio/partida/crear.js';
import { pvSpots } from '../../dominio/partida/enfrentamiento.js';
import { $ } from '../comun/dom.js';
import { setMode } from '../comun/modo.js';
import { toast } from '../comun/toast.js';
import { potSvg } from '../graficos/iconos.js';
import { setBagKey } from '../hud/bolsa.js';
import { cerrarCombinaciones } from '../hud/combinaciones/vista.js';
import { TITLE, setTITLE } from '../menu/titulo.js';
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
import { setFOG } from './niebla.js';
import { sfx } from '../sonido/efectos.js';
import { MUS } from '../sonido/musica.js';
import { costTxt, dupMsg } from '../textos.js';

export function findGame() {
  for (const p of peers()) {
    const g = p.sameTab ? hostG : p.presence && p.presence.g;
    if (g && Array.isArray(g.ps) && g.ps.includes(myPeer) && Array.isArray(g.pl)) return g;
  }
  return null;
}
export function clientCata(g) {
  setMapCata();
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
  setPART([]);
  me.act = [];
  toast('¡Entraron a la Catacumba del Dragón!', 3);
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
  if (g.cat) setMapCata();
  setINTRO_T0(g.ia != null ? performance.now() / 1000 - g.ia : -1e9);
  setINTRO_FX({});
  setG(g);
  setIdx(g.ps.indexOf(myPeer));
  me.mid = g.mid;
  if (g.dup > 0)
    setTimeout(() => {
      if (G && G.mid === g.mid) toast(dupMsg(dupInfo(g.rl)), 7);
    }, 400);
  me.act = [];
  me.rdy = 0;
  const a = (idx / Math.max(1, g.ps.length)) * Math.PI * 2,
    pvp0 = CURM.pvp ? pvSpots()[Math.max(0, idx) % 5] : null;
  setFOG(new Uint8Array(FCOLS * FROWS));
  setL({
    x: pvp0 ? pvp0[0] : WW / 2 + Math.cos(a) * 90,
    y: pvp0 ? pvp0[1] : WH - 260 + Math.sin(a) * 90,
    tx: 0,
    ty: 0,
    mv: false,
    jt: 0,
    jvx: 0,
    jvy: 0,
    jcd: 0,
    cds: { b: 0, q: 0, w: 0, e: 0, r: 0 },
    seq: 0,
    atk: false,
    lvl: 1,
    res: false,
  });
  setFX([]);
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
  $('menu').style.display = 'none';
  ['team', 'wave', 'bottom', 'toast'].forEach((i) => ($(i).style.display = i === 'bottom' ? 'grid' : 'block'));
  $('potbar').style.display = 'flex';
  $('gshop').style.display = 'none';
  $('potbar').innerHTML =
    `<button type="button" class="pot shopb" data-gb="1" title="Inventario (tecla I)">Inventario<kbd>I</kbd><b id="bagn">0</b></button><button type="button" class="pot shopb" data-gs="1" title="Tienda (tecla T)">Tienda<kbd>T</kbd></button><button type="button" class="pot shopb" data-gk="1" title="Combinaciones de pasivas (tecla C)">Combos<kbd>C</kbd><b id="combn"></b></button><button type="button" class="pot shopb" data-gm="1" title="Música (tecla M)">Música<kbd>M</kbd><b id="musn">${MUS.on ? 'Sí' : 'No'}</b></button><button type="button" class="pot shopb" data-gc="1" title="Configuración de controles">⚙<b id="ctln">${kbMode() ? 'Teclado' : 'Ratón'}</b></button>`;
  $('gbag').style.display = 'none';
  cerrarCombinaciones();
  setBagKey('');
  $('abil').innerHTML =
    `<div class="sts" id="stc"></div><div class="pots">${POT.map((p, i) => `<button type="button" class="pot" data-dp="${i}" title="${p.n} · ${p.d}"><i class="pfill" id="pf${i}" style="background:${p.col}40"></i>${potSvg(i)}<kbd>${i + 1}</kbd><b id="potn${i}">0</b></button>`).join('')}</div>` +
    ['q', 'w', 'e', 'r']
      .map(
        (k) =>
          `<div class="ab ${k === 'r' ? 'ult' : ''}" id="ab_${k}"><kbd>${k.toUpperCase()}</kbd><small>${ROLES[me.rl].ab[k][0]}</small><small class="ec">${costTxt(me.rl, k)}</small><small class="dm" id="dm_${k}"></small><div class="cd"></div><div class="t"></div><div class="rk"></div><button type="button" class="up" data-up="${k}" title="Subir (Mayús + ${k.toUpperCase()})">+</button></div>`,
      )
      .join('') +
    `<div class="spl"><div class="ab mini" id="ab_j"><kbd>D</kbd><small>Destello</small><div class="cd"></div><div class="t"></div></div></div>`;
  if (!g.tu) toast(g.ps.length > 1 ? `Misión con ${g.ps.length} pilotos` : 'Misión en solitario', 2.5);
  push(true);
}
