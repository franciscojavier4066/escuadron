import { FCELL, FCOLS } from '../../dominio/mundos/mapa.js';
import { reliquiaDe } from '../../dominio/mundos/reliquias.js';
import { cercaDeReliquia, reliquiaEscondida } from '../../dominio/partida/reliquia.js';
import { reliquiaImg } from '../graficos/reliquias-sprites.js';
import { G, L, idx } from '../partida/estado.js';
import { cx } from '../partida/lienzo.js';
import { FOG } from '../partida/niebla.js';
import { enPantalla, puntoEnOrilla } from './orilla.js';

// La reliquia escondida del mapa: su dibujo, la pista en el borde de la pantalla y la del minimapa.
const BRILLO = '#ffe08a',
  TAMANO = 72;
const descubierto = ({ x, y }) => !!FOG[Math.floor(y / FCELL) * FCOLS + Math.floor(x / FCELL)];

function halo(r, color, alfa) {
  const g = cx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color + '00');
  cx.globalAlpha = alfa;
  cx.fillStyle = g;
  cx.beginPath();
  cx.arc(0, 0, r, 0, 7);
  cx.fill();
}
function rayos(t, color) {
  cx.fillStyle = color;
  cx.globalAlpha = 0.3;
  for (let k = 0; k < 8; k++) {
    const a = t * 0.35 + (k / 8) * 6.283,
      largo = 78 + 14 * Math.sin(t * 2 + k * 2);
    cx.beginPath();
    cx.moveTo(0, 0);
    cx.lineTo(Math.cos(a - 0.09) * largo, Math.sin(a - 0.09) * largo);
    cx.lineTo(Math.cos(a + 0.09) * largo, Math.sin(a + 0.09) * largo);
    cx.fill();
  }
}
export function dibujarReliquia(t) {
  const lugar = reliquiaEscondida(G),
    R = lugar && reliquiaDe(G.wd);
  if (!R || !descubierto(lugar)) return;
  const pulso = 0.5 + 0.5 * Math.sin(t * 3);
  cx.save();
  cx.translate(lugar.x, lugar.y);
  // Una sombra debajo la separa del suelo en los mapas claros.
  halo(70, '#060918', 0.65);
  halo(95 + 12 * pulso, R.col, 0.45);
  rayos(t, BRILLO);
  cx.globalAlpha = 1;
  cx.strokeStyle = BRILLO;
  cx.lineWidth = 3;
  cx.beginPath();
  cx.ellipse(0, 34, 30 + 4 * pulso, 11 + 2 * pulso, 0, 0, 7);
  cx.stroke();
  cx.imageSmoothingEnabled = false;
  cx.drawImage(reliquiaImg(R.mundo), -TAMANO / 2, -TAMANO / 2 - 8 + Math.sin(t * 2.2) * 5, TAMANO, TAMANO);
  cx.restore();
}
// Un rombo discreto en el borde: dice hacia dónde, no qué tan lejos. Solo si tu héroe está cerca y aún no la ve.
export function dibujarPistaReliquia(t) {
  const lugar = reliquiaEscondida(G);
  if (!lugar || !L || G.pl[idx]?.[6] || !cercaDeReliquia(lugar, L)) return;
  if (enPantalla(lugar.x, lugar.y) && descubierto(lugar)) return;
  const p = puntoEnOrilla(lugar.x, lugar.y);
  cx.save();
  cx.translate(p.x, p.y);
  halo(26, BRILLO, 0.35 + 0.2 * Math.sin(t * 3));
  cx.globalAlpha = 0.8;
  rombo(9 + Math.sin(t * 3));
  cx.rotate(p.a);
  cx.beginPath();
  cx.moveTo(24, 0);
  cx.lineTo(16, -5);
  cx.lineTo(16, 5);
  cx.fill();
  cx.restore();
}
function rombo(r) {
  cx.fillStyle = BRILLO;
  cx.strokeStyle = '#060918';
  cx.lineWidth = 2;
  cx.beginPath();
  cx.moveTo(0, -r);
  cx.lineTo(r * 0.7, 0);
  cx.lineTo(0, r);
  cx.lineTo(-r * 0.7, 0);
  cx.closePath();
  cx.fill();
  cx.stroke();
}
export function dibujarReliquiaMinimapa(mx, my, s, t) {
  const lugar = reliquiaEscondida(G);
  if (!lugar || !L || !(cercaDeReliquia(lugar, L) || descubierto(lugar))) return;
  cx.save();
  cx.translate(mx + lugar.x * s, my + lugar.y * s);
  rombo(5 + Math.sin(t * 3));
  cx.restore();
}
