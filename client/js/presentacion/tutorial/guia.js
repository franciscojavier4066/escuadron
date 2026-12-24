import { mvList, G, L, camX, camY } from '../partida/estado.js';
import { cx } from '../partida/lienzo.js';

const COLOR = '#ffb066';
// Dibuja en el mapa a dónde ir: el círculo de destino y una flecha junto al héroe.
export function dibujarGuia(t) {
  if (!G || !G.tu || !L) return;
  const [, , , x, y, cumplido] = G.tu;
  if (cumplido) return;
  const destino = x != null ? { x, y } : masCercano();
  if (!destino) return;
  cx.save();
  cx.translate(-camX, -camY);
  cx.strokeStyle = cx.fillStyle = COLOR;
  if (x != null) circulo(destino, t);
  const d = Math.hypot(destino.x - L.x, destino.y - L.y);
  if (d > 130) flecha(Math.atan2(destino.y - L.y, destino.x - L.x), 74 + Math.sin(t * 6) * 5);
  cx.restore();
}
function masCercano() {
  return mvList().reduce((a, m) => (!a || Math.hypot(m.x - L.x, m.y - L.y) < Math.hypot(a.x - L.x, a.y - L.y) ? m : a), null);
}
function circulo({ x, y }, t) {
  cx.lineWidth = 5;
  cx.globalAlpha = 0.22;
  cx.beginPath();
  cx.arc(x, y, 60, 0, 7);
  cx.fill();
  cx.globalAlpha = 1;
  cx.stroke();
  cx.globalAlpha = 1 - ((t * 0.8) % 1);
  cx.beginPath();
  cx.arc(x, y, 60 + 40 * ((t * 0.8) % 1), 0, 7);
  cx.stroke();
  cx.globalAlpha = 1;
}
function flecha(a, r) {
  cx.save();
  cx.translate(L.x, L.y);
  cx.rotate(a);
  cx.beginPath();
  cx.moveTo(r + 22, 0);
  cx.lineTo(r, -13);
  cx.lineTo(r + 6, 0);
  cx.lineTo(r, 13);
  cx.closePath();
  cx.fill();
  cx.restore();
}
