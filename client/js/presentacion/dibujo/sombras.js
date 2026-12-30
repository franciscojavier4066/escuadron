import { drawHeroSpr } from '../graficos/heroes-sprites.js';
import { aspectoJugador } from '../partida/aspecto.js';
import { FX, G } from '../partida/estado.js';
import { cx } from '../partida/lienzo.js';

// Siluetas del héroe que deja una habilidad: las que se borran al deslizarse y el señuelo o clon, que se queda.
export function dibujarSombras(t) {
  for (const f of FX) {
    if (f.k !== 'sombra') continue;
    const al = f.t / f.m,
      s = Math.cos(f.a) < 0 ? -0.5 : 0.5;
    cx.save();
    cx.translate(f.x + (f.tinte ? Math.sin(t * 60) * 1.5 : 0), f.y);
    // El doble parpadea poco antes de irse.
    cx.globalAlpha = f.firme ? (f.t < 0.5 && Math.sin(t * 30) > 0 ? 0.25 : 0.75) : al * 0.5;
    cx.scale(s, 0.5);
    drawHeroSpr(G.rl[f.i], {}, aspectoJugador(f.i));
    cx.restore();
    if (!f.firme) continue;
    cx.globalAlpha = 0.8;
    cx.strokeStyle = f.tinte || '#94a3b8';
    cx.lineWidth = 2;
    cx.setLineDash([6, 5]);
    cx.beginPath();
    cx.ellipse(f.x, f.y + 24, 22, 8, 0, 0, 7);
    cx.stroke();
    cx.setLineDash([]);
    cx.globalAlpha = 1;
  }
}
