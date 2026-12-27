import { dePareja } from '../../parejas/paletas.js';
import { pP, pR } from '../../pixel.js';

// Colores: [luz, principal, sombra, broche]. `borde` dice cómo termina la tela.
export const CAPAS = {
  capa: { c: ['#a78bfa', '#7c3aed', '#4c1d95', '#ede9fe'], borde: 'liso', motas: '#e9d5ff' },
  capav: { c: ['#d6b98c', '#a9824f', '#6b4a24', '#fef9c3'], borde: 'liso', motas: '#fef9c3' },
  dcapa: { c: ['#f87171', '#991b1b', '#5b1313', '#fbbf24'], borde: 'alas' },
  hcapa: { c: ['#bae6fd', '#23608f', '#163a5c', '#f0f9ff'], borde: 'carambanos' },
  mantoe: { c: ['#a5b4fc', '#4338ca', '#1e1b4b', '#e9d5ff'], borde: 'roto', motas: '#c7d2fe' },
  ...dePareja('capa', ({ luz, principal, sombra, detalle }, familia) => ({
    c: [luz, principal, sombra, detalle],
    borde: { serrada: 'roto', verdugo: 'roto', rompecorazas: 'carambanos', eclipse: 'alas' }[familia] ?? 'liso',
    motas: detalle,
  })),
};
const ARRIBA = 9,
  ABAJO = 22;
// Hacia dónde se va la tela en cada pose.
const VUELO = { pasoA: -1, pasoB: 1, ataque: -1, sinArma: -1 };
const HASTA = {
  liso: () => ABAJO,
  alas: (x) => ABAJO - (Math.abs(x) % 3 === 1 ? 2 : 0),
  carambanos: (x) => ABAJO + (x % 2 ? 1 : -1),
  roto: (x) => ABAJO - ((x * 7) % 3),
};

// La tela, detrás del cuerpo: se abre hacia abajo y se mueve al caminar.
export function dibujarCapa(g, { c: [luz, principal, sombra], borde, motas }, pose, calidad) {
  const vuelo = VUELO[pose] ?? 0;
  for (let x = 2; x <= 22; x++)
    for (let y = ARRIBA; y <= HASTA[borde](x); y++) {
      const abre = (y - ARRIBA) / (ABAJO - ARRIBA),
        dx = y > 14 ? vuelo : 0,
        izquierda = Math.round(8 - 4 * abre) + dx,
        derecha = Math.round(18 + 2 * abre) + dx;
      if (x < izquierda || x > derecha) continue;
      const pliegue = x === izquierda ? luz : x > 16 || x % 3 === 0 ? sombra : principal,
        fin = y === HASTA[borde](x);
      pP(g, x, y, fin ? (calidad ?? (borde === 'liso' ? sombra : luz)) : pliegue);
    }
  if (motas)
    for (const [x, y] of [
      [6, 15],
      [5, 19],
      [7, 20],
      [19, 18],
    ])
      pP(g, x + vuelo, y, motas);
}
// El cuello y el broche, delante del pecho.
export function dibujarBroche(g, { c: [luz, principal, , broche] }, calidad) {
  pR(g, 9, 9, 17, 9, principal);
  pR(g, 11, 9, 15, 9, luz);
  pP(g, 13, 9, broche);
  pP(g, 13, 10, calidad ?? broche);
}
