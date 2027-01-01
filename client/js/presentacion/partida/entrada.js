import { $ } from '../comun/dom.js';
import { mode } from '../comun/modo.js';
import { alternarCombinaciones } from '../hud/combinaciones/vista.js';
import { elegirPasiva, eligiendoPasiva } from '../hud/eleccion/vista.js';
import { alternarBolsa } from '../hud/inventario/vista.js';
import { bajarDeLaNave, puedeBajar } from '../hud/bajar/vista.js';
import { preguntandoSubir, subirALaNave } from '../hud/subir/vista.js';
import { alternarTienda } from '../hud/tienda/vista.js';
import { alternarAuto } from '../menu/controles/vista.js';
import { doAct, drinkPot, pulsarHabilidad } from './acciones.js';
import { mouseWorld } from './apuntar.js';
import { alternarSalida, hablarConHerrero, usarBarra, usarBotonera } from './botones.js';
import { KEYS, kbMode } from './controles.js';
import { esEspectador, seguirOtro } from './espectador.js';
import { usarDestello, usarHechizo } from './hechizos.js';
import { L, enPausa, introLock, mouse, setMarker } from './estado.js';
import { cv } from './lienzo.js';
import { irA } from './terreno.js';
import { musToggle } from '../sonido/musica.js';

function pulsarMapa(e) {
  if (mode !== 'game' || !L || enPausa() || introLock()) return;
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  if (e.button === 2) {
    if (L.wu > 0) {
      L.wu = 0;
      L.cds.b = 0;
    }
    L.bs = 0;
    irA(mouseWorld());
    L.rdrag = true;
    setMarker({ x: L.tx, y: L.ty, t: 0.5 });
  }
  if (e.button === 0) {
    L.atk = true;
    doAct('b');
  }
}
export function iniciarEntrada() {
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('mousedown', pulsarMapa);
  addEventListener('mouseup', (e) => {
    if (!L) return;
    if (e.button === 0) L.atk = false;
    if (e.button === 2) L.rdrag = false;
  });
  addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.t = performance.now();
    // Si soltó el botón fuera de la ventana, aquí se nota.
    if (L && !(e.buttons & 2)) L.rdrag = false;
  });
  addEventListener('keydown', (e) => {
    if (mode !== 'game') return;
    const k = { KeyQ: 'q', KeyW: 'w', KeyE: 'e', KeyR: 'r' }[e.code];
    if (k) {
      e.preventDefault();
      if (!e.repeat) pulsarHabilidad(k);
    }
    if (e.code === 'KeyD') {
      e.preventDefault();
      if (!e.repeat) usarHechizo('d');
    }
    if (e.code === 'Space') {
      e.preventDefault();
      if (kbMode()) {
        if (L && !e.repeat) {
          L.atk = true;
          doAct('b');
        }
      } else usarDestello();
    }
    if (e.code.startsWith('Arrow')) {
      e.preventDefault();
      if (esEspectador()) {
        if (!e.repeat && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) seguirOtro(e.code === 'ArrowLeft' ? -1 : 1);
      } else if (kbMode()) KEYS.add(e.code);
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
    if (e.code === 'KeyF' && !e.repeat && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      if (!hablarConHerrero()) usarHechizo('f'); // junto al herrero, F es para hablarle
    }
    if (e.code === 'Enter' && !e.repeat && (preguntandoSubir() || puedeBajar())) {
      e.preventDefault();
      if (preguntandoSubir()) subirALaNave();
      else bajarDeLaNave();
    }
    if (e.code === 'Escape') {
      e.preventDefault();
      alternarSalida();
    }
  });
  $('potbar').addEventListener('mousedown', (e) => {
    e.stopPropagation();
    usarBotonera(e.target);
  });
  $('abil').addEventListener('mousedown', (e) => {
    const pocion = e.target.closest('[data-dp]');
    // El Destello va hacia el cursor: con un clic en su casilla saldría hacia la barra.
    if (!pocion && !e.target.closest('.ab:not(.destello)')) return;
    e.preventDefault();
    e.stopPropagation();
    if (pocion || e.button === 0) usarBarra(e.target);
    else pulsarMapa(e); // el clic derecho sigue moviendo al héroe aunque caiga sobre la barra
  });
  $('abil').addEventListener('contextmenu', (e) => e.preventDefault());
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
