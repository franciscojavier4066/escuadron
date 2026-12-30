import { FCELL, FCOLS } from '../../dominio/mundos/mapa.js';
import { alimentoDe } from '../../dominio/partida/mascotas/botin.js';
import { VUELAN, alimentoImg, mascotaImg } from '../graficos/mascotas-sprites.js';
import { conResplandor } from './resplandor.js';
import { aLaVista } from './a-la-vista.js';
import { posOf } from '../partida/actualizar.js';
import { G, introAge } from '../partida/estado.js';
import { cx } from '../partida/lienzo.js';
import { mascotaJugador, seguir } from '../partida/mascotas.js';
import { FOG } from '../partida/niebla.js';

const TAMANO = 46,
  A_BORDO = 4096,
  COLOR = '#f59e0b';
const descubierto = ({ x, y }) => !!FOG[Math.floor(y / FCELL) * FCOLS + Math.floor(x / FCELL)];
const sombra = (y, ancho) => {
  cx.fillStyle = '#00000055';
  cx.beginPath();
  cx.ellipse(0, y, ancho, ancho * 0.35, 0, 0, 7);
  cx.fill();
};

// La mascota de cada héroe que sigue en pie, detrás de él.
export function dibujarMascotas(t, dt) {
  G.ps.forEach((_, i) => {
    const st = G.pl[i];
    if (st[6] || st[15] || st[14] & A_BORDO || introAge() < 2 + 0.3 * i) return;
    const mascota = mascotaJugador(i);
    if (!mascota) return;
    const v = seguir(i, posOf(i), dt),
      vuela = VUELAN.includes(mascota.M.mundo),
      cuadro = Math.floor(t * (vuela || v.camina ? 8 : 2)) % 2,
      alto = (vuela ? 14 + Math.sin(t * 4) * 3 : 0) + v.salto * 16;
    cx.save();
    cx.translate(v.x, v.y);
    sombra(20, 14);
    cx.scale(v.lado < 0 ? -1 : 1, 1);
    cx.imageSmoothingEnabled = false;
    cx.drawImage(mascotaImg(mascota.M.mundo, cuadro), -TAMANO / 2, -TAMANO / 2 - alto, TAMANO, TAMANO);
    cx.restore();
  });
}
export function dibujarAlimento(t) {
  for (const l of alimentoDe(G)) {
    if (!descubierto(l) || !aLaVista(l, 90)) continue;
    cx.save();
    cx.translate(l.x, l.y);
    sombra(18, 16);
    cx.save();
    cx.translate(0, -3 + Math.sin(t * 2.5) * 3);
    conResplandor('alimento', { medio: 21, brillo: 12 + 5 * Math.sin(t * 3), color: COLOR }, (q) =>
      q.drawImage(alimentoImg(), -21, -21, 42, 42),
    );
    cx.restore();
    cx.font = '700 12px "Chakra Petch",sans-serif';
    cx.textAlign = 'center';
    cx.lineWidth = 3;
    cx.strokeStyle = '#060918';
    cx.strokeText('Alimento para mascotas', 0, 36);
    cx.fillStyle = '#fcd34d';
    cx.fillText('Alimento para mascotas', 0, 36);
    cx.restore();
  }
}
export function dibujarAlimentoMinimapa(mx, my, s) {
  cx.fillStyle = COLOR;
  for (const l of alimentoDe(G)) {
    if (!descubierto(l)) continue;
    cx.beginPath();
    cx.arc(mx + l.x * s, my + l.y * s, 3, 0, 7);
    cx.fill();
  }
}
