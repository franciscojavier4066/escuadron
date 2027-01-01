import { cx } from '../partida/lienzo.js';

// Flechas en el borde de la pantalla. `p` es el punto que da `puntoEnOrilla`.
const SEPARADAS = 58;
// Las que quedarían encimadas se recorren hacia abajo.
export function separar(p, puestas) {
  const q = { ...p };
  while (puestas.some((o) => Math.hypot(o.x - q.x, o.y - q.y) < SEPARADAS) && q.y < p.y + SEPARADAS * 5) q.y += SEPARADAS;
  puestas.push(q);
  return q;
}
// Una punta de flecha con su texto, siempre hacia adentro de la pantalla.
export function flechaConTexto(p, color, colorTexto, texto, alfa) {
  const derecha = Math.cos(p.a) > 0;
  cx.save();
  cx.translate(p.x, p.y);
  cx.globalAlpha = alfa;
  cx.save();
  cx.rotate(p.a);
  cx.fillStyle = color;
  cx.strokeStyle = '#060918';
  cx.lineWidth = 3;
  cx.beginPath();
  cx.moveTo(20, 0);
  cx.lineTo(-4, -11);
  cx.lineTo(2, 0);
  cx.lineTo(-4, 11);
  cx.closePath();
  cx.stroke();
  cx.fill();
  cx.restore();
  cx.font = '700 12px "Chakra Petch",sans-serif';
  cx.textAlign = derecha ? 'right' : 'left';
  cx.lineWidth = 4;
  cx.strokeStyle = '#060918';
  cx.fillStyle = colorTexto;
  const x = derecha ? -10 : 10,
    y = Math.abs(Math.sin(p.a)) > 0.7 ? (Math.sin(p.a) > 0 ? -16 : 26) : 4;
  cx.strokeText(texto, x, y);
  cx.fillText(texto, x, y);
  cx.restore();
}
