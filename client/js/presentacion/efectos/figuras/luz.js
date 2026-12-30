import { VUELTA, azar, camino, circulo, en, forma, suave } from './trazos.js';

// Rayo ancho de luz en línea recta.
function haz(q, f, { al, u, P, x, y }) {
  const largo = f.len * suave(u * 4),
    fin = en(x, y, f.a, largo);
  q.globalAlpha = al * 0.4;
  camino(q, [[x, y], fin], P[2], f.w);
  q.globalAlpha = al;
  camino(q, [[x, y], fin], P[1], f.w * 0.5 * al + 4);
  camino(q, [[x, y], fin], P[0], f.w * 0.24 * al + 3);
  circulo(q, x, y, f.w * 0.55 * al, P[1]);
  for (let k = 0; k < 9; k++) {
    const [px, py] = en(x, y, f.a, largo * ((azar(k) + u * 0.5) % 1)),
      lado = (azar(k + 5) - 0.5) * f.w * 1.3;
    q.fillStyle = P[k % 2];
    q.fillRect(px - Math.sin(f.a) * lado - 3, py + Math.cos(f.a) * lado - 3 - u * 20, 6, 6);
  }
}
// Lazo que ondula entre dos pilotos: `con` da el lugar del otro.
function lazo(q, f, { P, x, y, t }) {
  const o = f.con();
  if (!o) return;
  const d = Math.hypot(o.x - x, o.y - y),
    a = Math.atan2(o.y - y, o.x - x),
    puntos = [];
  for (let k = 0; k <= 16; k++) {
    const v = k / 16,
      s = Math.sin(v * Math.PI) * Math.sin(v * 9 - t * 7) * 11;
    puntos.push([x + Math.cos(a) * d * v - Math.sin(a) * s, y + Math.sin(a) * d * v + Math.cos(a) * s]);
  }
  q.globalAlpha = 0.45 * Math.min(1, f.t * 3);
  camino(q, puntos, P[3], 9);
  q.globalAlpha = Math.min(1, f.t * 3);
  camino(q, puntos, P[1], 4);
  for (let k = 0; k < 3; k++) {
    const [px, py] = puntos[Math.floor(((t * 0.9 + k / 3) % 1) * 16)];
    circulo(q, px, py, 6, P[0]);
  }
}
// Gotas de luz que caen en el área.
function gotas(q, f, { al, u, P, x, y }) {
  q.globalAlpha = al * 0.22;
  circulo(q, x, y, f.r, P[2]);
  q.globalAlpha = al;
  circulo(q, x, y, f.r * suave(u * 2), P[1], 4);
  for (let k = 0; k < 26; k++) {
    const [px, py] = en(x, y, k * 2.4, f.r * Math.sqrt((k + 0.5) / 26)),
      cae = (u * 2.4 + azar(k)) % 1;
    if (cae > 0.85) circulo(q, px, py, 9 * (cae - 0.7) * 3, P[0], 2);
    else {
      q.fillStyle = P[k % 2];
      q.fillRect(px - 2, py - 120 * (0.85 - cae), 5, 15);
    }
  }
}
// Columna de luz con una estrella: alguien se levanta.
function columna(q, f, { al, u, P, x, y, t }) {
  const w = f.r * 0.4 * al + 8;
  q.globalAlpha = al * 0.45;
  q.fillStyle = P[1];
  q.fillRect(x - w, y - 340, w * 2, 350);
  q.globalAlpha = al;
  q.fillStyle = P[0];
  q.fillRect(x - w * 0.35, y - 340, w * 0.7, 350);
  const alto = y - 30 - suave(u) * 60,
    s = [];
  for (let k = 0; k < 10; k++) s.push(en(x, alto, (k / 10) * VUELTA + t, k % 2 ? 12 : 32));
  forma(q, s, P[1]);
  circulo(q, x, alto, 8, P[0]);
  circulo(q, x, y, f.r * suave(u * 1.4), P[1], 10 * al);
  circulo(q, x, y, f.r * suave(u * 1.4) - 8, P[0], 3);
}
export const luz = { haz, lazo, gotas, columna };
