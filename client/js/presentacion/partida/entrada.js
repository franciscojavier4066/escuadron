import { WW } from '../../dominio/comun/constantes.js';
import { clamp } from '../../dominio/comun/util.js';
import { WH } from '../../dominio/mundos/mapa.js';
import { H } from '../../dominio/partida/estado.js';
import { $ } from '../comun/dom.js';
import { mode } from '../comun/modo.js';
import { alternarCombinaciones } from '../hud/combinaciones/vista.js';
import { elegirPasiva, eligiendoPasiva } from '../hud/eleccion/vista.js';
import { alternarBolsa } from '../hud/inventario/vista.js';
import { alternarTienda } from '../hud/tienda/vista.js';
import { abrirControles, alternarAuto } from '../menu/controles/vista.js';
import { abrirHerrero } from '../menu/herrero/vista.js';
import { doAct, drinkPot, jump, mouseWorld, upAct } from './acciones.js';
import { KEYS, kbMode } from './controles.js';
import { G, L, introLock, mouse, setMarker } from './estado.js';
import { cv } from './lienzo.js';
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
        L.pausaAuto = 0.4; // que el automático no vuelva a detenerte enseguida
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
    mouse.t = performance.now();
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
      if (eligiendoPasiva()) elegirPasiva(pk);
      else drinkPot(pk);
    }
    if (e.code === 'KeyT' && !e.repeat) {
      e.preventDefault();
      alternarTienda();
    }
    if (e.code === 'KeyI' && !e.repeat) {
      e.preventDefault();
      alternarBolsa();
    }
    if (e.code === 'KeyC' && !e.repeat && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      alternarCombinaciones();
    }
    if (e.code === 'KeyA' && !e.repeat && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      alternarAuto();
    }
    if (e.code === 'KeyM' && !e.repeat) {
      e.preventDefault();
      musToggle();
    }
    if (e.code === 'KeyF' && !e.repeat && G && G.sm && L && Math.hypot(L.x - G.sm[0], L.y - G.sm[1]) < 220) {
      e.preventDefault();
      abrirHerrero();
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
  $('potbar').addEventListener('mousedown', (e) => {
    e.stopPropagation();
    const b = e.target.closest('[data-dp]');
    if (b) drinkPot(+b.dataset.dp);
    if (e.target.closest('[data-gs]')) alternarTienda();
    if (e.target.closest('[data-gb]')) alternarBolsa();
    if (e.target.closest('[data-gk]')) alternarCombinaciones();
    if (e.target.closest('[data-gm]')) musToggle();
    if (e.target.closest('[data-ga]')) alternarAuto();
    if (e.target.closest('[data-gc]')) abrirControles();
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
