import { SLOTC, drawFig, poseOf } from '../graficos/figuras.js';
import { drawHeroSpr } from '../graficos/heroes-sprites.js';
import { aspectoJugador } from '../partida/aspecto.js';
import { G, introAge } from '../partida/estado.js';
import { dibujarMarca } from './carmesi.js';
import { cx } from '../partida/lienzo.js';
import { llevaVitales } from './vitales.js';

export function drawPlayer(i, p, t) {
  const st = G.pl[i],
    c = SLOTC[i],
    rl = G.rl[i];
  if (st[15] || st[14] & 4096) return;
  if (!st[6] && introAge() < 2 + 0.3 * i) return;
  if (st[6]) {
    cx.globalAlpha = 0.4;
    cx.strokeStyle = c;
    cx.lineWidth = 2;
    cx.beginPath();
    cx.moveTo(st[17] - 10, st[18] - 10);
    cx.lineTo(st[17] + 10, st[18] + 10);
    cx.moveTo(st[17] + 10, st[18] - 10);
    cx.lineTo(st[17] - 10, st[18] + 10);
    cx.stroke();
    cx.globalAlpha = 1;
    return;
  }
  const b = st[14];
  if (b & 8) {
    cx.fillStyle = c + '14';
    cx.strokeStyle = c + '66';
    cx.lineWidth = 2;
    cx.beginPath();
    cx.arc(p.x, p.y, 260, 0, 7);
    cx.fill();
    cx.stroke();
    cx.strokeStyle = c + 'dd';
    cx.lineWidth = 5;
    cx.lineCap = 'round';
    for (let q = 0; q < 3; q++) {
      const a0 = t * 9 + q * 2.094;
      cx.beginPath();
      cx.arc(p.x, p.y, 72, a0, a0 + 1.1);
      cx.stroke();
    }
    cx.lineCap = 'butt';
  }
  if (b & 4) {
    cx.strokeStyle = '#ff6b6b88';
    cx.lineWidth = 2;
    cx.setLineDash([6, 6]);
    cx.beginPath();
    cx.arc(p.x, p.y, 34, 0, 7);
    cx.stroke();
    cx.setLineDash([]);
  }
  if (b & 2) {
    cx.strokeStyle = '#e8ecff';
    cx.lineWidth = 2.5;
    cx.beginPath();
    cx.arc(p.x, p.y, 26, 0, 7);
    cx.stroke();
  }
  if (b & 1024) {
    cx.strokeStyle = '#ff3b5c';
    cx.lineWidth = 3;
    cx.beginPath();
    cx.arc(p.x, p.y, 30 + Math.sin(t * 10) * 3, 0, 7);
    cx.stroke();
  }
  {
    const fx = st[27] || [];
    if (fx[11] || fx[12]) dibujarMarca(p, fx[11], fx[12], t);
    if (fx[2] > 0) {
      for (let k = 0; k < 2 + (fx[3] | 0); k++) {
        const q = (t * 0.9 + k / 4) % 1;
        cx.fillStyle = `rgba(163,230,53,${0.9 - q * 0.9})`;
        cx.beginPath();
        cx.arc(p.x - 12 + k * 8, p.y - 6 - q * 34, 3, 0, 7);
        cx.fill();
      }
    }
    if (fx[5] > 0) {
      for (let k = 0; k < 4; k++) {
        const q = (t * 1.6 + k / 4) % 1;
        cx.fillStyle = `rgba(251,146,60,${1 - q})`;
        cx.fillRect(p.x - 12 + k * 8 + Math.sin(t * 9 + k) * 2, p.y + 6 - q * 36, 4, 7);
      }
    }
    if (fx[6] > 0) {
      cx.strokeStyle = '#7dd3fcaa';
      cx.lineWidth = 2;
      cx.beginPath();
      cx.arc(p.x, p.y, 28, 0, 7);
      cx.stroke();
    }
    if (fx[7]) {
      cx.fillStyle = '#bae6fd55';
      cx.strokeStyle = '#e0f2fe';
      cx.lineWidth = 2;
      cx.fillRect(p.x - 20, p.y - 30, 40, 56);
      cx.strokeRect(p.x - 20, p.y - 30, 40, 56);
    }
    if (fx[0] > 0) {
      cx.fillStyle = '#4ade8026';
      cx.strokeStyle = '#4ade80aa';
      cx.lineWidth = 2;
      cx.beginPath();
      cx.arc(p.x, p.y, 32, 0, 7);
      cx.fill();
      cx.stroke();
      for (let k = 0; k < 3; k++) {
        const q = (t * 0.8 + k / 3) % 1;
        cx.fillStyle = `rgba(74,222,128,${1 - q})`;
        cx.fillRect(p.x - 14 + k * 14, p.y + 10 - q * 40, 3, 6);
      }
    }
    if (fx[1] > 0) {
      cx.fillStyle = '#ff6b6b22';
      cx.strokeStyle = '#ff6b6b';
      cx.lineWidth = 2.5;
      cx.beginPath();
      cx.arc(p.x, p.y, 38 + Math.sin(t * 9) * 3, 0, 7);
      cx.fill();
      cx.stroke();
    }
    if (fx[4]) {
      cx.fillStyle = '#60a5fa33';
      cx.beginPath();
      cx.arc(p.x, p.y, 36, 0, 7);
      cx.fill();
    }
    if (fx[2] > 0) {
      cx.strokeStyle = '#84cc16';
      cx.lineWidth = 2;
      cx.setLineDash([4, 5]);
      cx.beginPath();
      cx.arc(p.x, p.y, 28, t * 2, t * 2 + 6);
      cx.stroke();
      cx.setLineDash([]);
      for (let k = 0; k < 4; k++) {
        const q = (t * 0.6 + k / 4) % 1;
        cx.fillStyle = `rgba(132,204,22,${0.9 - q})`;
        cx.beginPath();
        cx.arc(p.x + Math.sin(k * 2.3 + t) * 16, p.y - 8 - q * 30, 2.5, 0, 7);
        cx.fill();
      }
    }
  }
  if (b & 128) {
    cx.strokeStyle = '#facc15aa';
    cx.lineWidth = 2;
    cx.beginPath();
    cx.arc(p.x, p.y, 24, 0, 7);
    cx.stroke();
  }
  if (b & 17) {
    cx.strokeStyle = '#ffb066';
    cx.lineWidth = 2;
    cx.beginPath();
    cx.arc(p.x, p.y, 22 + Math.sin(t * 12) * 3, 0, 7);
    cx.stroke();
  }
  {
    const hs = st[31] | 0;
    if (hs >= 2) {
      const gl = cx.createRadialGradient(p.x, p.y, 4, p.x, p.y, hs >= 4 ? 58 : 46);
      gl.addColorStop(0, `rgba(125,211,252,${hs >= 4 ? 0.42 : 0.28 + Math.sin(t * 3) * 0.06})`);
      gl.addColorStop(1, 'rgba(125,211,252,0)');
      cx.fillStyle = gl;
      cx.beginPath();
      cx.arc(p.x, p.y, hs >= 4 ? 58 : 46, 0, 7);
      cx.fill();
    }
    if (hs >= 4) {
      for (let k = 0; k < 16; k++) {
        const q = (t * 0.5 + k * 0.0625) % 1,
          an = k * 2.4 + t * 0.8,
          rr = 26 + q * 22,
          sz = q < 0.5 ? 5 : 4;
        cx.globalAlpha = 1 - q;
        cx.fillStyle = k % 3 ? '#e0f2fe' : '#7dd3fc';
        const xx = Math.round(p.x + Math.cos(an) * rr),
          yy = Math.round(p.y + 8 + Math.sin(an) * rr * 0.5 - q * 30);
        cx.fillRect(xx - 1, yy - sz / 2, 2, sz);
        cx.fillRect(xx - sz / 2, yy - 1, sz, 2);
      }
      cx.globalAlpha = 1;
    }
  }
  {
    const ds = st[30] | 0;
    if (ds >= 2) {
      const gl = cx.createRadialGradient(p.x, p.y, 4, p.x, p.y, ds >= 4 ? 58 : 46);
      gl.addColorStop(0, `rgba(239,68,68,${ds >= 4 ? 0.42 : 0.28 + Math.sin(t * 3) * 0.06})`);
      gl.addColorStop(1, 'rgba(239,68,68,0)');
      cx.fillStyle = gl;
      cx.beginPath();
      cx.arc(p.x, p.y, ds >= 4 ? 58 : 46, 0, 7);
      cx.fill();
    }
    if (ds >= 4) {
      const FC = ['#fff7ae', '#fde047', '#fb923c', '#ef4444', '#991b1b'];
      for (let k = 0; k < 22; k++) {
        const q = (t * 1.2 + k * 0.0909) % 1,
          ax = Math.sin(k * 2.39) * 24 * (1 - q * 0.5) + Math.sin(t * 5 + k) * 4,
          sz = Math.round(9 * (1 - q)) + 3;
        cx.fillStyle = FC[Math.min(4, Math.floor(q * 5))];
        cx.globalAlpha = 1 - q * 0.6;
        cx.fillRect(Math.round(p.x + ax - sz / 2), Math.round(p.y + 26 - q * 80), sz, sz);
      }
      cx.globalAlpha = 1;
    }
  }
  cx.fillStyle = '#00000055';
  cx.beginPath();
  cx.ellipse(p.x, p.y + 24, 17, 6, 0, 0, 7);
  cx.fill();
  cx.strokeStyle = c;
  cx.lineWidth = 2;
  cx.beginPath();
  cx.ellipse(p.x, p.y + 24, 19, 7, 0, 0, 7);
  cx.stroke();
  const aspecto = aspectoJugador(i);
  cx.save();
  cx.translate(p.x, p.y);
  const sc = (p.j ? 1.35 : 1) * 0.5;
  cx.scale((Math.cos(p.a || 0) < 0 ? -sc : sc) * (b & 8 ? Math.cos(t * 14) : b & 16384 ? Math.cos(t * 30) : 1), sc);
  if (b & 32 && Math.floor(t * 10) % 2) cx.globalAlpha = 0.4;
  {
    const po = poseOf(i, rl, p, t);
    if (!drawHeroSpr(rl, po, aspecto)) {
      drawFig(rl, po);
      cx.lineWidth = 5;
      cx.lineJoin = 'round';
      cx.lineCap = 'round';
      cx.strokeStyle = c;
      cx.shadowColor = c;
      cx.shadowBlur = 14;
      cx.stroke();
      cx.shadowBlur = 0;
    }
  }
  cx.restore();
  cx.globalAlpha = 1;
  if (llevaVitales(i)) return; // su nivel y sus barras van encima de todo: dibujarVitales
  cx.font = '600 12px Inter,sans-serif';
  cx.textAlign = 'center';
  cx.fillStyle = c;
  cx.fillText(String(G.nm[i]).slice(0, 16) + ' · ' + st[2], p.x, p.y - (aspecto.casco ? 41 : 30)); // el casco no tapa el nombre
  cx.fillStyle = '#24305e';
  cx.fillRect(p.x - 20, p.y + 27, 40, 5);
  cx.fillStyle = '#4ade80';
  cx.fillRect(p.x - 20, p.y + 27, (40 * st[0]) / st[1], 5);
  if (st[4] > 0) {
    cx.fillStyle = '#e8ecff';
    cx.fillRect(p.x - 20, p.y + 33, Math.min(40, ((40 * st[4]) / Math.max(1, st[1])) * 2), 3);
  }
}
