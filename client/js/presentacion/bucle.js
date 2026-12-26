import { push, setHostG } from '../datos/sala.js';
import { H } from '../dominio/partida/estado.js';
import { snap } from '../dominio/partida/resumen.js';
import { hostTick } from '../dominio/partida/simulacion.js';
import { mode } from './comun/modo.js';
import { drawMenuBg, drawWorld } from './dibujo/mundo.js';
import { actualizarHud } from './hud/hud.js';
import { clientTick } from './partida/actualizar.js';
import { enterGame, findGame } from './partida/entrar.js';
import { done, enPausa } from './partida/estado.js';
import { H2, W } from './partida/lienzo.js';
import { musPick } from './sonido/musica.js';
import { dibujarGuia } from './tutorial/guia.js';
import { actualizarTutorial } from './tutorial/tutorial.js';

let last = performance.now();
// En pausa se queda la última imagen; solo se repinta si cambia el tamaño de la ventana, porque eso borra el lienzo.
let dibujado = '';
function hayQueDibujar() {
  const tamano = W + 'x' + H2;
  if (enPausa() && dibujado === tamano) return false;
  dibujado = tamano;
  return true;
}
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
      if (hayQueDibujar()) {
        drawWorld(t, dt);
        dibujarGuia(t);
      }
      if (actualizarHud(dt)) actualizarTutorial();
    }
  }
  musPick();
  if (H) push(false);
  requestAnimationFrame(loop);
}
