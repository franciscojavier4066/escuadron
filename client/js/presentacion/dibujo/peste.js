import { rnd } from '../../dominio/comun/util.js';
import { charcosFijos } from '../../dominio/mundos/terreno/charcos.js';
import { NUBE_RADIO, nubesEn } from '../../dominio/mundos/terreno/nubes.js';
import { BROTE } from '../../dominio/partida/peste/brotes.js';
import { SEMILLA } from '../../dominio/partida/peste/semilla.js';
import { charcoImg, nubeImg, semillaImg } from '../graficos/peste-suelo.js';
import { G, MV, PART, camX, camY } from '../partida/estado.js';
import { H2, W, cx } from '../partida/lienzo.js';

// Los peligros de la Cuenca de Peste: charcos, brotes, semilla que se defiende y nubes de esporas.
const PIXEL = 4;
const visible = (x, y, r) => x + r > camX && x - r < camX + W && y + r > camY && y - r < camY + H2;

function charco(x, y, r, t, alfa) {
  const im = charcoImg(r, Math.floor(t * 2) % 2);
  cx.globalAlpha = alfa;
  cx.drawImage(
    im,
    Math.round(x - (im.width * PIXEL) / 2),
    Math.round(y - (im.height * PIXEL) / 2),
    im.width * PIXEL,
    im.height * PIXEL,
  );
  cx.globalAlpha = 1;
  if (Math.random() < 0.04)
    PART.push({ x: x + rnd(-r, r) * 0.6, y: y + rnd(-r, r) * 0.6, vx: 0, vy: -rnd(20, 45), t: 0.7, m: 0.7, c: '#d9f99d', s: 4 });
}
function semilla([x, y, pct], t) {
  const lista = pct >= 100,
    c = lista ? '#4ade80' : '#fde047';
  cx.fillStyle = c + '1c';
  cx.strokeStyle = c;
  cx.lineWidth = 3;
  cx.setLineDash([14, 10]);
  cx.lineDashOffset = -t * 20;
  cx.beginPath();
  cx.arc(x, y, SEMILLA.radio, 0, 7);
  cx.fill();
  cx.stroke();
  cx.setLineDash([]);
  cx.lineWidth = 8;
  cx.beginPath();
  cx.arc(x, y, SEMILLA.radio, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * pct) / 100);
  cx.stroke();
  const im = semillaImg(pct >= 100 ? 2 : pct >= 50 ? 1 : 0);
  cx.drawImage(im, x - im.width * 2, y - im.height * 4 + 24, im.width * PIXEL, im.height * PIXEL);
  cx.font = '700 16px "Chakra Petch",sans-serif';
  cx.textAlign = 'center';
  cx.fillStyle = c;
  cx.fillText(lista ? 'La semilla floreció' : `Defiende la semilla: ${pct} %`, x, y + SEMILLA.radio + 24);
}
// Lo que va pegado al suelo, debajo de héroes y monstruos.
export function dibujarSueloPeste(t) {
  cx.save();
  cx.imageSmoothingEnabled = false;
  for (const c of charcosFijos(G.mid)) if (visible(c.x, c.y, c.r)) charco(c.x, c.y, c.r, t, 1);
  for (const [x, y, r, quedan] of G.cq || []) charco(x, y, r, t, Math.min(1, quedan / 12));
  if (G.sl) semilla(G.sl, t);
  for (const v of MV.values()) {
    if (v.t !== 'Po') continue;
    cx.strokeStyle = '#fb7185';
    cx.globalAlpha = 0.55 + 0.25 * Math.sin(t * 5);
    cx.lineWidth = 3;
    cx.setLineDash([10, 10]);
    cx.lineDashOffset = -t * 30;
    cx.beginPath();
    cx.arc(v.x, v.y, BROTE.radio, 0, 7);
    cx.stroke();
    cx.setLineDash([]);
    cx.globalAlpha = 1;
  }
  cx.restore();
}
// El reloj del anfitrión llega a saltos: aquí corre parejo y solo se corrige si se separa.
let reloj = { mid: null, t: 0, visto: 0 };
function hora(t) {
  if (reloj.mid !== G.mid || Math.abs(reloj.t + (t - reloj.visto) - G.ht2) > 0.5) reloj = { mid: G.mid, t: G.ht2, visto: t };
  return reloj.t + (t - reloj.visto);
}
// Las nubes van encima de todos. `yo`: si el héroe está dentro, la pantalla se cierra a su alrededor.
export function dibujarNubes(yo, t) {
  const nubes = nubesEn(G.mid, hora(t));
  if (!nubes.length) return;
  const im = nubeImg(),
    lado = im.width * 6;
  let dentro = 0;
  cx.save();
  cx.imageSmoothingEnabled = false;
  for (const n of nubes) {
    dentro = Math.max(dentro, Math.min(1, (NUBE_RADIO + 30 - Math.hypot(n.x - yo.x, n.y - yo.y)) / 90));
    if (!visible(n.x, n.y, lado / 2)) continue;
    cx.globalAlpha = 0.62;
    cx.drawImage(im, n.x - lado / 2 + Math.sin(t) * 6, n.y - lado / 2, lado, lado);
    cx.globalAlpha = 0.9;
    cx.strokeStyle = '#d9f99d';
    cx.lineWidth = 2;
    cx.setLineDash([8, 12]);
    cx.beginPath();
    cx.arc(n.x, n.y, NUBE_RADIO, 0, 7);
    cx.stroke();
    cx.setLineDash([]);
  }
  if (dentro > 0) {
    const R = Math.hypot(W, H2),
      g = cx.createRadialGradient(yo.x, yo.y, 150, yo.x, yo.y, 420);
    g.addColorStop(0, 'rgba(26,36,16,0)');
    g.addColorStop(1, 'rgba(26,36,16,.93)');
    cx.globalAlpha = dentro;
    cx.fillStyle = g;
    cx.fillRect(yo.x - R, yo.y - R, R * 2, R * 2);
  }
  cx.restore();
}
