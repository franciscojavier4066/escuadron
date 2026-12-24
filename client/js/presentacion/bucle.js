import { push, setHostG } from '../datos/sala.js';
import { H } from '../dominio/partida/estado.js';
import { snap } from '../dominio/partida/resumen.js';
import { hostTick } from '../dominio/partida/simulacion.js';
import { mode } from './comun/modo.js';
import { drawMenuBg, drawWorld } from './dibujo/mundo.js';
import { hud, hudT, setHudT } from './hud/hud.js';
import { clientTick } from './partida/actualizar.js';
import { enterGame, findGame } from './partida/entrar.js';
import { done } from './partida/estado.js';
import { musPick } from './sonido/musica.js';
import { dibujarGuia } from './tutorial/guia.js';
import { actualizarTutorial } from './tutorial/tutorial.js';

let last = performance.now();
export function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  if (H) {
    hostTick(dt);
    setHostG(snap());
  }
  if (mode === 'menu') {
    const g = findGame();
    if (g && g.st === 'play' && !done.has(g.mid)) enterGame(g);
    drawMenuBg(t);
  } else {
    clientTick(dt, now);
    if (mode === 'game') {
      drawWorld(t, dt);
      dibujarGuia(t);
      if (setHudT(hudT + dt) > 0.1) {
        setHudT(0);
        hud();
        actualizarTutorial();
      }
    }
  }
  musPick();
  if (H) push(false);
  requestAnimationFrame(loop);
}
