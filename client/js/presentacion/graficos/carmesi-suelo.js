import { pCanvas, pD, pxGrid } from './pixel.js';

// Pozas del Foso de Azufre. Cada imagen se hace una vez y se guarda.
// Tonos: [borde, orilla, medio, fondo, burbuja]
const TONO = {
  azufre: ['#fefce8', '#fde047', '#ca8a04', '#854d0e', '#fef9c3'],
  sangre: ['#ffe4e6', '#fb7185', '#be123c', '#7f1130', '#fecdd3'],
};
const hechas = {};
export function pozaImg(tipo, r, f) {
  const k = tipo + r + '|' + f;
  if (hechas[k]) return hechas[k];
  const [borde, orilla, medio, fondo, burbuja] = TONO[tipo],
    n = Math.ceil(r / 4),
    g = pxGrid(n * 2 + 4),
    c = n + 1.5;
  for (let y = 0; y < g.length; y++)
    for (let x = 0; x < g.length; x++) {
      const a = Math.atan2(y - c, x - c),
        d = Math.hypot(x - c, y - c) + Math.sin(a * 4 + r) * n * 0.06 + Math.sin(a * 7 + r * 2) * n * 0.03;
      if (d > n) continue;
      g[y][x] =
        d > n - 1.4
          ? borde
          : d > n - 3
            ? orilla
            : (x * 7 + y * 13 + ((x * y) % 11)) % 31 === 0
              ? orilla
              : d > n * 0.6
                ? medio
                : fondo;
    }
  [
    [0.4, -0.3],
    [-0.35, 0.25],
    [0.1, 0.5],
    [-0.2, -0.45],
  ].forEach(([bx, by], i) => {
    if ((i + f) % 2 === 0) pD(g, c + bx * n, c + by * n, 1, burbuja);
  });
  return (hechas[k] = pCanvas(g));
}
