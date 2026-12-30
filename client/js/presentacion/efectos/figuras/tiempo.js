import { VUELTA, camino, circulo, en, forma, suave } from './trazos.js';

const manecilla = (q, x, y, a, r, color, ancho) => camino(q, [[x, y], en(x, y, a, r)], color, ancho);
function horas(q, x, y, r, color, lado = 6) {
  q.fillStyle = color;
  for (let k = 0; k < 12; k++) {
    const [px, py] = en(x, y, (k / 12) * VUELTA, r);
    q.fillRect(px - lado / 2, py - lado / 2, lado, lado);
  }
}
// Aguja clavada en un enemigo: su aro se vacía y al cerrarse repite el golpe.
function aguja(q, f, { al, u, P, x, y }) {
  const baja = Math.max(0, 1 - u * 14) * 90,
    b = y - 22 - baja;
  q.globalAlpha = 1;
  forma(
    q,
    [
      [x - 5, b - 46],
      [x + 5, b - 46],
      [x + 1, b + 20],
      [x - 1, b + 20],
    ],
    '#ffd166',
  );
  circulo(q, x, b - 52, 9, P[1], 5);
  q.strokeStyle = P[1];
  q.lineWidth = 5;
  q.beginPath();
  q.arc(x, y, 32, -Math.PI / 2, -Math.PI / 2 + VUELTA * al);
  q.stroke();
  manecilla(q, x, y, -Math.PI / 2 + VUELTA * u, 26, P[0], 4);
}
// Burbuja donde los proyectiles se quedan quietos.
function burbuja(q, f, { u, P, x, y, t }) {
  const r = f.r * suave(u * 9) * (1 + Math.sin(t * 3) * 0.012),
    fin = Math.min(1, f.t / 0.3);
  q.globalAlpha = 0.16 * fin;
  circulo(q, x, y, r, P[2]);
  q.globalAlpha = 0.9 * fin;
  circulo(q, x, y, r, P[3], 9);
  circulo(q, x, y, r, P[1], 4);
  q.strokeStyle = P[0];
  q.lineWidth = 6;
  q.beginPath();
  q.arc(x, y, r * 0.82, 3.5, 4.4);
  q.stroke();
  q.globalAlpha = 0.6 * fin;
  horas(q, x, y, r * 0.9, P[0], 5);
}
// Reloj enorme en el suelo con las manecillas trabadas.
function detenido(q, f, { u, P, x, y, t }) {
  const r = f.r * suave(u * 8),
    fin = Math.min(1, f.t / 0.5),
    tiembla = Math.sin(t * 40) * 0.03;
  q.globalAlpha = 0.2 * fin;
  circulo(q, x, y, r, P[3]);
  q.globalAlpha = 0.95 * fin;
  circulo(q, x, y, r, P[2], 9);
  circulo(q, x, y, r - 12, P[1], 3);
  horas(q, x, y, r - 26, '#ffd166', 11);
  manecilla(q, x, y, -1.2 + tiembla, r * 0.72, P[0], 8);
  manecilla(q, x, y, 0.5 + tiembla, r * 0.46, P[1], 11);
  circulo(q, x, y, 10, '#ffd166');
}
// Flechas que suben alrededor de quien se acelera, con un reloj que corre.
function acelera(q, f, { al, u, P, x, y }) {
  q.globalAlpha = Math.min(1, al * 1.6);
  circulo(q, x, y, 34, P[1], 4);
  manecilla(q, x, y, u * VUELTA * 4, 28, P[0], 4);
  for (let k = 0; k < 3; k++) {
    const b = y + 14 - ((u * 2 + k / 3) % 1) * 66;
    camino(
      q,
      [
        [x - 14, b],
        [x, b - 12],
        [x + 14, b],
      ],
      k % 2 ? P[1] : P[2],
      6,
    );
  }
}
export const tiempo = { aguja, burbuja, detenido, acelera };
