import { WW } from '../../dominio/comun/constantes.js';
import { clamp, rnd } from '../../dominio/comun/util.js';
import { WH } from '../../dominio/mundos/mapa.js';
import { CHT } from '../../dominio/objetos/cofres.js';
import { $ } from '../comun/dom.js';
import { ENVC } from './escenario.js';
import { SLOTC } from '../graficos/figuras.js';
import { G, L, PART, camX, camY, idx } from '../partida/estado.js';
import { H2, W, cx } from '../partida/lienzo.js';

export function drawBoulder(x, y, t) {
  cx.save();
  cx.translate(x, y);
  cx.fillStyle = '#00000055';
  cx.beginPath();
  cx.ellipse(0, 34, 40, 12, 0, 0, 7);
  cx.fill();
  cx.rotate(t * 5);
  const P = [
    [-34, -10],
    [-22, -32],
    [6, -38],
    [30, -22],
    [38, 4],
    [24, 30],
    [-4, 38],
    [-30, 24],
  ];
  cx.fillStyle = '#78716c';
  cx.strokeStyle = '#1c1917';
  cx.lineWidth = 4;
  cx.beginPath();
  P.forEach(([a, b], i) => (i ? cx.lineTo(a, b) : cx.moveTo(a, b)));
  cx.closePath();
  cx.fill();
  cx.stroke();
  cx.fillStyle = '#a8a29e';
  cx.fillRect(-14, -20, 14, 10);
  cx.fillStyle = '#57534e';
  cx.fillRect(6, 6, 16, 12);
  cx.fillRect(-20, 12, 10, 8);
  cx.restore();
  if (Math.random() < 0.5)
    PART.push({ x: x + rnd(-20, 20), y: y + 30, vx: rnd(-40, 40), vy: rnd(-60, -10), t: 0.5, m: 0.5, c: '#a8a29e', s: 5, g: 0 });
}
export function drawMeteor(a, t) {
  const [x, y, r, p] = a,
    c = '#f97316';
  cx.fillStyle = '#ff3b5c22';
  cx.strokeStyle = '#ff3b5c';
  cx.lineWidth = 3;
  cx.setLineDash([10, 8]);
  cx.beginPath();
  cx.arc(x, y, r, 0, 7);
  cx.fill();
  cx.stroke();
  cx.setLineDash([]);
  cx.fillStyle = '#ff3b5c44';
  cx.beginPath();
  cx.arc(x, y, (r * p) / 100, 0, 7);
  cx.fill();
  const k = p / 100,
    mx = x + 260 * (1 - k),
    my = y - 620 * (1 - k),
    s = 14 + 16 * k;
  cx.strokeStyle = '#fde04788';
  cx.lineWidth = s * 0.8;
  cx.beginPath();
  cx.moveTo(mx + 90, my - 200);
  cx.lineTo(mx, my);
  cx.stroke();
  cx.fillStyle = c;
  cx.shadowColor = c;
  cx.shadowBlur = 20;
  cx.beginPath();
  cx.arc(mx, my, s, 0, 7);
  cx.fill();
  cx.fillStyle = '#fde047';
  cx.beginPath();
  cx.arc(mx, my, s * 0.5, 0, 7);
  cx.fill();
  cx.shadowBlur = 0;
}
export function drawSmith(x, y, t) {
  cx.save();
  cx.translate(x, y);
  cx.fillStyle = '#00000066';
  cx.beginPath();
  cx.ellipse(0, 40, 70, 16, 0, 0, 7);
  cx.fill();
  const gl = 0.5 + 0.5 * Math.sin(t * 6);
  cx.fillStyle = `rgba(251,146,60,${0.15 + 0.15 * gl})`;
  cx.beginPath();
  cx.arc(-38, 6, 46, 0, 7);
  cx.fill();
  cx.fillStyle = '#57534e';
  cx.fillRect(-62, 8, 48, 14);
  cx.fillRect(-56, 22, 36, 8);
  cx.fillStyle = '#a8a29e';
  cx.fillRect(-66, 0, 56, 10);
  cx.fillStyle = '#78716c';
  cx.fillRect(-46, 30, 16, 10);
  cx.fillStyle = '#7c2d12';
  cx.fillRect(14, -2, 22, 34);
  cx.fillStyle = '#f1c27d';
  cx.fillRect(16, -24, 18, 18);
  cx.fillStyle = '#44403c';
  cx.fillRect(14, -28, 22, 8);
  cx.fillStyle = '#1c1917';
  cx.fillRect(14, 32, 8, 12);
  cx.fillRect(28, 32, 8, 12);
  const a = Math.sin(t * 5) * 0.6;
  cx.save();
  cx.translate(18, 4);
  cx.rotate(-1.1 + a);
  cx.fillStyle = '#78350f';
  cx.fillRect(-3, -30, 6, 30);
  cx.fillStyle = '#d6d3d1';
  cx.fillRect(-9, -38, 18, 10);
  cx.restore();
  if (a > 0.5)
    for (let k = 0; k < 3; k++)
      PART.push({
        x: x - 30 + rnd(-10, 10),
        y: y + 2,
        vx: rnd(-160, 160),
        vy: rnd(-220, -60),
        t: 0.4,
        m: 0.4,
        c: ['#fde047', '#fb923c', '#fff7ed'][k],
        s: 4,
        g: 600,
      });
  cx.font = '700 15px "Chakra Petch",sans-serif';
  cx.textAlign = 'center';
  cx.fillStyle = '#fbbf24';
  cx.fillText('Herrero · F', 0, -46);
  cx.restore();
}
const CHPAL = [
  { w: ['#5a2f17', '#7a4220', '#9a5a2c'], m: ['#b06a35', '#e0a060'] },
  { w: ['#2d2a3a', '#3d3a52', '#53506e'], m: ['#9aa3b5', '#eef2ff'] },
  { w: ['#4a250a', '#6b3a12', '#8a5220'], m: ['#d4a017', '#ffe680'] },
];
export function chestImg(tr, open) {
  const k = 'c' + tr + open;
  if (ENVC[k]) return ENVC[k];
  const W0 = 18,
    H0 = 16,
    c = document.createElement('canvas');
  c.width = W0;
  c.height = H0;
  const q = c.getContext('2d'),
    P = CHPAL[tr],
    O = '#120c08';
  const px = (x, y, col) => {
    q.fillStyle = col;
    q.fillRect(x, y, 1, 1);
  };
  const by = 8;
  for (let y = by; y < H0; y++)
    for (let x = 1; x < W0 - 1; x++) {
      const ed = x === 1 || x === W0 - 2 || y === H0 - 1 || y === by;
      px(x, y, ed ? O : y > H0 - 4 ? P.w[0] : P.w[1]);
    }
  for (let x = 2; x < W0 - 2; x++) px(x, by + 1, open ? '#ffe9a8' : P.m[0]);
  if (tr >= 1)
    for (let y = by + 1; y < H0 - 1; y++) {
      px(4, y, P.m[0]);
      px(W0 - 5, y, P.m[0]);
    }
  const ly = open ? 0 : by - 5;
  for (let y = ly; y < ly + 6; y++)
    for (let x = 1; x < W0 - 1; x++) {
      const top = y === ly,
        ed = x === 1 || x === W0 - 2 || top || y === ly + 5;
      const rnd2 = y === ly + 1 && (x < 3 || x > W0 - 4);
      if (rnd2 && top) continue;
      px(x, y, ed ? O : y === ly + 1 ? P.w[2] : P.w[1]);
    }
  if (tr >= 1)
    for (let y = ly + 1; y < ly + 5; y++) {
      px(4, y, P.m[0]);
      px(W0 - 5, y, P.m[0]);
    }
  if (tr === 2) {
    for (let x = 2; x < W0 - 2; x++) px(x, ly + 1, P.m[1]);
  }
  if (!open) {
    px(8, by - 1, P.m[1]);
    px(9, by - 1, P.m[1]);
    px(8, by, P.m[0]);
    px(9, by, P.m[0]);
    px(8, by + 1, O);
    px(9, by + 1, P.m[1]);
  } else {
    for (let x = 3; x < W0 - 3; x++) px(x, by, '#fff3c4');
    px(6, by - 1, '#fde68a');
    px(11, by - 2, '#fde68a');
  }
  return (ENVC[k] = c);
}
export function drawChest(c, t) {
  const [, tr, x, y, s, p] = c,
    T = CHT[tr],
    col = T.col;
  cx.save();
  cx.translate(x, y);
  cx.lineJoin = 'round';
  cx.lineCap = 'round';
  if (s === 0) {
    cx.globalAlpha = 0.3;
    cx.strokeStyle = col;
    cx.setLineDash([6, 10]);
    cx.lineWidth = 1.5;
    cx.beginPath();
    cx.arc(0, 0, 170, 0, 7);
    cx.stroke();
    cx.setLineDash([]);
    cx.globalAlpha = 1;
  } else if (s === 1) {
    cx.strokeStyle = '#ff5a5f';
    cx.lineWidth = 2;
    cx.globalAlpha = 0.45 + 0.3 * Math.sin(t * 6);
    cx.beginPath();
    cx.arc(0, 0, 58, 0, 7);
    cx.stroke();
    cx.globalAlpha = 1;
  } else if (s === 2) {
    cx.strokeStyle = '#4ade8055';
    cx.lineWidth = 2;
    cx.beginPath();
    cx.arc(0, 0, 85, 0, 7);
    cx.stroke();
    cx.strokeStyle = '#4ade80';
    cx.lineWidth = 5;
    cx.beginPath();
    cx.arc(0, 0, 85, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, p / 100));
    cx.stroke();
  } else {
    cx.globalAlpha = 0.75;
    cx.strokeStyle = col;
    cx.lineWidth = 2;
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 + t;
      cx.beginPath();
      cx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26 - 10);
      cx.lineTo(Math.cos(a) * 46, Math.sin(a) * 46 - 10);
      cx.stroke();
    }
  }
  const sc = 1 + tr * 0.18;
  cx.scale(sc, sc);
  {
    const im = chestImg(tr, s === 3 ? 1 : 0);
    cx.fillStyle = '#00000066';
    cx.beginPath();
    cx.ellipse(0, 18, 24, 6, 0, 0, 7);
    cx.fill();
    cx.shadowColor = col;
    cx.shadowBlur = s === 3 ? 22 : 6 + Math.sin(t * 3 + x) * 3;
    cx.imageSmoothingEnabled = false;
    cx.drawImage(im, -27, -26, 54, 48);
    cx.shadowBlur = 0;
  }
  if (0) {
    cx.beginPath();
    cx.rect(-20, -6, 40, 22);
    cx.fill();
    cx.stroke();
    const ly = s === 3 ? -16 : 0,
      lr = s === 3 ? -0.35 : 0;
    cx.save();
    cx.translate(-20, -6 + ly);
    cx.rotate(lr);
    cx.beginPath();
    cx.moveTo(0, 0);
    cx.lineTo(0, -8);
    cx.quadraticCurveTo(20, -20, 40, -8);
    cx.lineTo(40, 0);
    cx.closePath();
    cx.fill();
    cx.stroke();
    cx.restore();
    cx.shadowBlur = 0;
    cx.beginPath();
    if (tr >= 1) {
      cx.moveTo(-10, -6);
      cx.lineTo(-10, 16);
      cx.moveTo(10, -6);
      cx.lineTo(10, 16);
    }
    if (tr === 2) {
      cx.moveTo(-20, 5);
      cx.lineTo(20, 5);
    }
    cx.stroke();
    if (s < 3) {
      cx.beginPath();
      cx.rect(-4, -9, 8, 9);
      cx.fillStyle = col;
      cx.fill();
    }
  }
  cx.restore();
  if (s < 3) {
    cx.font = '700 13px "Chakra Petch",sans-serif';
    cx.textAlign = 'center';
    cx.fillStyle = s === 1 ? '#ff5a5f' : s === 2 ? '#4ade80' : col;
    cx.fillText(
      s === 0 ? T.n + ' · ' + T.d : s === 1 ? 'Derrota a los guardianes' : 'Quédate junto al cofre',
      x,
      y - 34 - tr * 6,
    );
  }
}
export function deadArrows(pu) {
  if (!G || idx < 0) return;
  G.pl.forEach((s, i) => {
    if (i === idx || !s[6] || s[15]) return;
    const c = SLOTC[i],
      wx = s[17],
      wy = s[18],
      sx = wx - camX,
      sy = wy - camY,
      me0 = G.pl[idx],
      dist = L ? Math.hypot(wx - L.x, wy - L.y) : 0,
      lab = String(G.nm[i]).slice(0, 16) + ' · ' + Math.round(dist / 20) + ' m';
    cx.font = '700 13px "Chakra Petch",sans-serif';
    cx.textAlign = 'center';
    if (sx > 30 && sx < W - 30 && sy > 60 && sy < H2 - 30) {
      const b = Math.sin(pu * 6) * 6;
      cx.save();
      cx.translate(sx, sy - 48 + b);
      cx.fillStyle = c;
      cx.beginPath();
      cx.moveTo(-11, -14);
      cx.lineTo(11, -14);
      cx.lineTo(0, 2);
      cx.closePath();
      cx.fill();
      cx.restore();
      return;
    }
    const top = 70,
      bot = H2 - 190,
      lf = 50,
      rt = W - 50,
      cxm = W / 2,
      cym = (top + bot) / 2,
      dx = sx - cxm,
      dy = sy - cym,
      k = Math.min((rt - cxm) / Math.abs(dx || 1e-6), (bot - cym) / Math.abs(dy || 1e-6)),
      a = Math.atan2(dy, dx);
    let ex = cxm + dx * k,
      ey = cym + dy * k;
    const tb = $('team').getBoundingClientRect(),
      mw = Math.min(200, W * 0.22);
    if (ex < tb.right + 30 && ey < tb.bottom + 30) ey = tb.bottom + 40;
    if (ex > W - mw - 40 && ey < (mw * WH) / WW + 50) ey = (mw * WH) / WW + 60;
    ey = Math.min(ey, bot);
    const pl = 1 + 0.15 * Math.sin(pu * 6);
    cx.save();
    cx.translate(ex, ey);
    cx.fillStyle = '#060918cc';
    cx.strokeStyle = c;
    cx.lineWidth = 2;
    cx.beginPath();
    cx.arc(0, 0, 20, 0, 7);
    cx.fill();
    cx.stroke();
    cx.fillStyle = c;
    cx.fillRect(-2.5, -9, 5, 18);
    cx.fillRect(-9, -2.5, 18, 5);
    cx.rotate(a);
    cx.scale(pl, pl);
    cx.beginPath();
    cx.moveTo(34, 0);
    cx.lineTo(22, -9);
    cx.lineTo(22, 9);
    cx.closePath();
    cx.fill();
    cx.restore();
    const ty = ey > H2 / 2 ? ey - 30 : ey + 38;
    cx.fillStyle = '#060918b0';
    const tw = cx.measureText(lab).width + 12;
    const tx = clamp(ex, tw / 2 + 4, W - tw / 2 - 4);
    cx.fillRect(tx - tw / 2, ty - 14, tw, 19);
    cx.fillStyle = c;
    cx.fillText(lab, tx, ty);
  });
}
