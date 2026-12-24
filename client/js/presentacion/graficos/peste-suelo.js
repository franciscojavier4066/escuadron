import { linea, pCanvas, pD, pOut, pP, pR, pxGrid } from './pixel.js';

// Charcos, nubes y semilla de la Cuenca de Peste. Cada imagen se hace una vez y se guarda.
const hechas = {};
const una = (k, hacer) => hechas[k] || (hechas[k] = hacer());

// `r`: radio en el mapa; se dibuja a 4 px por punto. Borde claro para que se distinga del suelo.
export const charcoImg = (r, f) =>
  una(`c${r}|${f}`, () => {
    const n = Math.ceil(r / 4),
      g = pxGrid(n * 2 + 4),
      c = n + 1.5;
    for (let y = 0; y < g.length; y++)
      for (let x = 0; x < g.length; x++) {
        const a = Math.atan2(y - c, x - c),
          d = Math.hypot(x - c, y - c) + Math.sin(a * 5 + r) * n * 0.05 + Math.sin(a * 3 + r * 2) * n * 0.05;
        if (d > n) continue;
        const mancha = (x * 7 + y * 13 + ((x * y) % 11)) % 29;
        g[y][x] =
          d > n - 1.4 ? '#d9f99d' : d > n - 3 ? '#a3e635' : mancha === 0 ? '#a3e635' : d > n * 0.6 ? '#4d7c0f' : '#3f6212';
      }
    const burbujas = [
      [0.4, -0.3],
      [-0.35, 0.25],
      [0.1, 0.5],
      [-0.2, -0.45],
    ];
    burbujas.forEach(([bx, by], k) => {
      if ((k + f) % 2) return;
      pD(g, c + bx * n, c + by * n, 1, '#ecfccb');
    });
    return pCanvas(g);
  });
export const nubeImg = () =>
  una('n', () => {
    const N = 72,
      g = pxGrid(N);
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const a = Math.atan2(y - 36, x - 36),
          d = Math.hypot(x - 36, y - 36) + Math.sin(a * 7) * 2.2 + Math.sin(a * 4 + 1) * 2.4;
        if (d > 32) continue;
        const v = Math.sin(x * 0.33 + Math.sin(y * 0.21) * 2) + Math.sin(y * 0.4 + x * 0.12);
        if (d > 27 && (x + y) % 2) continue;
        g[y][x] = v > 0.9 ? '#a8bf6a' : v > -0.4 ? '#7a944a' : '#566f35';
      }
    return pCanvas(g);
  });
// etapa: 0 brote · 1 capullo · 2 flor
export const semillaImg = (etapa) =>
  una('s' + etapa, () => {
    const g = pxGrid(32);
    pD(g, 16, 27, 4, '#8a5a34', '#5f3b22');
    pR(g, 8, 28, 24, 30, '#5f3b22');
    const alto = [18, 13, 9][etapa];
    linea(
      g,
      [
        [16, 26],
        [15, 21],
        [16, alto],
      ],
      '#4ade80',
    );
    for (const l of [-1, 1]) {
      pD(g, 16 + l * 4, 22, 2, '#22c55e', '#15803d');
      if (etapa) pD(g, 16 + l * 5, 17, 2, '#4ade80', '#15803d');
    }
    if (etapa === 2) {
      for (let k = 0; k < 8; k++)
        pD(g, 16 + Math.cos(k * 0.785) * 5, 8 + Math.sin(k * 0.785) * 5, 2, k % 2 ? '#fef9c3' : '#ffffff');
      pD(g, 16, 8, 3, '#facc15', '#d97706');
    } else {
      pD(g, 16, alto, 2 + etapa, '#fde047', '#ca8a04');
      pP(g, 15, alto - 1, '#ffffff');
    }
    return pCanvas(pOut(g));
  });
