import { VUELTA, camino, circulo, en, forma, suave } from './trazos.js';

// Anticipación: la fuerza se junta en el héroe.
function carga(q, f, { u, P, x, y, t }) {
  const r = f.r * (1.35 - u * 0.95);
  q.globalAlpha = 0.35 + u * 0.6;
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * VUELTA + t * 5;
    camino(q, [en(x, y, a, r), en(x, y, a + 0.25, r * 0.62)], k % 2 ? P[0] : P[1], 5);
  }
  q.lineCap = 'butt';
  circulo(q, x, y, r, P[2], 3);
}
// Muro de escudo que avanza en cono.
function embate(q, f, { al, u, P, x, y }) {
  const r = f.r * suave(u * 1.5);
  for (const [atras, color, ancho] of [
    [46, P[3], 6],
    [24, P[2], 10],
    [0, P[1], 14],
    [-3, P[0], 5],
  ]) {
    if (r - atras < 12) continue;
    q.globalAlpha = al * (atras > 0 ? 0.6 : 1);
    q.strokeStyle = color;
    q.lineWidth = ancho;
    q.beginPath();
    q.arc(x, y, r - atras, f.a - f.h, f.a + f.h);
    q.stroke();
  }
}
// Domo de la Ciudadela: cúpula de placas con el borde en el suelo.
function domo(q, f, { u, P, x, y, t }) {
  const abre = suave(u * 14),
    r = f.r * abre,
    fin = Math.min(1, (f.t || 0) / 0.5);
  q.globalAlpha = 0.13 * fin;
  circulo(q, x, y, r, P[2]);
  q.globalAlpha = 0.5 * fin;
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * VUELTA + 0.26;
    camino(q, [en(x, y, a, r), en(x, y, a, r * 0.55)], P[2], 3);
    camino(q, [en(x, y, a, r * 0.55), en(x, y, a + VUELTA / 6, r * 0.55)], P[2], 3);
  }
  q.globalAlpha = fin;
  circulo(q, x, y, r, P[3], 12);
  circulo(q, x, y, r, P[1], 6);
  // Un brillo recorre el borde.
  q.strokeStyle = P[0];
  q.lineWidth = 6;
  q.beginPath();
  q.arc(x, y, r, t * 1.6, t * 1.6 + 0.7);
  q.stroke();
}
// El domo o un cristal al romperse.
function trozos(q, f, { al, u, P, x, y }) {
  q.globalAlpha = al;
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * VUELTA,
      [px, py] = en(x, y, a, f.r * (0.85 + u * 0.45)),
      g = 13 * al + 3;
    forma(q, [en(px, py, a + u * 5, g), en(px, py, a + u * 5 + 2.2, g), en(px, py, a + u * 5 + 4, g * 0.7)], P[k % 3]);
  }
}
export const escudo = { carga, embate, domo, trozos };
