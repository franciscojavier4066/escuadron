import { EVOLUCIONES } from '../../dominio/partida/evoluciones-catalogo.js';
import { PODER } from '../../dominio/partida/pasivas-evolucionadas.js';
import { cx } from '../partida/lienzo.js';

// Lo que rodea siempre al héroe con cada evolución. `v` es su lugar y `t` los segundos.
const girando = (v, t, { cuantas, radio, giro }, dibujar) => {
  for (let k = 0; k < cuantas; k++) {
    const a = t * giro + (k * 6.283) / cuantas;
    cx.save();
    cx.translate(v.x + Math.cos(a) * radio, v.y + Math.sin(a) * radio);
    cx.rotate(a + Math.PI / 2);
    dibujar(k);
    cx.restore();
  }
};
const cuadro = (c, x, y, w, h) => {
  cx.fillStyle = c;
  cx.fillRect(x, y, w, h);
};
function aura(v, radio, relleno, borde, t) {
  cx.save();
  cx.globalAlpha = 0.14 + 0.05 * Math.sin(t * 5);
  cx.fillStyle = relleno;
  cx.beginPath();
  cx.arc(v.x, v.y, radio, 0, 7);
  cx.fill();
  cx.globalAlpha = 0.6;
  cx.strokeStyle = borde;
  cx.lineWidth = 3;
  cx.setLineDash([12, 8]);
  cx.lineDashOffset = -t * 30;
  cx.stroke();
  cx.restore();
}
// Chispas que suben alrededor de los pies: marca discreta de las que solo se ven al golpear.
function brasas(v, t, colores) {
  cx.save();
  for (let k = 0; k < 8; k++) {
    const p = (t * 0.7 + k / 8) % 1,
      a = k * 2.4;
    cx.globalAlpha = 0.9 * (1 - p);
    cuadro(colores[k % colores.length], v.x + Math.cos(a) * 30 - 2, v.y + 18 + Math.sin(a) * 10 - p * 50, 4, 4);
  }
  cx.restore();
}
const DIBUJA = {
  plaga: (v, t) => brasas(v, t, ['#a3e635', '#fb923c']),
  cero: (v, t) => brasas(v, t, ['#ffffff', '#7dd3fc']),
  cataclismo: (v, t) => brasas(v, t, ['#ff7a1a', '#7dd3fc', '#fde047']),
  supernova: (v, t) =>
    girando(v, t, PODER.supernova, () => {
      cx.shadowColor = '#fb923c';
      cx.shadowBlur = 14;
      cuadro('#c2410c', -9, -9, 18, 18);
      cuadro('#fb923c', -12, -5, 24, 10);
      cuadro('#fde68a', -6, -6, 12, 12);
      cuadro('#ffffff', -3, -3, 6, 6);
    }),
  hidra: (v, t) => aura(v, PODER.hidra.radio, '#16a34a', '#4ade80', t),
  huracan: (v, t) =>
    girando(v, t, PODER.huracan, () => {
      cuadro('#475569', -5, -22, 10, 44);
      cuadro('#cbd5e1', -3, -20, 6, 38);
      cuadro('#ffffff', -1, -20, 2, 32);
      cuadro('#b45309', -7, 14, 14, 4);
    }),
  fenix: (v, t) => {
    aura(v, 44 + 4 * Math.sin(t * 4), '#fbbf24', '#fde047', t);
    brasas(v, t, ['#fde047', '#f97316']);
  },
};
export function dibujarEvoluciones(cuales, v, t) {
  for (const u of cuales || []) DIBUJA[EVOLUCIONES[u]?.id]?.(v, t);
}
