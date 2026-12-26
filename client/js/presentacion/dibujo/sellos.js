import { SELLOS } from '../../dominio/mundos/sellos.js';
import { altarImg, selloImg } from '../graficos/sellos-sprites.js';
import { posOf } from '../partida/actualizar.js';
import { G, L, idx } from '../partida/estado.js';
import { cx } from '../partida/lienzo.js';

// Los sellos del piso 5 de la Torre. `G.se` = [x, y del altar, [[x, y, quién lo lleva, cuánto está puesto (100 = listo)]…]].
const COLOR = '#f0abfc';
const puestos = (sellos) => sellos.filter((s) => s[3] === 100).length;
const enSuelo = (s) => s[2] < 0 && !s[3];
const imagen = (im, x, y, ancho) => {
  cx.imageSmoothingEnabled = false;
  cx.drawImage(im, x - ancho / 2, y - ancho / 2, ancho, ancho);
};
function aro(x, y, r, t) {
  cx.strokeStyle = COLOR;
  cx.fillStyle = COLOR + '1c';
  cx.lineWidth = 3;
  cx.setLineDash([12, 9]);
  cx.lineDashOffset = -t * 24;
  cx.beginPath();
  cx.arc(x, y, r, 0, 7);
  cx.fill();
  cx.stroke();
  cx.setLineDash([]);
}
function letrero(texto, x, y) {
  cx.font = '700 14px "Chakra Petch",sans-serif';
  cx.textAlign = 'center';
  cx.fillStyle = COLOR;
  cx.fillText(texto, x, y);
}
export function dibujarSueloSellos(t) {
  if (!G.se) return;
  const [ax, ay, sellos] = G.se;
  cx.save();
  aro(ax, ay, SELLOS.depositar, t);
  imagen(altarImg(Math.floor((3 * puestos(sellos)) / sellos.length)), ax, ay, 150);
  letrero(`Altar · ${puestos(sellos)}/${sellos.length}`, ax, ay + 92);
  const avance = Math.max(0, ...sellos.filter((s) => s[2] >= 0).map((s) => s[3]));
  if (avance) {
    cx.strokeStyle = '#fdf4ff';
    cx.lineWidth = 9;
    cx.beginPath();
    cx.arc(ax, ay, SELLOS.depositar, -Math.PI / 2, -Math.PI / 2 + (avance / 100) * 6.283);
    cx.stroke();
  }
  for (const s of sellos.filter(enSuelo)) {
    aro(s[0], s[1], SELLOS.recoger, t);
    imagen(selloImg(Math.floor(t * 3) % 2), s[0], s[1] + Math.sin(t * 3) * 5, 70);
    letrero('Sello · recógelo', s[0], s[1] + 74);
  }
  cx.restore();
}
// Flecha junto a tu héroe: al altar si llevas un sello; si no, al sello suelto más cercano.
function flecha(t) {
  const [ax, ay, sellos] = G.se;
  if (!L || G.pl[idx]?.[6]) return;
  const a = (s) => Math.hypot(s[0] - L.x, s[1] - L.y),
    destino = sellos.some((s) => s[2] === idx) ? [ax, ay] : sellos.filter(enSuelo).sort((p, q) => a(p) - a(q))[0];
  if (!destino || a(destino) < 190) return;
  cx.save();
  cx.translate(L.x, L.y);
  cx.rotate(Math.atan2(destino[1] - L.y, destino[0] - L.x));
  cx.translate(88 + Math.sin(t * 7) * 6, 0);
  cx.fillStyle = COLOR;
  cx.strokeStyle = '#2e1065';
  cx.lineWidth = 3;
  cx.beginPath();
  cx.moveTo(20, 0);
  cx.lineTo(-10, -14);
  cx.lineTo(-3, 0);
  cx.lineTo(-10, 14);
  cx.closePath();
  cx.stroke();
  cx.fill();
  cx.restore();
}
export function dibujarSellosLlevados(t) {
  if (!G.se) return;
  for (const s of G.se[2]) {
    const p = s[2] >= 0 ? posOf(s[2]) : null;
    if (p) imagen(selloImg(Math.floor(t * 6) % 2), p.x, p.y - 62 + Math.sin(t * 5) * 3, 46);
  }
  flecha(t);
}
export function dibujarSellosMinimapa(mx, my, s, t) {
  if (!G.se) return;
  const [ax, ay, sellos] = G.se;
  cx.strokeStyle = COLOR;
  cx.lineWidth = 2;
  cx.beginPath();
  cx.arc(mx + ax * s, my + ay * s, 4 + 2 * ((t * 1.5) % 1), 0, 7);
  cx.stroke();
  cx.fillStyle = COLOR;
  for (const q of sellos.filter(enSuelo)) cx.fillRect(mx + q[0] * s - 3, my + q[1] * s - 3, 6, 6);
}
