import { rnd } from '../../dominio/comun/util.js';
import { FIGURAS } from './figuras/index.js';
import { palOf } from './paletas.js';
import { IIMG } from '../graficos/objetos-iconos.js';
import { shade } from '../graficos/pixel.js';
import { posOf } from '../partida/actualizar.js';
import { FX, G, PART } from '../partida/estado.js';

export const PXC = document.createElement('canvas'),
  PXQ = PXC.getContext('2d');
const DITH = {};
function dith(q, c) {
  let p = DITH[c];
  if (!p) {
    const d = document.createElement('canvas');
    d.width = d.height = 2;
    const g = d.getContext('2d');
    g.fillStyle = c;
    g.fillRect(0, 0, 1, 1);
    g.fillRect(1, 1, 1, 1);
    p = DITH[c] = q.createPattern(d, 'repeat');
    p.setTransform(new DOMMatrix().scale(3));
  }
  return p;
}
function pxRing(q, x, y, r, pal, al, fill) {
  if (r < 2) return;
  if (fill) {
    q.globalAlpha = al * 0.5;
    q.fillStyle = dith(q, pal[2]);
    q.beginPath();
    q.arc(x, y, r, 0, 7);
    q.fill();
    q.globalAlpha = al * 0.25;
    q.fillStyle = pal[3];
    q.beginPath();
    q.arc(x, y, r * 0.6, 0, 7);
    q.fill();
  }
  q.globalAlpha = al;
  q.strokeStyle = pal[3];
  q.lineWidth = 12;
  q.beginPath();
  q.arc(x, y, r, 0, 7);
  q.stroke();
  q.strokeStyle = pal[1];
  q.lineWidth = 7;
  q.stroke();
  q.strokeStyle = pal[0];
  q.lineWidth = 3;
  q.beginPath();
  q.arc(x, y, Math.max(1, r - 2), 0, 7);
  q.stroke();
}
// Dónde está ahora: con su piloto (`pi`), con su enemigo (`sigue`) o fijo.
const lugar = (f) => (f.pi != null && G?.ps[f.pi] ? posOf(f.pi) : f.sigue || f);
function dibujarFigura(q, f, t) {
  const al = Math.max(0, Math.min(1, f.t / (f.m || 1))),
    { x, y } = lugar(f);
  q.save();
  q.lineCap = 'butt';
  q.lineJoin = 'miter';
  FIGURAS[f.k](q, f, { al, u: 1 - al, P: palOf(f), t, x, y });
  q.restore();
}
// Lo que está en el suelo va debajo de monstruos y héroes.
export function dibujarSueloHabilidades(q, t) {
  for (const f of FX) if (f.suelo && FIGURAS[f.k]) dibujarFigura(q, f, t);
}
export function drawFXpx(q, t, dt) {
  q.lineCap = 'butt';
  q.lineJoin = 'miter';
  for (const f of FX) {
    if (FIGURAS[f.k]) {
      if (!f.suelo) dibujarFigura(q, f, t);
      continue;
    }
    const al = Math.max(0, f.t / (f.m || 1)),
      P = palOf(f),
      u = 1 - al;
    q.globalAlpha = al;
    if (f.k === 'ring') {
      const r = f.fill ? f.r * Math.min(1, 0.35 + u * 3) : f.r * (1.15 - al * 0.15);
      pxRing(q, f.x, f.y, r, P, al, f.fill);
      if (f.fill && u < 0.5) pxRing(q, f.x, f.y, f.r * (0.3 + u * 1.6), [P[0], P[0], P[1], P[1]], (1 - u * 2) * 0.8, 0);
    } else if (f.k === 'cone') {
      const rr = f.r * Math.min(1, 0.4 + u * 3);
      q.fillStyle = dith(q, P[2]);
      q.beginPath();
      q.moveTo(f.x, f.y);
      q.arc(f.x, f.y, rr, f.a - f.h, f.a + f.h);
      q.closePath();
      q.fill();
      q.strokeStyle = P[1];
      q.lineWidth = 9;
      q.beginPath();
      q.arc(f.x, f.y, rr, f.a - f.h, f.a + f.h);
      q.stroke();
      q.strokeStyle = P[0];
      q.lineWidth = 3;
      q.beginPath();
      q.arc(f.x, f.y, rr - 4, f.a - f.h, f.a + f.h);
      q.stroke();
    } else if (f.k === 'line') {
      q.save();
      q.translate(f.x, f.y);
      q.rotate(f.a);
      const L = f.len * Math.min(1, 0.3 + u * 4);
      q.fillStyle = dith(q, P[2]);
      q.fillRect(0, -f.w / 2, L, f.w);
      q.fillStyle = P[1];
      q.fillRect(0, -f.w * 0.22, L, f.w * 0.44);
      q.fillStyle = P[0];
      q.fillRect(0, -Math.max(3, f.w * 0.08), L, Math.max(6, f.w * 0.16));
      q.fillStyle = P[3];
      q.fillRect(0, -f.w / 2, L, 3);
      q.fillRect(0, f.w / 2 - 3, L, 3);
      q.restore();
    } else if (f.k === 'shot') {
      q.globalAlpha = 1;
      q.strokeStyle = shade(f.c, 0.6);
      q.lineWidth = 9;
      q.beginPath();
      q.moveTo(f.x, f.y);
      q.lineTo(f.x - f.vx * 0.03, f.y - f.vy * 0.03);
      q.stroke();
      q.strokeStyle = '#fff8d0';
      q.lineWidth = 4;
      q.beginPath();
      q.moveTo(f.x, f.y);
      q.lineTo(f.x - f.vx * 0.02, f.y - f.vy * 0.02);
      q.stroke();
    } else if (f.k === 'bolt') {
      q.globalAlpha = Math.min(1, (f.t / f.m) * 1.6);
      q.lineCap = 'round';
      q.lineJoin = 'round';
      for (const [w, c] of [
        [7, shade(f.c, 0.55)],
        [3, f.c],
        [1.2, '#ffffff'],
      ]) {
        q.strokeStyle = c;
        q.lineWidth = w;
        q.beginPath();
        f.pts.forEach(([px, py], k) => (k ? q.lineTo(px, py) : q.moveTo(px, py)));
        q.stroke();
      }
      q.globalAlpha = 1;
    } else if (f.k === 'orb') {
      q.globalAlpha = 1;
      q.fillStyle = shade(f.c, 0.6);
      q.fillRect(f.x - 9, f.y - 9, 18, 18);
      q.fillStyle = f.c;
      q.fillRect(f.x - 6, f.y - 6, 12, 12);
      q.fillStyle = '#fff';
      q.fillRect(f.x - 3, f.y - 3, 6, 6);
      if (Math.random() < 0.5) PART.push({ x: f.x, y: f.y, vx: rnd(-30, 30), vy: rnd(-30, 30), t: 0.3, m: 0.3, c: f.c, s: 6 });
    } else if (f.k === 'wave') {
      const pp = f.pi != null && G && G.ps[f.pi] ? posOf(f.pi) : f,
        r = f.r * (0.15 + u * 0.85);
      q.globalAlpha = al;
      q.strokeStyle = P[1];
      q.lineWidth = 4 + 10 * al;
      q.beginPath();
      q.arc(pp.x, pp.y, r, 0, 7);
      q.stroke();
      q.strokeStyle = P[0];
      q.lineWidth = 2;
      q.beginPath();
      q.arc(pp.x, pp.y, r - 6, 0, 7);
      q.stroke();
    } else if (f.k === 'aura') {
      const pp = f.pi != null && G && G.ps[f.pi] ? posOf(f.pi) : f,
        pr = f.r + Math.sin(u * 30) * 4;
      q.globalAlpha = al * 0.35;
      q.fillStyle = P[2];
      q.beginPath();
      q.arc(pp.x, pp.y, pr + 10, 0, 7);
      q.fill();
      q.globalAlpha = al;
      q.strokeStyle = P[1];
      q.lineWidth = 3;
      q.beginPath();
      q.arc(pp.x, pp.y, pr, 0, 7);
      q.stroke();
      if (Math.random() < 0.7)
        PART.push({
          x: pp.x + rnd(-f.r, f.r),
          y: pp.y + rnd(-6, 14),
          vx: 0,
          vy: -rnd(60, 140),
          t: 0.5,
          m: 0.5,
          c: P[Math.floor(Math.random() * 3)],
          s: 5,
        });
    } else if (f.k === 'bubble') {
      const pp = f.pi != null && G && G.ps[f.pi] ? posOf(f.pi) : f,
        r = f.r * Math.min(1, 0.4 + u * 4);
      q.globalAlpha = al * 0.25 + 0.1;
      q.fillStyle = dith(q, P[2]);
      q.beginPath();
      for (let k = 0; k < 6; k++) {
        const aa = (k / 6) * 6.283 + Math.PI / 6;
        k
          ? q.lineTo(pp.x + Math.cos(aa) * r, pp.y + Math.sin(aa) * r)
          : q.moveTo(pp.x + Math.cos(aa) * r, pp.y + Math.sin(aa) * r);
      }
      q.closePath();
      q.fill();
      q.globalAlpha = Math.min(1, al * 1.5);
      q.strokeStyle = P[1];
      q.lineWidth = 4;
      q.stroke();
      q.strokeStyle = P[0];
      q.lineWidth = 1.5;
      q.stroke();
      const sa = u * 8;
      q.globalAlpha = al;
      q.fillStyle = P[0];
      q.fillRect(pp.x + Math.cos(sa) * r * 0.8 - 3, pp.y + Math.sin(sa) * r * 0.8 - 3, 6, 6);
    } else if (f.k === 'crack') {
      q.globalAlpha = Math.min(1, al * 1.4);
      q.strokeStyle = P[3] || '#3b2a1a';
      q.lineWidth = 5;
      const rr = f.r * Math.min(1, u * 5);
      for (let k = 0; k < f.n; k++) {
        const aa = f.a - f.h + (f.n > 1 ? (2 * f.h * k) / (f.n - 1) : 0);
        let px = f.x,
          py = f.y;
        q.beginPath();
        q.moveTo(px, py);
        const sg = 5;
        for (let j = 1; j <= sg; j++) {
          const dd = (rr * j) / sg,
            jj = (((k * 7 + j * 13) % 5) - 2) * 0.09;
          px = f.x + Math.cos(aa + jj) * dd;
          py = f.y + Math.sin(aa + jj) * dd;
          q.lineTo(px, py);
        }
        q.stroke();
      }
      q.strokeStyle = P[1];
      q.lineWidth = 2;
      q.stroke();
    } else if (f.k === 'proj') {
      const d = f.len * Math.min(1, u * 1.1),
        px = f.x + Math.cos(f.a) * d,
        py = f.y + Math.sin(f.a) * d;
      q.globalAlpha = 0.6;
      q.strokeStyle = P[1];
      q.lineWidth = f.sp === 'shield' ? 14 : 5;
      q.beginPath();
      q.moveTo(f.x + Math.cos(f.a) * Math.max(0, d - 160), f.y + Math.sin(f.a) * Math.max(0, d - 160));
      q.lineTo(px, py);
      q.stroke();
      q.globalAlpha = 1;
      q.save();
      q.translate(px, py);
      q.rotate(f.a);
      if (f.sp === 'arrow') {
        q.fillStyle = '#8b5a2b';
        q.fillRect(-26, -2, 30, 4);
        q.fillStyle = '#e2e8f0';
        q.beginPath();
        q.moveTo(12, 0);
        q.lineTo(2, -7);
        q.lineTo(2, 7);
        q.closePath();
        q.fill();
        q.fillStyle = P[1];
        q.fillRect(-30, -6, 8, 4);
        q.fillRect(-30, 2, 8, 4);
      } else {
        q.fillStyle = '#94a3b8';
        q.fillRect(-6, -22, 14, 44);
        q.fillStyle = '#e2e8f0';
        q.fillRect(-2, -18, 8, 36);
        q.fillStyle = P[1];
        q.fillRect(0, -6, 6, 12);
      }
      q.restore();
    } else if (f.k === 'slash') {
      const n = f.n || 3;
      for (let k = 0; k < n; k++) {
        const st = k / (n + 1),
          lu = ((u - st) * (n + 1)) / 1.6;
        if (lu <= 0 || lu >= 1) continue;
        const aa = f.full ? f.a + (k * 6.283) / n + u * 2 : f.a + (k - (n - 1) / 2) * (f.claw ? 0.18 : 0.5),
          rr = f.claw ? f.r * 0.85 : f.r,
          cx0 = f.claw ? f.x + Math.cos(aa) * -20 : f.x,
          cy0 = f.claw ? f.y + Math.sin(aa) * -20 : f.y;
        q.globalAlpha = 1 - lu;
        q.strokeStyle = '#ffffff';
        q.lineWidth = f.claw ? 5 : 7;
        q.beginPath();
        q.arc(cx0, cy0, rr, aa - 0.7 + lu * 0.3, aa + 0.7 * lu);
        q.stroke();
        q.strokeStyle = P[1];
        q.lineWidth = 3;
        q.beginPath();
        q.arc(cx0, cy0, rr + 6, aa - 0.6, aa + 0.6 * lu);
        q.stroke();
      }
    } else if (f.k === 'clock') {
      const pp = f.pi != null && G && G.ps[f.pi] ? posOf(f.pi) : f;
      q.globalAlpha = Math.min(1, al * 1.6);
      q.strokeStyle = P[1];
      q.lineWidth = 4;
      q.beginPath();
      q.arc(pp.x, pp.y, f.r, 0, 7);
      q.stroke();
      q.fillStyle = P[0];
      for (let k = 0; k < 12; k++) {
        const aa = (k / 12) * 6.283;
        q.fillRect(pp.x + Math.cos(aa) * (f.r - 8) - 2, pp.y + Math.sin(aa) * (f.r - 8) - 2, 4, 4);
      }
      const h1 = -Math.PI / 2 + u * Math.PI * 6,
        h2 = -Math.PI / 2 + u * Math.PI * 1.5;
      q.strokeStyle = P[0];
      q.lineWidth = 4;
      q.beginPath();
      q.moveTo(pp.x, pp.y);
      q.lineTo(pp.x + Math.cos(h1) * f.r * 0.8, pp.y + Math.sin(h1) * f.r * 0.8);
      q.stroke();
      q.lineWidth = 6;
      q.beginPath();
      q.moveTo(pp.x, pp.y);
      q.lineTo(pp.x + Math.cos(h2) * f.r * 0.5, pp.y + Math.sin(h2) * f.r * 0.5);
      q.stroke();
    } else if (f.k === 'plus') {
      q.globalAlpha = al;
      for (let k = 0; k < 7; k++) {
        const ox = Math.cos(k * 2.4) * f.r * (((k % 3) + 1) / 3),
          oy = Math.sin(k * 2.4) * f.r * (((k % 3) + 1) / 3) - u * 60 - (k % 2) * 10;
        q.fillStyle = P[k % 2 ? 1 : 2];
        q.fillRect(f.x + ox - 3, f.y + oy - 9, 6, 18);
        q.fillRect(f.x + ox - 9, f.y + oy - 3, 18, 6);
      }
    } else if (f.k === 'bang') {
      const pp = f.pi != null && G && G.ps[f.pi] ? posOf(f.pi) : f,
        yy = pp.y - 58 - Math.sin(Math.min(1, u * 3) * Math.PI) * 10;
      q.globalAlpha = al;
      q.fillStyle = '#ff3b5c';
      q.fillRect(pp.x - 4, yy - 18, 8, 22);
      q.fillRect(pp.x - 4, yy + 8, 8, 8);
      q.fillStyle = '#fff';
      q.fillRect(pp.x - 2, yy - 16, 3, 18);
    } else if (f.k === 'rain') {
      if (u > 0.25) {
        q.globalAlpha = 1;
        q.strokeStyle = '#e2e8f0';
        q.lineWidth = 3;
        for (let k = 0; k < 10; k++) {
          const sd = ((k * 97 + Math.floor(u * 20) * 31) % 1000) / 1000,
            ax = f.x + Math.cos(k * 2.1 + sd) * f.r * sd,
            ay = f.y + Math.sin(k * 1.7) * f.r * 0.6 * sd,
            fy = (u * 6 + k * 0.13) % 1;
          q.beginPath();
          q.moveTo(ax + 30 - fy * 30, ay - 160 + fy * 160 - 40);
          q.lineTo(ax + 30 - fy * 30 - 8, ay - 160 + fy * 160);
          q.stroke();
          if (fy > 0.85) PART.push({ x: ax, y: ay, vx: rnd(-60, 60), vy: rnd(-80, -20), t: 0.25, m: 0.25, c: '#ff7a1a', s: 5 });
        }
      }
    } else if (f.k === 'spin') {
      const pp = f.pi != null && G && G.ps[f.pi] ? posOf(f.pi) : f,
        uu = 1 - f.t / f.m,
        cur = f.a + uu * Math.PI * 2;
      q.globalAlpha = 0.45;
      q.strokeStyle = f.c;
      q.lineWidth = 16;
      q.beginPath();
      q.arc(pp.x, pp.y, f.r - 6, cur - 1.5, cur);
      q.stroke();
      q.globalAlpha = 0.8;
      q.strokeStyle = '#ffffff';
      q.lineWidth = 3;
      q.beginPath();
      q.arc(pp.x, pp.y, f.r + 4, cur - 0.9, cur);
      q.stroke();
      q.globalAlpha = 1;
      q.save();
      q.translate(pp.x + Math.cos(cur) * f.r * 0.72, pp.y + Math.sin(cur) * f.r * 0.72);
      q.rotate(cur + Math.PI / 2);
      q.fillStyle = '#8b5a2b';
      q.fillRect(-3, -30, 6, 34);
      q.fillStyle = '#e2e8f0';
      q.fillRect(-14, -34, 14, 16);
      q.fillStyle = '#94a3b8';
      q.fillRect(-14, -34, 4, 16);
      q.restore();
      if (Math.random() < 0.6)
        PART.push({
          x: pp.x + Math.cos(cur) * f.r,
          y: pp.y + Math.sin(cur) * f.r,
          vx: Math.cos(cur + 1.57) * 120,
          vy: Math.sin(cur + 1.57) * 120,
          t: 0.25,
          m: 0.25,
          c: '#f8fafc',
          s: 4,
        });
    } else if (f.k === 'axe') {
      const uu = 1 - f.t / f.m,
        d = f.r * Math.sin(uu * Math.PI);
      q.globalAlpha = 1;
      q.save();
      q.translate(f.x + Math.cos(f.a) * d, f.y + Math.sin(f.a) * d);
      q.rotate((Math.round(uu * 16) * Math.PI) / 4);
      if (IIMG[f.arma]) {
        q.imageSmoothingEnabled = false;
        q.drawImage(IIMG[f.arma], -20, -20, 40, 40);
      } else {
        q.fillStyle = '#8b5a2b';
        q.fillRect(-12, -3, 24, 6);
        q.fillStyle = '#e2e8f0';
        q.fillRect(6, -12, 9, 24);
        q.fillStyle = '#94a3b8';
        q.fillRect(12, -12, 3, 24);
      }
      q.restore();
      q.globalAlpha = 0.5;
      q.strokeStyle = f.c;
      q.lineWidth = 6;
      q.beginPath();
      q.arc(f.x, f.y, Math.max(4, d), f.a - 0.5, f.a + 0.5);
      q.stroke();
    }
  }
  q.globalAlpha = 1;
  for (const p of PART) {
    const a = Math.max(0, p.t / p.m),
      z = p.s || 3;
    q.globalAlpha = a > 0.5 ? 1 : a * 2;
    q.fillStyle = p.c;
    q.fillRect(Math.round(p.x / 3) * 3 - z / 2, Math.round(p.y / 3) * 3 - z / 2, z, z);
  }
  q.globalAlpha = 1;
}
