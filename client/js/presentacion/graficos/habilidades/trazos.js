import { pOut, pP, pxGrid } from '../pixel.js';

// Herramientas para los iconos de habilidades: una cuadrícula de 24 × 24 con fondo del color del héroe.
export const LADO = 24;
const CENTRO = (LADO - 1) / 2;

// Relleno de un polígono [[x, y], …].
export function poli(g, puntos, c) {
  for (let y = 0; y < LADO; y++)
    for (let x = 0; x < LADO; x++) {
      let dentro = false;
      for (let i = 0, j = puntos.length - 1; i < puntos.length; j = i++) {
        const [xi, yi] = puntos[i],
          [xj, yj] = puntos[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dentro = !dentro;
      }
      if (dentro) pP(g, x, y, c);
    }
}
// Arco de grosor `w`, de `a0` a `a1` en vueltas (0 a la derecha, 0.25 abajo).
export function arco(g, cx, cy, r, a0, a1, c, w = 1) {
  const n = Math.ceil(Math.abs(a1 - a0) * r * 9);
  for (let k = 0; k <= n; k++) {
    const a = (a0 + ((a1 - a0) * k) / n) * Math.PI * 2;
    for (let q = 0; q < w; q++) pP(g, cx + Math.cos(a) * (r - q), cy + Math.sin(a) * (r - q), c);
  }
}
export const aro = (g, cx, cy, r, c, w = 1) => arco(g, cx, cy, r, 0, 1, c, w);
// Copia cada punto al otro lado del eje vertical.
export const espejo = (puntos) => puntos.map(([x, y]) => [LADO - 1 - x, y]);
export const puntos = (g, lista, c) => lista.forEach(([x, y]) => pP(g, x, y, c));
// Destello en cruz: brazos de largo `r`.
export function brillo(g, x, y, r, c, centro = '#ffffff') {
  for (let k = -r; k <= r; k++) {
    pP(g, x + k, y, c);
    pP(g, x, y + k, c);
  }
  pP(g, x, y, centro);
}

function fondo([oscuro, medio, claro]) {
  const g = pxGrid(LADO);
  for (let y = 0; y < LADO; y++)
    for (let x = 0; x < LADO; x++) {
      const d = Math.hypot(x - CENTRO, y - CENTRO),
        trama = (x + y) % 2 ? 0.8 : -0.8;
      g[y][x] = d + trama < 6.5 ? claro : d + trama < 11 ? medio : oscuro;
    }
  return g;
}
// `dibujar(g)` pinta la figura, que recibe borde oscuro; `luz(g)` lo que brilla encima, sin borde.
export function icono(colores, dibujar, luz) {
  const base = fondo(colores),
    capas = [pxGrid(LADO), pxGrid(LADO)];
  dibujar(capas[0]);
  luz?.(capas[1]);
  capas[0] = pOut(capas[0]);
  for (const capa of capas) capa.forEach((fila, y) => fila.forEach((c, x) => c && (base[y][x] = c)));
  return base;
}
// La cuadrícula como SVG: un trazo por color, juntando los puntos seguidos.
export function aSvg(g) {
  const trazos = {};
  g.forEach((fila, y) => {
    for (let x = 0; x < fila.length;) {
      const c = fila[x];
      let n = 1;
      while (fila[x + n] === c) n++;
      if (c) trazos[c] = (trazos[c] || '') + `M${x} ${y}h${n}v1h-${n}z`;
      x += n;
    }
  });
  return `<svg viewBox="0 0 ${LADO} ${LADO}" shape-rendering="crispEdges" aria-hidden="true">${Object.entries(trazos)
    .map(([c, d]) => `<path fill="${c}" d="${d}"/>`)
    .join('')}</svg>`;
}
