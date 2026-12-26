import { rnd } from '../../dominio/comun/util.js';
import { CURM } from '../../dominio/mundos/mapa.js';
import { MON } from '../../dominio/mundos/monstruos.js';
import { ROBO } from '../../dominio/mundos/robo.js';
import { eclipseEn } from '../../dominio/mundos/terreno/eclipse.js';
import { pozas } from '../../dominio/mundos/terreno/pozas.js';
import { pozaImg } from '../graficos/carmesi-suelo.js';
import { G, MV, PART, camX, camY } from '../partida/estado.js';
import { H2, W, cx } from '../partida/lienzo.js';
import { horaPareja } from '../partida/reloj.js';

// Los peligros del Bastión Carmesí: altares, vínculo del gólem, pozas, jaulas y eclipse.
// El suelo es vino oscuro: lo que hiere va en amarillo o con borde blanco para que se distinga.
const PIXEL = 4,
  AVISO = '#fde047',
  CLARO = '#fff7ed',
  SANGRE = '#fb7185',
  HIERRO = '#cbd5e1';
const visible = (x, y, r) => x + r > camX && x - r < camX + W && y + r > camY && y - r < camY + H2;
const circulo = (x, y, r) => {
  cx.beginPath();
  cx.arc(x, y, r, 0, 7);
};

