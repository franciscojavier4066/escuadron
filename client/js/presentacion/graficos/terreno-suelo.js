import { srng } from '../../dominio/comun/util.js';
import { pCanvas, pD, pP, pR, pxGrid } from './pixel.js';

// Texturas del suelo de Glaciar Eco. Un píxel de dibujo son 4 de pantalla.
const HECHAS = {};
const lienzo = (ancho, alto) => {
  const c = document.createElement('canvas');
  c.width = ancho;
  c.height = alto;
  return [c, c.getContext('2d')];
};

// Hielo liso: más claro y con brillos largos, para distinguirlo de la nieve.
export function lisaImg(z) {
  if (z.im) return z.im;
  const n = Math.ceil(z.rx / 2),
    m = Math.ceil(z.ry / 2),
    [c, q] = lienzo(n, m),
    R = srng('liso' + Math.round(z.x) + z.rx),
    dentro = (x, y) => ((x + 0.5 - n / 2) / (n / 2)) ** 2 + ((y + 0.5 - m / 2) / (m / 2)) ** 2;
  for (let y = 0; y < m; y++)
    for (let x = 0; x < n; x++) {
      const d = dentro(x, y);
      if (d > 1) continue;
      q.fillStyle = d > 0.93 ? '#e0f2fe' : d > 0.82 ? '#6fb4dd' : (x + y * 2) % 23 < 2 ? '#7cc4ea' : '#4f9ac9';
      q.fillRect(x, y, 1, 1);
    }
  for (let k = 0; k < 14; k++) {
    const x = Math.floor(R() * n),
      y = Math.floor(R() * m),
      l = 3 + Math.floor(R() * 7);
    q.fillStyle = k % 3 ? '#a8dcf5' : '#f0faff';
    for (let i = 0; i < l; i++) if (dentro(x + i, y - (i >> 1)) < 0.8) q.fillRect(x + i, y - (i >> 1), 1, 1);
  }
  return (z.im = c);
}
// Colores de las losas: [borde, firme, luz, sombra, mota] y lo mismo para la frágil; `raja` es su grieta.
const LOSAS = {
  agua: {
    firme: ['#0e2238', '#3f5f80', '#6488a8', '#2b4460', '#4d7092'],
    fragil: ['#0e2238', '#7fa9c9', '#d3ecfb', '#4f7898', '#96bdda'],
    raja: '#0e2f57',
  },
  vacio: {
    firme: ['#0a0716', '#3b3856', '#5a5680', '#26243a', '#47446a'],
    fragil: ['#0a0716', '#8d86b5', '#ddd6fe', '#5a5480', '#a49dcb'],
    raja: '#c026d3',
  },
};
// Una losa: 'firme', 'fragil' (con grietas) o rota ('agua' o 'vacio', según el `hueco` del mapa).
export function losaImg(tipo, f, hueco = 'agua') {
  const k = 'losa' + tipo + f + hueco;
  if (HECHAS[k]) return HECHAS[k];
  const g = pxGrid(30),
    R = srng('losa' + tipo);
  if (tipo === 'agua') {
    pR(g, 0, 0, 29, 29, '#cfeaff');
    pR(g, 2, 2, 27, 27, '#2a64a0');
    pR(g, 4, 5, 25, 25, '#163e6e');
    for (const [x, y] of [
      [6, 9],
      [16, 13],
      [8, 19],
      [18, 22],
    ])
      pR(g, x + f * 2, y, x + 5 + f * 2, y, '#7dc4f4');
  } else if (tipo === 'vacio') {
    pR(g, 0, 0, 29, 29, '#4c1d95');
    pR(g, 2, 2, 27, 27, '#05020d');
    for (let i = 0; i < 9; i++) pP(g, 3 + R() * 23, 3 + R() * 23, (i + f) % 3 ? '#a78bfa' : '#ffffff');
  } else {
    const [borde, base, luz, sombra, mota] = LOSAS[hueco][tipo];
    pR(g, 0, 0, 29, 29, borde);
    pR(g, 1, 1, 28, 28, base);
    pR(g, 1, 1, 28, 1, luz);
    pR(g, 1, 1, 1, 28, luz);
    pR(g, 2, 28, 28, 28, sombra);
    for (let i = 0; i < 16; i++) pP(g, 2 + R() * 25, 2 + R() * 25, mota);
    if (tipo === 'fragil')
      for (const camino of [
        [
          [15, 14],
          [11, 10],
          [9, 5],
          [5, 3],
        ],
        [
          [15, 14],
          [20, 11],
          [22, 6],
          [26, 4],
        ],
        [
          [15, 14],
          [17, 19],
          [22, 22],
          [24, 27],
        ],
        [
          [15, 14],
          [10, 18],
          [8, 24],
          [4, 26],
        ],
      ])
        for (let i = 1; i < camino.length; i++)
          for (let s = 0; s <= 6; s++)
            pP(
              g,
              camino[i - 1][0] + ((camino[i][0] - camino[i - 1][0]) * s) / 6,
              camino[i - 1][1] + ((camino[i][1] - camino[i - 1][1]) * s) / 6,
              LOSAS[hueco].raja,
            );
  }
  return (HECHAS[k] = pCanvas(g));
}
// Fogata de cristal: llamas tibias entre puntas de hielo.
export function fogataImg(f) {
  const k = 'fogata' + f;
  if (HECHAS[k]) return HECHAS[k];
  const g = pxGrid(24);
  pR(g, 4, 20, 19, 21, '#1e3a5f');
  for (const [x, alto, c, luz] of [
    [4, 9, '#3b82c4', '#a5e3ff'],
    [18, 8, '#3b82c4', '#a5e3ff'],
    [7, 6, '#60a5fa', '#e0f2fe'],
    [15, 6, '#60a5fa', '#e0f2fe'],
  ])
    for (let y = 0; y < alto; y++) {
      const w = y < 2 ? 0 : 1;
      pR(g, x - w, 20 - alto + y, x + w, 20 - alto + y, c);
      pP(g, x - w, 20 - alto + y, luz);
    }
  pD(g, 11, 15, 4, '#f97316');
  pR(g, 10, 8 - f, 12, 12, '#f97316');
  pR(g, f ? 8 : 14, 10, f ? 8 : 14, 13, '#fb923c');
  pD(g, 11, 16, 2, '#ffd166');
  pR(g, 11, 11 + f, 11, 14, '#ffd166');
  pP(g, 11, 17, '#ffffff');
  return (HECHAS[k] = pCanvas(g));
}
