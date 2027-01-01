import { push, setHostG } from '../datos/sala.js';
import { H } from '../dominio/partida/estado.js';
import { snap } from '../dominio/partida/resumen.js';
import { hostTick } from '../dominio/partida/simulacion.js';
import { mode } from './comun/modo.js';
import { drawMenuBg, drawWorld } from './dibujo/mundo.js';
import { actualizarHud } from './hud/hud.js';
import { clientTick } from './partida/actualizar.js';
import { enterGame, findGame } from './partida/entrar.js';
import { conAmigos, done, enPausa } from './partida/estado.js';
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
const PASO = 0.05; // lo más que avanza la partida de una vez
const ATRASO = 1; // segundos que se recuperan, como mucho, si el reloj de fondo se retrasa
const SIN_CUADROS = 150; // ms sin dibujar para dar la página por oculta aunque el navegador no lo diga
let cuadro = last;

function segundosDesde(now) {
  const s = Math.max(0, (now - last) / 1000);
  last = Math.max(last, now);
  return s;
}
function pasoAnfitrion(dt) {
  if (!H) return;
  hostTick(dt);
  setHostG(snap());
}
export function loop(now) {
  const dt = Math.min(PASO, segundosDesde(now));
  cuadro = now;
  const t = now / 1000;
  pasoAnfitrion(dt);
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
// Con amigos la partida no se detiene si cambias de página: sigue sin dibujar. Jugando solo sí te espera.
export function loopDeFondo() {
  const now = performance.now();
  if (!document.hidden && now - cuadro < SIN_CUADROS) return;
  if (mode !== 'game' || !conAmigos()) return;
  for (let falta = Math.min(ATRASO, segundosDesde(now)); falta > 0 && mode === 'game'; falta -= PASO) {
    const dt = Math.min(PASO, falta);
    pasoAnfitrion(dt);
    clientTick(dt, now - (falta - dt) * 1000);
  }
  if (H) push(false);
}
