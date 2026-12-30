import { camino, circulo, en, forma, suave } from './trazos.js';

// Media luna que barre de un lado al otro. `h`: medio ángulo.
function tajo(q, f, { al, u, P, x, y }) {
  const fin = f.a - f.h + suave(u * 1.8) * 2 * f.h,
    ini = Math.max(f.a - f.h, fin - 1.5 * f.h),
    puntos = [];
  for (let k = 0; k <= 14; k++) puntos.push(en(x, y, ini + ((fin - ini) * k) / 14, f.r));
  for (let k = 14; k >= 0; k--)
    puntos.push(en(x, y, ini + ((fin - ini) * k) / 14, f.r * (1 - 0.42 * Math.sin((k / 14) * Math.PI * 0.8))));
  q.globalAlpha = al;
  forma(q, puntos, P[2]);
  camino(q, puntos.slice(0, 15), P[0], 6);
}
// Dos cortes cruzados sobre el golpeado.
function cruce(q, f, { al, u, P, x, y }) {
  q.globalAlpha = al;
  for (const [d, desde] of [
    [0.78, 0],
    [-0.78, 0.25],
  ]) {
    const v = Math.min(1, Math.max(0, (u - desde) * 4));
    if (!v) continue;
    const [a, b] = [en(x, y, f.a + d + Math.PI, f.r), en(x, y, f.a + d, f.r * (2 * v - 1))];
    camino(q, [a, b], P[2], 12);
    camino(q, [a, b], P[0], 5);
  }
}
// Púas de sangre que salen de un centro.
function puas(q, f, { al, u, P, x, y }) {
  const r = f.r * suave(u * 1.6);
  q.globalAlpha = al * 0.35;
  circulo(q, x, y, r, P[3]);
  q.globalAlpha = al;
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2,
      largo = r * (k % 2 ? 1 : 0.72);
    forma(q, [en(x, y, a - 0.16, r * 0.25), en(x, y, a, largo), en(x, y, a + 0.16, r * 0.25)], k % 2 ? P[2] : P[1]);
  }
  circulo(q, x, y, f.r * 0.2 * al + 6, P[0]);
}
// Chispazo del golpe sobre un enemigo: estrella que se abre.
function golpe(q, f, { al, u, P, x, y }) {
  q.globalAlpha = al;
  const r = f.r * (0.4 + suave(u) * 0.8);
  for (let k = 0; k < 4; k++) {
    const a = f.a + (k * Math.PI) / 2;
    forma(q, [en(x, y, a, r), en(x, y, a + 0.8, r * 0.25), en(x, y, a - 0.8, r * 0.25)], P[1]);
  }
  circulo(q, x, y, r * 0.3, P[0]);
}
export const corte = { tajo, cruce, puas, golpe };
