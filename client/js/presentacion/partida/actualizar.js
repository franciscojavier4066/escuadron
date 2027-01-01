import { conA } from '../../dominio/comun/frases.js';
import { me, myPeer, presOf, push } from '../../datos/sala.js';
import { WW } from '../../dominio/comun/constantes.js';
import { clamp } from '../../dominio/comun/util.js';
import { RKI } from '../../dominio/heroes/habilidades.js';
import { ROLES } from '../../dominio/heroes/heroes.js';
import { KITS } from '../../dominio/heroes/kits/index.js';
import { MATERIALES } from '../../dominio/mundos/materiales.js';
import { guaridaDe } from '../../dominio/mundos/guaridas.js';
import { CURM, WH, gateY, pushOut } from '../../dominio/mundos/mapa.js';
import { MON } from '../../dominio/mundos/monstruos.js';
import { QC, QN, idec } from '../../dominio/objetos/calidad.js';
import { ITEMS } from '../../dominio/objetos/catalogo.js';
import { CHT, PAS, UPG, UPK } from '../../dominio/objetos/cofres.js';
import { MATS } from '../../dominio/objetos/mejora.js';
import { GEMS, GK } from '../../dominio/objetos/piedras.js';
import { POT } from '../../dominio/objetos/pociones.js';
import { anotarPosicion, crearTrayectoria, posicionEn } from '../../dominio/sala/trayectoria.js';
import { leerEnjambre } from '../../dominio/partida/leer-resumen.js';
import { $ } from '../comun/dom.js';
import { tactil } from '../comun/tactil.js';
import { setToastT, toast, toastT } from '../comun/toast.js';
import { burst, spawnFx } from '../efectos/crear.js';
import { pasoAgenda } from '../efectos/agenda.js';
import { impactosDeLluvia } from '../efectos/lluvia-meteoritos.js';
import { animarSalto } from '../efectos/salto-monstruos.js';
import { SLOTC } from '../graficos/figuras.js';
import { svEvents } from '../hud/pasivas.js';
import { basicoAutomatico, doAct, sendAct } from './acciones.js';
import { mouseWorld } from './apuntar.js';
import { blancoAuto } from './automatico.js';
import { achLive, itemLive } from './avisos.js';
import { direccion, kbAim, kbPt, sinCursor } from './controles.js';
import { clientGuarida, findGame } from './entrar.js';
import { esEspectador } from './espectador.js';
import {
  FX,
  G,
  L,
  MV,
  PART,
  PDEAD,
  PV,
  RUL,
  TXT,
  enPausa,
  idx,
  introLock,
  lastG,
  maxHt,
  seenAct,
  setFX,
  setG,
  setIdx,
  setLastG,
  setMaxHt,
  setPART,
  setShake,
  setTXT,
} from './estado.js';
import { pasoHechizos } from './hechizos.js';
import { pasoSaltoHabilidad } from './salto-habilidad.js';
import { finish } from './terminar.js';
import { arrastrar, caminar, irA, respetarJaula } from './terreno.js';
import { sfx } from '../sonido/efectos.js';

