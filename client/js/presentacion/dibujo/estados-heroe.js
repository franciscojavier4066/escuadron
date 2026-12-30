import { cx } from '../partida/lienzo.js';

// Lo que una habilidad le deja puesto al héroe. Cada bit viene en su estado (`bmask` en dominio/partida/estado.js).
const VUELTA = Math.PI * 2;
const arco = (x, y, r, a0, a1, color, ancho) => {
  cx.strokeStyle = color;
  cx.lineWidth = ancho;
  cx.beginPath();
  cx.arc(x, y, r, a0, a1);
  cx.stroke();
};
const bloque = (x, y, w, h, color) => {
  cx.fillStyle = color;
  cx.fillRect(Math.round(x - w / 2), Math.round(y - h / 2), w, h);
};
// Bastión resonante: escudo de luz hacia donde mira.
function bastion({ x, y, a = 0 }, t) {
  for (const [r, color, ancho] of [
    [50, '#1d4ed8', 9],
    [50, '#7dd3fc', 5],
    [44, '#f0f9ff', 2],
  ])
    arco(x, y, r, a - 1.05, a + 1.05, color, ancho);
  const r = 50 + ((t * 40) % 22);
  cx.globalAlpha = 1 - (r - 50) / 22;
  arco(x, y, r, a - 0.8, a + 0.8, '#7dd3fc', 2);
  cx.globalAlpha = 1;
}
// Corteza viva: la piedra que gira, con sus brotes.
function piedra({ x, y }, t) {
  const px = x + Math.cos(t * 3) * 44,
    py = y + Math.sin(t * 3) * 30;
  cx.setLineDash([5, 8]);
  cx.strokeStyle = '#c08a4a88';
  cx.lineWidth = 2;
  cx.beginPath();
  cx.ellipse(x, y, 44, 30, 0, 0, VUELTA);
  cx.stroke();
  cx.setLineDash([]);
  bloque(px, py, 26, 22, '#1a1020');
  bloque(px, py, 20, 16, '#c08a4a');
  bloque(px - 3, py - 3, 12, 8, '#e7cfa3');
  bloque(px + 8, py - 11, 6, 8, '#4ade80');
  bloque(px - 6, py - 12, 5, 6, '#4ade80');
}
// Velo de sangre: cintas que envuelven al héroe.
function velo({ x, y }, t) {
  for (let k = 0; k < 3; k++) {
    const a = t * 3.4 + (k * VUELTA) / 3;
    cx.globalAlpha = 0.8;
    cx.strokeStyle = k % 2 ? '#fb7185' : '#ff3b5c';
    cx.lineWidth = 4;
    cx.beginPath();
    cx.ellipse(x, y + 2, 31, 14, Math.sin(t + k) * 0.5, a, a + 1.6);
    cx.stroke();
  }
  cx.globalAlpha = 0.16;
  cx.fillStyle = '#ff3b5c';
  cx.beginPath();
  cx.arc(x, y, 34, 0, VUELTA);
  cx.fill();
  cx.globalAlpha = 1;
}
// Marcha férrea: chispas de hierro en las botas.
function marcha({ x, y, a = 0 }, t) {
  for (let k = 0; k < 4; k++) {
    const v = (t * 2.4 + k / 4) % 1;
    cx.globalAlpha = 1 - v;
    bloque(x - Math.cos(a) * v * 40 + (k % 2 ? 8 : -8), y + 24 - v * 10, 9, 3, k % 2 ? '#ffd166' : '#e2e8f0');
  }
  cx.globalAlpha = 1;
}
// Rocío protector: gotas que suben.
function rocio({ x, y }, t) {
  for (let k = 0; k < 5; k++) {
    const v = (t * 0.9 + k / 5) % 1;
    cx.globalAlpha = 1 - v;
    bloque(x + Math.sin(k * 2.4 + t) * 22, y + 18 - v * 46, 4, 7, k % 2 ? '#bae6fd' : '#4ade80');
  }
  cx.globalAlpha = 1;
}
// Estandarte de guerra: una llamita sobre la cabeza.
function estandarte({ x, y }, t) {
  const s = Math.sin(t * 9) * 2;
  bloque(x + 22, y - 26, 8, 10 + s, '#ff7a1a');
  bloque(x + 22, y - 25, 4, 6 + s, '#ffd166');
}
// Paso lateral: el siguiente básico va cargado.
function golpe({ x, y, a = 0 }, t) {
  const [px, py] = [x + Math.cos(a) * 30, y + Math.sin(a) * 30],
    r = 7 + Math.sin(t * 14) * 2;
  bloque(px, py, r * 2.6, 3, '#ffd166');
  bloque(px, py, 3, r * 2.6, '#ffd166');
  bloque(px, py, 6, 6, '#ffffff');
}
const ESTADOS = [
  [8, bastion],
  [16, piedra],
  [1024, velo],
  [32768, golpe],
  [65536, estandarte],
  [131072, marcha],
  [262144, rocio],
];
export function dibujarEstados(p, bits, t) {
  for (const [bit, dibujar] of ESTADOS) if (bits & bit) dibujar(p, t);
}
