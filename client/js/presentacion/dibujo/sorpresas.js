import { BOMBAS, GUSANOS } from '../../dominio/mundos/sorpresas.js';
import { cx } from '../partida/lienzo.js';

const ROJO = '#ff3b5c';
function circulo(r, relleno, borde) {
  cx.beginPath();
  cx.arc(0, 0, r, 0, 7);
  cx.globalAlpha = relleno;
  cx.fill();
  cx.globalAlpha = borde;
  cx.stroke();
}
// Bajo el gusano: la tierra rota y el círculo del que hay que salir. Con el origen ya en el monstruo.
function hoyo(t) {
  circulo(GUSANOS.radio, 0.16 + 0.06 * Math.sin(t * 14), 0.9);
  cx.globalAlpha = 1;
  cx.fillStyle = '#4a3020';
  cx.beginPath();
  cx.ellipse(0, 20, 38, 15, 0, 0, 7);
  cx.fill();
  cx.fillStyle = '#1a0f0a';
  cx.beginPath();
  cx.ellipse(0, 20, 28, 9, 0, 0, 7);
  cx.fill();
}
// Bajo la bomba: hasta dónde llega su explosión, parpadeando.
const alcance = (t) => circulo(BOMBAS.radio, 0.05 + 0.05 * Math.sin(t * 22), 0.35);
const SUELO = { [GUSANOS.t]: hoyo, [BOMBAS.t]: alcance };
export function sueloDeSorpresa(v, t) {
  if (!SUELO[v.t]) return;
  cx.save();
  cx.fillStyle = cx.strokeStyle = ROJO;
  cx.lineWidth = 2;
  SUELO[v.t](t);
  cx.restore();
}