// «+3 Esquirlas Glaciales», de un número que trae cuál es (centenas) y cuántos.
const nombreMaterial = (v) => {
  const M = MATERIALES[Math.floor(v / 100)] || MATERIALES[0],
    n = v % 100;
  return `+${n} ${n === 1 ? M.n : M.varios}`;
};
export function cdLocal(k) {
  const R = ROLES[me.rl],
    st = G.pl[idx];
  if (k === 'b')
    return (
      R.acd /
      Math.min(
        1.9,
        (st[14] & 1 ? 1.3 : 1) *
          (1 + 0.15 * ((st[20] || [])[1] || 0) + RUL.as) *
          (st[14] & 64 ? 1.2 : 1) *
          (st[14] & 2048 ? 1.2 : 1) *
          (me.rl === 'luchador' ? 1 + 0.03 * (st[23] || 0) : 1) *
          (1 + ((st[34] || [])[1] || 0) / 100),
      )
    );
  return (1 - 0.05 * Math.max(0, ((st[24] || [])[RKI[k]] || 1) - 1)) * KITS[me.rl][k].cd * (1 - st[12] / 100);
}
export function posOf(i) {
  const peer = G.ps[i];
  if (peer === myPeer) return { x: L.x, y: L.y, a: me.a, j: me.j };
  const s = presOf(peer);
  const v = PV.get(peer);
  return v || (s ? { x: +s.x || WW / 2, y: +s.y || WH / 2, a: +s.a || 0, j: s.j } : { x: WW / 2, y: WH / 2, a: 0, j: 0 });
}
export function clientTick(dt, now) {
  const g = findGame();
  if (g && g.cat && g.pm && g.pm === me.mid) clientGuarida(g);
  if (g && g.mid === me.mid) {
    setG(g);
    setLastG(now);
    setIdx(g.ps.indexOf(myPeer));
  } else if (now - lastG > 6000) {
    finish(G, 'Sin conexión con el anfitrión');
    return;
  }
  if (idx < 0) return;
  if (enPausa()) {
    push(false);
    return;
  }
  const st = G.pl[idx],
    dead = st[6],
    R = ROLES[me.rl];
  G.pl.forEach((s, i) => {
    const d = s[6] && !s[15];
    if (d && !PDEAD[i] && i !== idx) {
      toast(String(G.nm[i]).slice(0, 16) + ' cayó: sigue la flecha para revivirlo', 2.4);
      sfx('hit');
    }
    PDEAD[i] = d;
  });
  if (st[2] > L.lvl) {
    L.lvl = st[2];
    toast('¡Nivel ' + st[2] + '!' + (st[2] === 6 ? ' Definitiva lista' : ''), 1.6);
    sfx('lvl');
  }
  if (!dead && !introLock() && !(st[14] & 4096)) {
    const hacia = direccion();
    if (hacia) {
      L.face = Math.atan2(hacia.y, hacia.x);
      L.tx = clamp(L.x + hacia.x * 80, 20, WW - 20);
      L.ty = clamp(L.y + hacia.y * 80, 20, WH - 20);
      L.mv = true;
    }
    // Con el clic derecho sostenido sigue al cursor aunque el mouse no se mueva, también después de un salto.
    if (L.rdrag && !(L.jt > 0)) irA(mouseWorld());
    if (L.wu > 0) {
      L.wu -= dt;
      if (L.wu <= 0) {
        L.wu = 0;
        if (sinCursor()) me.a = kbAim();
        sendAct('b');
        L.bs = Math.min(0.3, cdLocal('b') * 0.4);
      }
    } else if (L.bs > 0) L.bs -= dt;
    pasoSaltoHabilidad(dt);
    if (L.jt > 0) {
      L.jt -= dt;
      L.x += L.jvx * dt;
      L.y += L.jvy * dt;
      L.vx = L.vy = 0;
      if (Math.random() < 0.8) PART.push({ x: L.x, y: L.y, vx: 0, vy: 0, t: 0.3, m: 0.3, c: SLOTC[idx] });
    } else {
      const camina = L.mv && !(L.wu > 0) && !(L.bs > 0 && !hacia) && !(st[14] & 8192),
        rapidez =
          R.sp *
          (1 + 0.12 * ((st[20] || [])[5] || 0) + RUL.ms + ((st[34] || [])[0] || 0) / 100) *
          (st[14] & 256 ? 0.7 : 1) *
          (st[14] & 512 ? 1.1 : 1);
      const antes = { x: L.x, y: L.y };
      caminar(camina ? rapidez : 0, dt);
      arrastrar(dt);
      respetarJaula(antes);
    }
    if (!(L.fantasma > 0)) pushOut(L, 16, G.mid);
    L.x = clamp(L.x, 20, WW - 20);
    L.y = Math.max(L.y, gateY(G.gz || 0) + 16);
    L.y = clamp(L.y, 20, WH - 20);
    const w = sinCursor() ? kbPt() : mouseWorld();
    me.a = Math.atan2(w.y - L.y, w.x - L.x);
    if (L.cds.b <= 0) {
      const blanco = blancoAuto();
      if (blanco) basicoAutomatico(blanco);
      else if (L.atk) doAct('b');
    }
    if (L.mira?.t > 0) {
      L.mira.t -= dt;
      me.a = Math.atan2(L.mira.y - L.y, L.mira.x - L.x);
    }
  } else {
    L.mv = false;
    L.salto = null;
    L.jt = 0;
    L.wu = 0;
    L.bs = 0;
  }
  me.j = L.jt > 0 ? 1 : 0;
  L.jcd -= dt;
  pasoHechizos(dt);
  for (const k in L.cds) L.cds[k] -= dt;
  me.x = L.x;
  me.y = L.y;
  svEvents();
  pasoAgenda(dt);
  // otros pilotos: interpolación y acciones
  G.ps.forEach((peer, i) => {
    if (peer === myPeer) return;
    const s = presOf(peer);
    if (!s) return;
    const tx = +s.x || 0,
      ty = +s.y || 0;
    let v = PV.get(peer);
    if (!v) {
      v = { x: tx, y: ty, a: +s.a || 0, j: 0, ruta: crearTrayectoria(), aviso: null };
      PV.set(peer, v);
    }
    // Cada aviso suyo es un objeto nuevo; una versión vieja del juego no manda la hora.
    if (v.aviso !== s) {
      v.aviso = s;
      anotarPosicion(v.ruta, { llega: now, envio: +s.tm || now, x: tx, y: ty, a: +s.a || 0 });
    }
    const ox = v.x,
      oy = v.y;
    Object.assign(v, posicionEn(v.ruta, now));
    v.sp = Math.hypot(v.x - ox, v.y - oy) / Math.max(dt, 1e-3);
    v.j = s.j;
    const acts = Array.isArray(s.act) ? s.act : [];
    const top = acts.reduce((m, a) => Math.max(m, +a[0] || 0), 0);
    if (seenAct[peer] === undefined) {
      seenAct[peer] = top;
      return;
    }
    for (const a of acts) {
      // Sus habilidades llegan como evento del anfitrión; el básico, por su presencia.
      if (Array.isArray(a) && +a[0] > seenAct[peer] && a[1] === 'b') spawnFx(i, G.rl[i], v.x, v.y, +a[2], +a[3], s.au);
    }
    seenAct[peer] = Math.max(seenAct[peer], top);
  });
  // monstruos interpolados
  const ids = new Set();
  for (const m of [...G.m, ...leerEnjambre(G.en)]) {
    ids.add(m[0]);
    let v = MV.get(m[0]);
    if (!v) {
      v = { x: m[2], y: m[3], t: m[1], hp: m[4] };
      MV.set(m[0], v);
    }
    const f = 1 - Math.exp(-dt * 12);
    v.x += (m[2] - v.x) * f;
    v.y += (m[3] - v.y) * f;
    v.hp = m[4];
    v.st = m[5];
    v.sl = m[6];
    v.tl = m[7];
    v.p2 = m[8];
    v.fl = m[9];
    v.br = m[10];
    v.esc = m[12] || 0;
    animarSalto(v, m[11] || 0, dt);
  }
  for (const [id, v] of MV)
    if (!ids.has(id)) {
      burst(v.x, v.y, MON[v.t].col, MON[v.t].boss ? 60 : 14, MON[v.t].boss ? 320 : 160);
      if (MON[v.t].boss) setShake(0.5);
      MV.delete(id);
    }
  impactosDeLluvia();
  // números flotantes
  for (const h of G.ht) {
    if (h[0] <= maxHt) continue;
    setMaxHt(Math.max(maxHt, h[0]));
    const [, x, y, v, k] = h;
    const T = {
      0: [String(v), '#e8ecff', 16],
      1: [v + '!', '#ffd166', 22],
      2: ['+' + v, '#4ade80', 16],
      3: ['Nivel ' + v, '#c4b5fd', 20],
      4: ['-' + v, '#ff6b6b', 15],
      5: ['+' + v + ' oro', '#ffd166', 16],
      6: [UPG[UPK[v]]?.[0] || '', UPG[UPK[v]]?.[1] || '#fff', 17],
      7: [
        (() => {
          const d = idec(v);
          return (ITEMS[d.i]?.n || 'Objeto') + (d.q ? ' ' + QN[d.q] : '');
        })(),
        QC[idec(v).q] !== '#e8ecff' ? QC[idec(v).q] : ITEMS[idec(v).i]?.col || '#fff',
        20,
      ],
      8: ['¡Revivido!', '#4ade80', 22],
      9: [(CHT[v]?.n || 'Cofre') + ' abierto', CHT[v]?.col || '#fff', 22],
      10: [PAS[v] ? PAS[v][0] + ': ' + PAS[v][1] : '', PAS[v]?.[2] || '#fff', 17],
      11: ['Escudo por ' + v + ' s', '#38bdf8', 17],
      12: ['¡Guardianes!', '#ff5a5f', 20],
      14: ['¡Corazón de piedra!', '#38bdf8', 18],
      15: ['Esquivado', '#e8ecff', 15],
      16: ['Escudo automático', '#38bdf8', 16],
      20: [POT[v]?.n || '', POT[v]?.col || '#fff', 17],
      21: [v === 3 ? '¡El Dragón despierta!' : v === 2 ? '¡Acechador alfa!' : v ? '¡El Jefe!' : '¡Subjefe!', '#fb7185', 24],
      28: [`¡Se abrió un portal ${conA(guaridaDe(v)?.la)}!`, guaridaDe(v)?.col, 22],
      29: ['¡Todos al portal!', '#f97316', 18],
      30: ['¡El Dragón alza el vuelo!', '#ef4444', 24],
      34: ['¡Armadura de hielo!', '#7dd3fc', 22],
      35: ['+' + v + ' pieles de hielo', '#bae6fd', 20],
      33: [(GEMS[GK[v]] || GEMS.rf).n + ' obtenida', (GEMS[GK[v]] || GEMS.rf).c, 20],
      31: ['¡Renaces con el poder del Dragón!', '#ef4444', 22],
      32: ['+' + v + ' escamas de dragón', '#f97316', 20],
      26: ['¡A bordo!', '#4ade80', 18],
      27: ['¡Llegan ayudantes! (oleada ' + v + ')', '#fb923c', 20],
      25: ['¡El Jefe se enfurece!', '#ff1f3d', 26],
      43: ['¡Héroe eliminado!', '#ff3b5c', 24],
      44: ['¡Eliminación!', '#facc15', 22],
      45: ['¡Te aplastó una roca!', '#f97316', 20],
      37: ['+' + (v % 100) + ' ' + (MATS[Math.floor(v / 100)] || MATS[0]).n, (MATS[Math.floor(v / 100)] || MATS[0]).c, 20],
      38: ['¡Llave obtenida! Se abre el paso', '#fde68a', 22],
      39: ['¡Sello falso! Emboscada', '#ff3b5c', 24],
      40: ['¡Furia final del Señor del Abismo!', '#ff1f3d', 26],
      41: [tactil() ? '¡Llegó el herrero! Acércate y toca su botón' : '¡Llegó el herrero! Acércate y pulsa F', '#fbbf24', 24],
      42: ['Piso superado', '#4ade80', 22],
      36: ['¡Se enfurece! Embiste más seguido', '#ff1f3d', 22],
      23: ['¡Paso abierto!', '#4ade80', 24],
      63: [`¡Le brotan ${v} cabezas!`, '#bef264', 24],
      24: ['¡Jefe derrotado! La nave viene por ustedes', '#ffd166', 24],
      17: ['-' + v + ' ¡crítico!', '#ff3b5c', 21],
      18: [v >= 3 ? '¡Veneno ×3!' : '¡Envenenado!', '#84cc16', 17],
      46: ['-' + v, '#fb923c', 14],
      47: ['-' + v, '#7dd3fc', 14],
      48: ['¡Quemado!', '#fb923c', 17],
      49: ['¡Congelado!', '#bae6fd', 20],
      57: ['¡Limpio!', '#4ade80', 17],
      58: ['¡Bloqueado!', '#e7cfa3', 18],
      50: ['¡Helado!', '#7dd3fc', 16],
      51: [nombreMaterial(v), MATERIALES[Math.floor(v / 100)]?.c, 20],
      54: ['¡' + (Object.values(MON)[v]?.n || 'Subjefe') + '!', '#fb7185', 24],
      52: ['¡Escudo de escarcha!', '#5eead4', 16],
      53: ['Escudo -' + v, '#5eead4', 14],
      55: ['¡Marca sangrienta!', '#fda4af', 18],
      60: ['¡Llevas un sello! Corre al altar', '#f0abfc', 22],
      61: ['Sello en el altar: ' + Math.floor(v / 10) + '/' + (v % 10), '#4ade80', 24],
      62: ['¡Se cayó el sello!', '#ff3b5c', 22],
      56: ['+' + v + ' gema de astucia', '#34d399', 20],
      19: ['-' + v, '#84cc16', 14],
    }[k];
    if (k === 9) {
      sfx('lvl');
      toast((CHT[v]?.n || 'Cofre') + ' abierto', 1.8);
    }
    if (k === 60 || k === 61) sfx(k === 61 ? 'lvl' : 'pick');
    if (k === 10 && PAS[v]) toast('Pasiva de misión: ' + PAS[v][0] + ' (' + PAS[v][1] + ')', 2.6);
    if (T) TXT.push({ x, y, s: T[0], c: T[1], z: T[2], t: 1, m: 1 });
    if (k === 5 || k === 6 || k === 7) sfx('pick');
    if (k === 4 || k === 17) sfx('hit');
  }
  FX.forEach((f) => {
    f.t -= dt;
    if (f.k === 'shot' || f.k === 'orb') {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
    }
  });
  setFX(FX.filter((f) => f.t > 0));
  PART.forEach((p) => {
    if (p.g) p.vy += p.g * dt;
    if (p.dr) {
      const k = Math.max(0, 1 - p.dr * dt);
      p.vx *= k;
      p.vy *= k;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.t -= dt;
  });
  setPART(PART.filter((p) => p.t > 0).slice(-500));
  TXT.forEach((t) => {
    t.y -= 30 * dt;
    t.t -= dt;
  });
  setTXT(TXT.filter((t) => t.t > 0));
  setToastT(toastT - dt);
  if (toastT <= 0)
    $('toast').textContent =
      dead && CURM.pvp && !esEspectador() // con alguien a quien ver, lo dice su panel
        ? 'Te eliminaron. Espera a que termine el enfrentamiento.'
        : '';
  achLive(st);
  itemLive(st);
  if (G.st === 'over') finish(G, (G.pw != null ? G.pw === myPeer : G.win) ? 'Victoria' : 'Derrota');
  push(false);
}
