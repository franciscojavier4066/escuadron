import { FRANCO } from '../../dominio/mundos/francotiradores.js';
import { hastaRoca } from '../../dominio/mundos/obstaculos.js';
import { RIFLE } from '../graficos/francos-sprites.js';
import { G, L, MV, idx, lejosDelOjo } from '../partida/estado.js';
import { cx } from '../partida/lienzo.js';
import { enPantalla, puntoEnOrilla } from './orilla.js';

// El láser, el rifle al hombro y la flecha hacia el francotirador que te apunta. Todo sale de `G.fr`
// (lo arma `infoFrancos`): [id, x, y, ángulo ×100, carga, a quién le apunta].
const LASER = '#ff2d3d',
  FIJO = '#fff1a8', // cuando ya no sigue al héroe
  HOMBRO = -2; // el rifle va a la altura del pecho, para no tapar la cara

const miras = () => (G?.fr || []).map(([id, x, y, a, carga, quien]) => ({ id, x, y, a: a / 100, carga, quien }));
const apuntando = () => miras().filter((m) => m.carga <= 100);
const meApuntan = () => apuntando().filter((m) => m.quien === idx || m.quien < 0); // -1: le apunta a la base

export function dibujarLaseres(t) {
  for (const m of apuntando()) {
    const parte = m.carga / 100,
      fijo = parte >= FRANCO.fija,
      largo = hastaRoca(m.x, m.y, m.a, FRANCO.tiro, G.mid),
      mio = m.quien === idx;
    cx.save();
    cx.translate(m.x, m.y - HOMBRO);
    cx.rotate(m.a);
    // Línea completa: por aquí va a pasar la bala.
    cx.strokeStyle = LASER;
    cx.globalAlpha = (mio ? 0.55 : 0.35) + 0.15 * Math.sin(t * 18);
    cx.lineWidth = 2;
    cx.setLineDash([14, 8]);
    cx.lineDashOffset = -t * 120;
    cx.beginPath();
    cx.moveTo(26, 0);
    cx.lineTo(largo, 0);
    cx.stroke();
    // Carga: avanza por la línea y, al llegar al final, dispara.
    cx.setLineDash([]);
    cx.globalAlpha = mio ? 0.95 : 0.6;
    cx.strokeStyle = fijo ? FIJO : LASER;
    cx.lineWidth = fijo ? 6 : 2 + 3 * parte;
    cx.beginPath();
    cx.moveTo(26, 0);
    cx.lineTo(26 + (largo - 26) * parte, 0);
    cx.stroke();
    cx.restore();
    cargaSobre(m, parte, fijo);
  }
}
function cargaSobre(m, parte, fijo) {
  cx.save();
  cx.translate(m.x, m.y);
  cx.lineWidth = 4;
  cx.strokeStyle = '#060918aa';
  cx.beginPath();
  cx.arc(0, 0, 32, 0, 7);
  cx.stroke();
  cx.strokeStyle = fijo ? FIJO : LASER;
  cx.beginPath();
  cx.arc(0, 0, 32, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * parte);
  cx.stroke();
  cx.restore();
}
// El rifle gira hacia el objetivo y, al disparar, salta hacia atrás y vuelve.
export function dibujarRifles() {
  for (const m of miras()) {
    const im = RIFLE[MV.get(m.id)?.t]; // en el Bastión de la Vigilia se juntan los de todos los mundos
    if (!im) continue;
    const golpe = m.carga > 100 ? (200 - m.carga) / 100 : 0,
      izquierda = Math.cos(m.a) < 0;
    cx.save();
    cx.imageSmoothingEnabled = false;
    cx.translate(m.x, m.y - HOMBRO);
    cx.rotate(m.a - (izquierda ? -1 : 1) * golpe * 0.3);
    if (izquierda) cx.scale(1, -1);
    cx.drawImage(im, -16 - golpe * 14, -8, im.width * 2, im.height * 2);
    cx.restore();
  }
}
function flecha(x, y, a, t, texto) {
  const pulso = 1 + 0.18 * Math.sin(t * 14);
  cx.save();
  cx.translate(x, y);
  cx.fillStyle = '#2a0509e6';
  cx.strokeStyle = LASER;
  cx.lineWidth = 3;
  cx.beginPath();
  cx.arc(0, 0, 22, 0, 7);
  cx.fill();
  cx.stroke();
  cx.lineWidth = 2;
  cx.beginPath();
  cx.arc(0, 0, 9, 0, 7);
  for (const [dx, dy] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    cx.moveTo(dx * 4, dy * 4);
    cx.lineTo(dx * 14, dy * 14);
  }
  cx.stroke();
  cx.save();
  cx.rotate(a);
  cx.scale(pulso, pulso);
  cx.fillStyle = LASER;
  cx.beginPath();
  cx.moveTo(42, 0);
  cx.lineTo(26, -12);
  cx.lineTo(26, 12);
  cx.closePath();
  cx.fill();
  cx.restore();
  cx.font = '700 13px "Chakra Petch",sans-serif';
  cx.textAlign = Math.cos(a) > 0.5 ? 'right' : Math.cos(a) < -0.5 ? 'left' : 'center';
  cx.lineWidth = 4;
  cx.strokeStyle = '#060918';
  cx.fillStyle = '#ffd5d8';
  const tx = Math.cos(a) > 0.5 ? 20 : Math.cos(a) < -0.5 ? -20 : 0,
    ty = Math.sin(a) > 0.5 ? -32 : 42; // si apunta hacia abajo, el texto va arriba para no tapar la punta
  cx.strokeText(texto, tx, ty);
  cx.fillText(texto, tx, ty);
  cx.restore();
}
// En coordenadas de la pantalla: en el borde, mientras el francotirador esté fuera de la vista.
export function dibujarFlechasFranco(t) {
  if (!L) return;
  for (const m of meApuntan()) {
    if (enPantalla(m.x, m.y)) continue; // ya se ve su láser y su aro de carga
    const p = puntoEnOrilla(m.x, m.y);
    flecha(p.x, p.y, p.a, t, `Francotirador · ${Math.round(lejosDelOjo(m.x, m.y) / 20)} m`);
  }
}
export function dibujarFrancosMinimapa(mx, my, s, t) {
  cx.strokeStyle = LASER;
  cx.lineWidth = 2;
  for (const m of apuntando()) {
    cx.beginPath();
    cx.arc(mx + m.x * s, my + m.y * s, 4 + 3 * ((t * 2) % 1), 0, 7);
    cx.stroke();
  }
}
