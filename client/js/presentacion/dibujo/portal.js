import { rnd } from '../../dominio/comun/util.js';
import { guaridaDe } from '../../dominio/mundos/guaridas.js';
import { PART } from '../partida/estado.js';
import { cx } from '../partida/lienzo.js';
import { textoPortal } from './nave.js';

// Los aros del portal, de afuera hacia adentro, con los colores del mundo.
const AROS = {
  ceniza: ['#7c2d12', '#c2410c', '#f97316', '#fb923c', '#fde68a'],
  peste: ['#1a2e05', '#3f6212', '#65a30d', '#a3e635', '#ecfccb'],
  glaciar: ['#0c4a6e', '#0369a1', '#0ea5e9', '#7dd3fc', '#f0f9ff'],
  tormenta: ['#1e1b4b', '#4338ca', '#a16207', '#facc15', '#fef9c3'],
  vacio: ['#2e1065', '#6b21a8', '#a21caf', '#e879f9', '#fdf4ff'],
  carmesi: ['#4c0519', '#9f1239', '#e11d48', '#fb7185', '#ffe4e6'],
};
// El portal que se abre junto a la nave. `G` es la partida.
export function dibujarPortal(G, mundo, t) {
  const A = guaridaDe(G.wd);
  if (!G.pt || !A) return;
  const [px, py] = G.pt,
    aros = AROS[mundo] || AROS.ceniza;
  cx.save();
  cx.translate(px, py);
  for (let k = 0; k < 5; k++) {
    cx.globalAlpha = 0.25 + k * 0.12;
    cx.strokeStyle = aros[k];
    cx.lineWidth = 8;
    cx.beginPath();
    cx.ellipse(0, 0, 95 - k * 16 + Math.sin(t * 4 + k) * 4, 120 - k * 20 + Math.cos(t * 3 + k) * 4, 0, 0, 7);
    cx.stroke();
  }
  cx.globalAlpha = 1;
  cx.fillStyle = '#0a0508cc';
  cx.beginPath();
  cx.ellipse(0, 0, 30, 45, 0, 0, 7);
  cx.fill();
  if (Math.random() < 0.6)
    PART.push({ x: px + rnd(-80, 80), y: py + rnd(-100, 100), vx: 0, vy: -60, t: 0.8, m: 0.8, c: aros[3], s: 6 });
  cx.font = '700 16px "Chakra Petch",sans-serif';
  cx.textAlign = 'center';
  cx.lineWidth = 4;
  cx.strokeStyle = '#060918';
  cx.strokeText(A.n, 0, -140);
  cx.fillStyle = aros[4];
  cx.fillText(A.n, 0, -140);
  cx.font = '600 12px Inter,sans-serif';
  cx.strokeText(textoPortal(G), 0, 150);
  cx.fillText(textoPortal(G), 0, 150);
  cx.restore();
}
