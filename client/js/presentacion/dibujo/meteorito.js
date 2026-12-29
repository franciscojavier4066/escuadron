import { rnd } from '../../dominio/comun/util.js';
import { CURM } from '../../dominio/mundos/mapa.js';
import { METEO, METEORITOS } from '../../dominio/mundos/meteoritos.js';
import { PALM } from '../efectos/paletas.js';
import { avisoDeSuelo } from '../graficos/ambientes.js';
import { craterImg } from '../graficos/meteoritos-sprites.js';
import { MSPR } from '../graficos/monstruos-sprites.js';
import { PART } from '../partida/estado.js';
import { cx } from '../partida/lienzo.js';

const PIXEL = 4,
  ROCA = 36 * PIXEL;
// Los que hay en el mapa: el de la misión (`me`) o, en el Bastión de la Vigilia, todos los persistentes (`vg`).
export const meteoritosDe = (G) => (G.vg ? G.vg[6] : G.me ? [G.me] : []);

// Avance de la caída (0 a 1) de cada uno, por su lugar. El del anfitrión llega a saltos: aquí corre parejo y solo se
// corrige si se separa.
const caidas = new Map();
const lugar = ([, x, y]) => x + ',' + y;
function avance(me, dt) {
  const p = me[4];
  if (!caidas.has(lugar(me))) caidas.set(lugar(me), { p: p / 100 });
  const caida = caidas.get(lugar(me));
  caida.p = Math.min(1, caida.p + dt / METEO.aviso);
  if (Math.abs(caida.p - p / 100) > 0.12) caida.p = p / 100;
  return caida.p;
}
const circulo = (x, y, r) => {
  cx.beginPath();
  cx.arc(x, y, r, 0, 7);
};

function aviso(x, y, k, t) {
  const r = METEO.radio,
    c = avisoDeSuelo(CURM.lay) || '#ff3b5c';
  cx.fillStyle = c + '26';
  cx.strokeStyle = c;
  cx.lineWidth = 5;
  circulo(x, y, r);
  cx.fill();
  cx.setLineDash([22, 14]);
  cx.lineDashOffset = -t * 40;
  cx.stroke();
  cx.setLineDash([]);
  cx.fillStyle = c + '40';
  circulo(x, y, r * k);
  cx.fill();
  // sombra que crece bajo la roca
  cx.fillStyle = '#00000088';
  cx.beginPath();
  cx.ellipse(x, y + 20, 20 + 60 * k, 8 + 26 * k, 0, 0, 7);
  cx.fill();
  cx.font = '700 20px "Chakra Petch",sans-serif';
  cx.textAlign = 'center';
  cx.fillStyle = '#ffd0d6';
  cx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 12);
  cx.fillText('¡Sal del círculo!', x, y - r - 14);
}
function sueloArdiente(x, y, pal, t) {
  const r = METEO.zona;
  cx.globalAlpha = 0.14 + 0.05 * Math.sin(t * 3);
  cx.fillStyle = pal[2];
  circulo(x, y, r);
  cx.fill();
  cx.globalAlpha = 0.75;
  cx.strokeStyle = avisoDeSuelo(CURM.lay) || pal[2];
  cx.lineWidth = 3;
  cx.setLineDash([12, 10]);
  cx.lineDashOffset = t * 16;
  cx.stroke();
  if (Math.random() < 0.7) {
    const a = rnd(0, 6.283),
      d = r * Math.sqrt(Math.random());
    const color = pal[Math.floor(rnd(0, 3))];
    PART.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: 0, vy: -rnd(30, 80), t: 0.8, m: 0.8, c: color, s: 6 });
  }
}
// Lo que va pegado al suelo: aviso, cráter y zona que quema. Se dibuja debajo de héroes y monstruos.
export function dibujarSueloMeteorito(me, t, dt) {
  const [tipo, x, y, fase] = me;
  if (fase) caidas.delete(lugar(me));
  cx.save();
  if (fase === 0) aviso(x, y, avance(me, dt), t);
  else {
    const im = craterImg(tipo);
    cx.imageSmoothingEnabled = false;
    if (im) cx.drawImage(im, x - im.width * 3, y - im.height * 3 + 18, im.width * 6, im.height * 6);
    if (fase === 1) sueloArdiente(x, y, PALM[METEORITOS[tipo].id], t);
  }
  cx.restore();
}
// La roca en el aire, con su estela. Se dibuja encima de todo.
export function dibujarCaida(me, t) {
  const caida = caidas.get(lugar(me));
  if (me[3] !== 0 || !caida) return;
  const [tipo, x, y] = me,
    T = METEORITOS[tipo],
    pal = PALM[T.id],
    falta = 1 - caida.p ** 1.3,
    mx = x + 310 * falta,
    my = y - 560 * falta,
    sz = ROCA * (0.55 + 0.45 * caida.p),
    ux = 0.475,
    uy = -0.88;
  cx.save();
  for (let k = 9; k >= 1; k--) {
    const d = k * sz * 0.2,
      l = Math.round((sz * (1 - k * 0.085)) / PIXEL) * PIXEL,
      temblor = Math.sin(t * 40 + k * 2) * 5;
    cx.globalAlpha = 0.6 - k * 0.045;
    cx.fillStyle = pal[k < 2 ? 0 : k < 4 ? 1 : k < 7 ? 2 : 3];
    const px = mx + ux * d + temblor,
      py = my + uy * d;
    for (const [w, h] of [
      [1, 0.4],
      [0.76, 0.76],
      [0.4, 1],
    ])
      cx.fillRect(px - (l * w) / 2, py - (l * h) / 2, l * w, l * h);
  }
  cx.globalAlpha = 1;
  cx.translate(mx, my);
  cx.rotate(Math.floor(t * 10) * 0.35);
  cx.imageSmoothingEnabled = false;
  const im = MSPR[T.roca]?.[Math.floor(t * 8) % 2];
  if (im) cx.drawImage(im, -sz / 2, -sz / 2, sz, sz);
  cx.restore();
  for (let k = 0; k < 2; k++)
    PART.push({
      x: mx + rnd(-30, 30),
      y: my + rnd(-30, 30),
      vx: rnd(0, 120),
      vy: rnd(-220, -60),
      t: 0.6,
      m: 0.6,
      c: pal[Math.floor(rnd(0, 4))],
      s: 9,
    });
}
// En el minimapa: un aro que late mientras cae o sigue en pie. `s` es la escala.
export function dibujarMeteoritoMinimapa(me, mx, my, s, t) {
  if (me[3] > 1) return;
  cx.strokeStyle = me[3] ? METEORITOS[me[0]].col : '#ff3b5c';
  cx.lineWidth = 2;
  circulo(mx + me[1] * s, my + me[2] * s, 5 + 4 * ((t * 1.5) % 1));
  cx.stroke();
}
