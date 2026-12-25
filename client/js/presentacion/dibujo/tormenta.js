import { rnd } from '../../dominio/comun/util.js';
import { CURM, mapOf } from '../../dominio/mundos/mapa.js';
import { pararrayos, pulsoEn } from '../../dominio/mundos/terreno/pararrayos.js';
import { descargaEn } from '../../dominio/mundos/terreno/rayos.js';
import { vientoEn } from '../../dominio/mundos/terreno/viento.js';
import { bolt } from '../efectos/crear.js';
import { torreImg } from '../graficos/tormenta-suelo.js';
import { FX, G, PART, camX, camY } from '../partida/estado.js';
import { horaPareja } from '../partida/reloj.js';
import { H2, W, cx } from '../partida/lienzo.js';

// Los peligros de la Cumbre de Tormenta: torres pararrayos, descargas de rayos y viento eléctrico.
// Los avisos van en naranja y blanco, para que no se confundan con el amarillo del suelo.
const PIXEL = 4,
  AVISO = '#ff7a1a';
const visible = (x, y, r) => x + r > camX && x - r < camX + W && y + r > camY && y - r < camY + H2;
const ultimo = new Map(); // el pulso que ya se vio de cada torre
let midVisto = null;

function pulso(torre, i, n) {
  if (ultimo.get(i) === n) return;
  const primero = !ultimo.has(i);
  ultimo.set(i, n);
  if (primero || !visible(torre.x, torre.y, CURM.pararrayos.radio)) return;
  FX.push({
    k: 'wave',
    x: torre.x,
    y: torre.y,
    r: CURM.pararrayos.radio,
    t: 0.4,
    m: 0.4,
    pal: ['#ffffff', '#fef08a', '#facc15', '#a16207'],
  });
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * 6.283 + rnd(0, 1);
    bolt(torre.x, torre.y - 70, torre.x + Math.cos(a) * 200, torre.y + Math.sin(a) * 200, '#fde047', 0.3);
  }
}
function torre(p, i, t) {
  const { radio } = CURM.pararrayos,
    { n, carga } = pulsoEn(p, t);
  pulso(p, i, n);
  if (!visible(p.x, p.y, radio + 40)) return;
  cx.lineWidth = 3;
  cx.strokeStyle = carga ? AVISO : '#fde04788';
  cx.setLineDash(carga ? [] : [10, 14]);
  cx.beginPath();
  cx.arc(p.x, p.y, radio, 0, 7);
  cx.stroke();
  cx.setLineDash([]);
  if (carga) {
    cx.fillStyle = AVISO + '55';
    cx.beginPath();
    cx.arc(p.x, p.y, radio * carga, 0, 7);
    cx.fill();
  }
  const im = torreImg(carga > 0.6 ? 2 : carga ? 1 : 0);
  cx.drawImage(im, p.x - im.width * 2, p.y - im.height * PIXEL + 24, im.width * PIXEL, im.height * PIXEL);
}
// Mientras hay peligro, las rocas brillan: azul si cubren del rayo, naranja si dan descargas.
function bordeRocas(color, t) {
  cx.strokeStyle = color;
  cx.lineWidth = 5;
  cx.globalAlpha = 0.55 + 0.3 * Math.sin(t * 9);
  for (const o of mapOf(G.mid)) {
    if (!visible(o.x, o.y, o.r + 20)) continue;
    cx.beginPath();
    cx.arc(o.x, o.y, o.r + 6, 0, 7);
    cx.stroke();
    if (Math.random() < 0.05)
      PART.push({
        x: o.x + rnd(-o.r, o.r),
        y: o.y + rnd(-o.r, o.r),
        vx: rnd(-60, 60),
        vy: rnd(-60, 60),
        t: 0.3,
        m: 0.3,
        c: color,
        s: 4,
      });
  }
  cx.globalAlpha = 1;
}
// Debajo de héroes y monstruos.
export function dibujarSueloTormenta(t) {
  const hora = horaPareja(t);
  if (midVisto !== G.mid) {
    midVisto = G.mid;
    ultimo.clear();
  }
  cx.save();
  cx.imageSmoothingEnabled = false;
  pararrayos(G.mid).forEach((p, i) => torre(p, i, hora));
  if (!G.ex) {
    if (descargaEn(hora)?.activa && !CURM.rayos.centro) bordeRocas('#7dd3fc', t);
    if (CURM.viento?.electrico && vientoEn(G.mid, hora).activa) bordeRocas(AVISO, t);
  }
  cx.restore();
}
