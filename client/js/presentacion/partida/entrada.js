import { prof, saveProf } from '../../datos/perfil-repositorio.js';
import { syncMe } from '../../datos/sala.js';
import { WW } from '../../dominio/comun/constantes.js';
import { clamp } from '../../dominio/comun/util.js';
import { DIF } from '../../dominio/mundos/dificultad.js';
import { WH } from '../../dominio/mundos/mapa.js';
import { ITEM } from '../../dominio/objetos/catalogo.js';
import { KIND, KINDN, equipLo } from '../../dominio/objetos/equipo.js';
import { H } from '../../dominio/partida/estado.js';
import { $ } from '../comun/dom.js';
import { mode } from '../comun/modo.js';
import { toast } from '../comun/toast.js';
import { toggleBag } from '../hud/bolsa.js';
import { alternarCombinaciones } from '../hud/combinaciones/vista.js';
import { SVO, svChoose } from '../hud/pasivas.js';
import { renderGShop, toggleGShop } from '../hud/tienda.js';
import { openCfg } from '../menu/controles.js';
import { openSmith } from '../menu/herrero.js';
import { doAct, drinkPot, jump, mouseWorld, pushAct, upAct } from './acciones.js';
import { KEYS, kbMode } from './controles.js';
import { G, L, introLock, mouse, setMarker } from './estado.js';
import { cv } from './lienzo.js';
import { sfx } from '../sonido/efectos.js';
import { musToggle } from '../sonido/musica.js';

export function iniciarEntrada() {
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('mousedown', (e) => {
    if (mode !== 'game' || !L || introLock()) return;
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    if (e.button === 2) {
      if (L.wu > 0) {
        L.wu = 0;
        L.cds.b = 0;
      }
      L.bs = 0;
      const w = mouseWorld();
      L.tx = clamp(w.x, 20, WW - 20);
      L.ty = clamp(w.y, 20, WH - 20);
      L.mv = true;
      L.rdrag = true;
      setMarker({ x: L.tx, y: L.ty, t: 0.5 });
    }
    if (e.button === 0) {
      L.atk = true;
      doAct('b');
    }
  });
  addEventListener('mouseup', (e) => {
    if (!L) return;
    if (e.button === 0) L.atk = false;
    if (e.button === 2) L.rdrag = false;
  });
  addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    if (L && L.rdrag) {
      const w = mouseWorld();
      L.tx = clamp(w.x, 20, WW - 20);
      L.ty = clamp(w.y, 20, WH - 20);
      L.mv = true;
    }
  });
  addEventListener('keydown', (e) => {
    if (mode !== 'game') return;
    const k = { KeyQ: 'q', KeyW: 'w', KeyE: 'e', KeyR: 'r' }[e.code];
    if (k) {
      e.preventDefault();
      if (!e.repeat) {
        if (e.shiftKey) upAct(k);
        else doAct(k);
      }
    }
    if (e.code === 'KeyD') {
      e.preventDefault();
      if (!e.repeat) jump();
    }
    if (e.code === 'Space') {
      e.preventDefault();
      if (kbMode()) {
        if (L && !e.repeat) {
          L.atk = true;
          doAct('b');
        }
      } else jump();
    }
    if (e.code.startsWith('Arrow')) {
      e.preventDefault();
      if (kbMode()) KEYS.add(e.code);
    }
    const pk = { Digit1: 0, Digit2: 1, Digit3: 2 }[e.code];
    if (pk != null && !e.repeat) {
      e.preventDefault();
      if (SVO) svChoose(pk);
      else drinkPot(pk);
    }
    if (e.code === 'KeyT' && !e.repeat) {
      e.preventDefault();
      toggleGShop();
    }
    if (e.code === 'KeyI' && !e.repeat) {
      e.preventDefault();
      toggleBag();
    }
    if (e.code === 'KeyC' && !e.repeat && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      alternarCombinaciones();
    }
    if (e.code === 'KeyM' && !e.repeat) {
      e.preventDefault();
      musToggle();
    }
    if (e.code === 'KeyF' && !e.repeat && G && G.sm && L && Math.hypot(L.x - G.sm[0], L.y - G.sm[1]) < 220) {
      e.preventDefault();
      openSmith();
    }
    if (e.code === 'Escape') {
      e.preventDefault();
      if ($('over').style.display === 'grid') return;
      const l = $('leave');
      l.style.display = l.style.display === 'grid' ? 'none' : 'grid';
      $('leaveTxt').textContent = G.tu
        ? 'Estás en el tutorial. Puedes salir cuando quieras y repetirlo desde el menú.'
        : H
          ? 'Eres el anfitrión: si sales, la misión termina para todos. El juego sigue mientras este menú está abierto.'
          : 'El juego sigue mientras este menú está abierto. Si sales, te llevas el 70 % del oro y todos los objetos que ya recogiste.';
    }
  });
  $('gshop').addEventListener('click', (e) => {
    if (e.target.closest('[data-gx]')) {
      toggleGShop();
      return;
    }
    const bp = e.target.closest('[data-bp]');
    if (bp) {
      pushAct('k' + bp.dataset.bp);
      sfx('pick');
      return;
    }
    const ge = e.target.closest('[data-ge]');
    if (ge) {
      const id = ge.dataset.ge,
        cap = Math.min(prof.slots, DIF[G.df | 0].sl);
      if (prof.lo.includes(id)) prof.lo = prof.lo.filter((x) => x !== id);
      else {
        const q = equipLo(prof.lo, id);
        if (!q.old && prof.lo.length >= cap) {
          toast('Espacios llenos (' + cap + '): quita uno primero', 1.6);
          return;
        }
        prof.lo = q.lo;
        if (q.old) toast(`Cambiaste ${ITEM[q.old].n} por ${ITEM[id].n} (solo un objeto de tipo ${KINDN[KIND[id]]})`, 2.2);
      }
      saveProf();
      syncMe();
      renderGShop(true);
    }
  });
  $('potbar').addEventListener('mousedown', (e) => {
    e.stopPropagation();
    const b = e.target.closest('[data-dp]');
    if (b) drinkPot(+b.dataset.dp);
    if (e.target.closest('[data-gs]')) toggleGShop();
    if (e.target.closest('[data-gb]')) toggleBag();
    if (e.target.closest('[data-gk]')) alternarCombinaciones();
    if (e.target.closest('[data-gm]')) musToggle();
    if (e.target.closest('[data-gc]')) openCfg();
  });
  $('svc').addEventListener('mousedown', (e) => {
    e.stopPropagation();
    const b = e.target.closest('[data-sv]');
    if (b) svChoose(+b.dataset.sv);
  });
  $('abil').addEventListener('mousedown', (e) => {
    const p = e.target.closest('[data-dp]');
    if (p) {
      e.preventDefault();
      e.stopPropagation();
      drinkPot(+p.dataset.dp);
      return;
    }
    const b = e.target.closest('.ab.can'); // toda la casilla sube la habilidad, no solo el «+»
    if (b) {
      e.preventDefault();
      e.stopPropagation();
      upAct(b.id.slice(3));
    }
  });
  addEventListener('blur', () => {
    KEYS.clear();
    if (L) {
      L.atk = false;
      L.rdrag = false;
    }
  });
  addEventListener('keyup', (e) => {
    if (e.code.startsWith('Arrow')) {
      KEYS.delete(e.code);
      if (kbMode() && L && !KEYS.size) L.mv = false;
    }
    if (e.code === 'Space' && kbMode() && L) L.atk = false;
  });
}