function poza(c, t) {
  if (!visible(c.x, c.y, c.r)) return;
  const im = pozaImg(c.sangre ? 'sangre' : 'azufre', c.r, Math.floor(t * 2) % 2);
  cx.drawImage(
    im,
    Math.round(c.x - (im.width * PIXEL) / 2),
    Math.round(c.y - (im.height * PIXEL) / 2),
    im.width * PIXEL,
    im.height * PIXEL,
  );
  if (Math.random() < 0.05)
    PART.push({
      x: c.x + rnd(-c.r, c.r) * 0.6,
      y: c.y + rnd(-c.r, c.r) * 0.6,
      vx: 0,
      vy: -rnd(30, 60),
      t: 0.8,
      m: 0.8,
      c: c.sangre ? '#fecdd3' : '#fef08a',
      s: 5,
    });
}
// Hasta dónde llega un altar o un gólem.
function aro(v, r, c, t) {
  if (!visible(v.x, v.y, r)) return;
  cx.globalAlpha = 0.08;
  cx.fillStyle = c;
  circulo(v.x, v.y, r);
  cx.fill();
  cx.globalAlpha = 0.65 + 0.25 * Math.sin(t * 4);
  cx.strokeStyle = c;
  cx.lineWidth = 3;
  cx.setLineDash([16, 10]);
  cx.lineDashOffset = -t * 26;
  cx.stroke();
  cx.setLineDash([]);
  cx.globalAlpha = 1;
}
// Hilos de sangre entre el gólem y los enemigos que une.
function vinculo(v, t) {
  const r = ROBO.vinculo.radio;
  aro(v, r, SANGRE, t);
  cx.lineWidth = 3;
  cx.strokeStyle = SANGRE;
  cx.setLineDash([8, 8]);
  cx.lineDashOffset = t * 60;
  for (const q of MV.values()) {
    const D = MON[q.t];
    if (q === v || D.stat || D.plant || D.enjambre || Math.hypot(q.x - v.x, q.y - v.y) > r) continue;
    cx.globalAlpha = 0.7;
    cx.beginPath();
    cx.moveTo(v.x, v.y);
    cx.quadraticCurveTo((v.x + q.x) / 2, (v.y + q.y) / 2 + 24 * Math.sin(t * 3 + q.x), q.x, q.y);
    cx.stroke();
  }
  cx.setLineDash([]);
  cx.globalAlpha = 1;
}
function cadena(x, y, r, t) {
  const n = Math.round((r * 6.283) / 26);
  for (let k = 0; k < n; k++) {
    const a = (k / n) * 6.283 + t;
    cx.save();
    cx.translate(x + Math.cos(a) * r, y + Math.sin(a) * r);
    cx.rotate(a + Math.PI / 2);
    cx.fillStyle = '#0b0610';
    cx.fillRect(-12, -7, 24, 14);
    cx.fillStyle = k % 2 ? HIERRO : AVISO;
    cx.fillRect(-9, -4, 18, 8);
    cx.fillStyle = '#0b0610';
    cx.fillRect(-4, -1, 8, 2);
    cx.restore();
  }
}
function jaula([x, y, r, cerrada, avance], t) {
  if (!visible(x, y, r + 40)) return;
  const k = avance / 100;
  cx.fillStyle = AVISO + (cerrada ? '18' : '26');
  circulo(x, y, r);
  cx.fill();
  cx.fillStyle = AVISO + '50';
  circulo(x, y, r * k);
  cx.fill();
  if (cerrada) cadena(x, y, r, t * 0.4);
  else {
    cx.strokeStyle = AVISO;
    cx.lineWidth = 5;
    cx.setLineDash([18, 12]);
    cx.lineDashOffset = -t * 40;
    circulo(x, y, r);
    cx.stroke();
    cx.setLineDash([]);
  }
  cx.font = '700 18px "Chakra Petch",sans-serif';
  cx.textAlign = 'center';
  cx.lineWidth = 5;
  cx.strokeStyle = '#12060c';
  cx.fillStyle = CLARO;
  const texto = cerrada ? '¡Sal con el destello!' : '¡Sal antes de que se cierre!';
  cx.strokeText(texto, x, y - r - 16);
  cx.fillText(texto, x, y - r - 16);
}
// Debajo de héroes y monstruos.
export function dibujarSueloCarmesi(t) {
  cx.save();
  cx.imageSmoothingEnabled = false;
  for (const c of pozas(G.mid)) poza(c, t);
  for (const v of MV.values()) {
    if (v.t === 'Xt') aro(v, ROBO.altar.radio, AVISO, t);
    else if (MON[v.t].vinculo) vinculo(v, t);
  }
  if (G.ja) jaula(G.ja, t);
  cx.restore();
}
// Encima de todo: durante el eclipse la orilla de la pantalla se tiñe de rojo, sin tapar el centro.
export function dibujarEclipse(t) {
  if (!CURM.eclipse || G.ex) return;
  const E = eclipseEn(horaPareja(t));
  if (!E.activa) return;
  const fuerza = Math.min(1, E.falta, CURM.eclipse.dura - E.falta),
    g = cx.createRadialGradient(W / 2, H2 / 2, Math.min(W, H2) * 0.38, W / 2, H2 / 2, Math.hypot(W, H2) * 0.55);
  g.addColorStop(0, 'rgba(159,18,57,0)');
  g.addColorStop(1, 'rgba(159,18,57,.55)');
  cx.save();
  cx.globalAlpha = fuerza * (0.85 + 0.15 * Math.sin(t * 5));
  cx.fillStyle = g;
  cx.fillRect(0, 0, W, H2);
  cx.restore();
}
// Gota sobre el héroe marcado y halo del Sello de eclipse. `marca` y `sello`: segundos que les quedan.
export function dibujarMarca({ x, y }, marca, sello, t) {
  if (sello) {
    cx.strokeStyle = '#fda4af';
    cx.lineWidth = 2;
    cx.globalAlpha = 0.7;
    cx.setLineDash([5, 7]);
    cx.lineDashOffset = t * 20;
    circulo(x, y, 32);
    cx.stroke();
    cx.setLineDash([]);
    cx.globalAlpha = 1;
  }
  if (!marca) return;
  const y0 = y - 52 + Math.sin(t * 6) * 2;
  for (const [c, r] of [
    ['#ffffff', 9],
    ['#be123c', 7],
  ]) {
    cx.fillStyle = c;
    cx.beginPath();
    cx.moveTo(x, y0 - r * 1.6);
    cx.lineTo(x + r * 0.9, y0 - r * 0.1);
    cx.arc(x, y0, r, 0, Math.PI);
    cx.closePath();
    cx.fill();
  }
}
