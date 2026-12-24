import { rnd } from '../../dominio/comun/util.js';
import { MON } from '../../dominio/mundos/monstruos.js';
import { PART } from '../partida/estado.js';
import { cx } from '../partida/lienzo.js';

const ALERTA = '#ff4d2e',
  TIRON = { largo: 340, ancho: 38 };
// La Sierpe bajo el agua: ondas y, un momento antes de asomar, burbujas y un aro de aviso. No se le puede pegar.
export function dibujarSumergida(v, t) {
  cx.save();
  cx.translate(v.x, v.y);
  cx.strokeStyle = '#a5e3ff';
  cx.lineWidth = 3;
  for (const k of [0, 0.5]) {
    const p = (t * 0.7 + k) % 1;
    cx.globalAlpha = 0.8 * (1 - p);
    cx.beginPath();
    cx.ellipse(0, 0, 12 + 26 * p, 6 + 12 * p, 0, 0, 7);
    cx.stroke();
  }
  if (v.fl === 2) {
    cx.globalAlpha = 0.9;
    cx.strokeStyle = ALERTA;
    cx.lineWidth = 4;
    cx.beginPath();
    cx.ellipse(0, 0, 40, 22, 0, 0, 7);
    cx.stroke();
    PART.push({ x: v.x + rnd(-24, 24), y: v.y + rnd(-8, 8), vx: 0, vy: -rnd(40, 90), t: 0.5, m: 0.5, c: '#e0f2fe', s: 6 });
  }
  cx.restore();
}
// Franja por donde va a jalar. Con el origen ya en el monstruo.
export function avisoTiron(angulo, t) {
  cx.save();
  cx.rotate(angulo);
  cx.fillStyle = ALERTA + '3a';
  cx.strokeStyle = ALERTA;
  cx.lineWidth = 3;
  cx.setLineDash([12, 8]);
  cx.lineDashOffset = t * 90;
  cx.fillRect(0, -TIRON.ancho, TIRON.largo, TIRON.ancho * 2);
  cx.strokeRect(0, -TIRON.ancho, TIRON.largo, TIRON.ancho * 2);
  cx.restore();
}
// Escudo de escarcha del Tejedor: un hexágono que se adelgaza al gastarse.
export function escudoEscarcha(v, t) {
  if (!v.esc) return;
  const r = MON[v.t].r * 1.45;
  cx.save();
  cx.translate(v.x, v.y);
  cx.beginPath();
  for (let k = 0; k <= 6; k++) cx.lineTo(Math.cos((k / 6) * 6.283 + t * 0.6) * r, Math.sin((k / 6) * 6.283 + t * 0.6) * r);
  cx.fillStyle = '#5eead42e';
  cx.fill();
  cx.strokeStyle = '#5eead4';
  cx.lineWidth = 2 + (v.esc / 100) * 4;
  cx.stroke();
  cx.restore();
}
// Proyectiles propios: 1 estaca de hielo, 2 chorro de agua.
export function dibujarProyectilHelado([x, y, , , tipo, ang]) {
  cx.save();
  cx.translate(x, y);
  cx.rotate(ang / 100);
  const [borde, centro, luz] = tipo === 1 ? ['#1d4ed8', '#7dd3fc', '#ffffff'] : ['#083b6b', '#0ea5e9', '#bae6fd'];
  for (const [c, m] of [
    [borde, 3],
    [centro, 0],
  ]) {
    cx.fillStyle = c;
    cx.beginPath();
    if (tipo === 1) {
      cx.moveTo(18 + m, 0);
      cx.lineTo(-12 - m, -6 - m);
      cx.lineTo(-12 - m, 6 + m);
    } else cx.ellipse(0, 0, 12 + m, 8 + m, 0, 0, 7);
    cx.fill();
  }
  cx.fillStyle = luz;
  cx.fillRect(-8, -2, 14, 2);
  cx.restore();
}
