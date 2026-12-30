import { tactil } from '../comun/tactil.js';
import { SLOTC } from '../graficos/figuras.js';
import { aspectoJugador } from '../partida/aspecto.js';
import { G, camX, camY, idx, introAge } from '../partida/estado.js';
import { ZOOM, cx } from '../partida/lienzo.js';
import { posOf } from '../partida/actualizar.js';
import { medidasVitales } from './vitales-medidas.js';

// En un celular, el nivel, la vida y la energía van en tu héroe y no en un recuadro: así queda libre la pantalla.
const ANCHO = 56,
  VIDA = 7,
  ENERGIA = 5,
  BAJO = 27, // desde el centro del héroe hasta sus barras
  NIVEL = 10; // radio del círculo del nivel
const alturaNivel = (i) => (aspectoJugador(i).casco ? 52 : 42); // el casco no tapa el nivel

// ¿Los datos de este jugador se dibujan aquí? Los demás conservan su nombre y su barra de vida.
export const llevaVitales = (i) => tactil() && i === idx;

function barra(x, y, alto, lleno, color) {
  cx.fillStyle = '#060918';
  cx.fillRect(x - 1, y - 1, ANCHO + 2, alto + 2);
  cx.fillStyle = '#24305e';
  cx.fillRect(x, y, ANCHO, alto);
  cx.fillStyle = color;
  cx.fillRect(x, y, ANCHO * lleno, alto);
}
// El número del nivel, con un aro morado que se llena con la experiencia.
function circuloNivel(x, y, { nivel, xp }, color) {
  cx.fillStyle = '#0d1330';
  cx.strokeStyle = '#3b4678';
  cx.lineWidth = 3;
  cx.beginPath();
  cx.arc(x, y, NIVEL, 0, Math.PI * 2);
  cx.fill();
  cx.stroke();
  if (xp > 0) {
    cx.strokeStyle = '#a78bfa';
    cx.beginPath();
    cx.arc(x, y, NIVEL, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * xp);
    cx.stroke();
  }
  cx.font = '700 13px Inter,sans-serif';
  cx.textAlign = 'center';
  cx.fillStyle = color;
  cx.fillText(nivel, x, y + 4.5);
}
export function dibujarVitales() {
  const st = G?.pl[idx];
  if (!st || !llevaVitales(idx) || st[6] || st[15] || st[14] & 4096 || introAge() < 2 + 0.3 * idx) return;
  const p = posOf(idx),
    m = medidasVitales(st),
    x = p.x - ANCHO / 2,
    y = p.y + BAJO;
  barra(x, y, VIDA, m.vida, '#4ade80');
  if (m.escudo) {
    cx.fillStyle = '#e8ecff';
    cx.fillRect(x, y, ANCHO * m.escudo, 3); // el escudo va sobre la vida, sin taparla
  }
  if (m.energia !== null) barra(x, y + VIDA + 1, ENERGIA, m.energia, '#60a5fa');
  circuloNivel(p.x, p.y - alturaNivel(idx), m, SLOTC[idx]);
}
// Dónde está el héroe con sus barras, en la página: lo ilumina la guía.
export function vitalesEnPagina() {
  const p = posOf(idx),
    enX = (x) => (x - camX) * ZOOM,
    enY = (y) => (y - camY) * ZOOM;
  return {
    left: enX(p.x - ANCHO / 2),
    right: enX(p.x + ANCHO / 2),
    top: enY(p.y - alturaNivel(idx) - NIVEL),
    bottom: enY(p.y + BAJO + VIDA + ENERGIA + 2),
  };
}
