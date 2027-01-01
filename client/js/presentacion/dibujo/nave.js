import { WW } from '../../dominio/comun/constantes.js';
import { ease, easeIn } from '../../dominio/comun/util.js';
import { inicioDelMapa } from '../../dominio/mundos/mapa.js';
import { ATERRIZA } from '../../dominio/partida/abordar.js';
import { ENVC } from './escenario.js';
import { drawSmith } from './objetos.js';
import { SLOTC } from '../graficos/figuras.js';
import { textoDelPortal } from '../hud/bajar/viewmodel.js';
import { posOf } from '../partida/actualizar.js';
import { G, INTRO_FX, PART, introAge, setShake } from '../partida/estado.js';
import { cx } from '../partida/lienzo.js';
import { sfx } from '../sonido/efectos.js';

function drawShip(x, y, sc, ramp, t, thr) {
  cx.save();
  cx.translate(x, y);
  cx.scale(sc, sc);
  cx.fillStyle = '#00000055';
  cx.beginPath();
  cx.ellipse(0, 0, 0, 0, 0, 0, 7);
  const fl = 0.7 + Math.random() * 0.5;
  cx.fillStyle = '#7dd3fc';
  cx.shadowColor = '#7dd3fc';
  cx.shadowBlur = 18;
  for (const ex of [-34, 34]) {
    cx.beginPath();
    cx.moveTo(ex - 8, 60);
    cx.lineTo(ex, 60 + 26 * fl * thr);
    cx.lineTo(ex + 8, 60);
    cx.closePath();
    cx.fill();
  }
  cx.shadowBlur = 0;
  {
    const im = shipImg();
    cx.imageSmoothingEnabled = false;
    cx.drawImage(im, -54, -76, im.width * 3, im.height * 3);
  }
  const bl = Math.floor(t * 3) % 2;
  cx.shadowBlur = 10;
  cx.fillStyle = bl ? '#ff5a5f' : '#4ade80';
  cx.beginPath();
  cx.arc(-50, 50, 3.5, 0, 7);
  cx.fill();
  cx.fillStyle = bl ? '#4ade80' : '#ff5a5f';
  cx.beginPath();
  cx.arc(50, 50, 3.5, 0, 7);
  cx.fill();
  if (ramp > 0) {
    cx.strokeStyle = '#ffd166';
    cx.shadowColor = '#ffd166';
    cx.beginPath();
    cx.moveTo(-14, 54);
    cx.lineTo(-18, 54 + 34 * ramp);
    cx.lineTo(18, 54 + 34 * ramp);
    cx.lineTo(14, 54);
    cx.stroke();
  }
  cx.restore();
}
function shipPose(a, LX, LY) {
  let y,
    ramp = 0,
    thr = 1;
  if (a < 1.2) y = LY - 1100 * (1 - ease(a / 1.2));
  else if (a < 3.6) {
    y = LY + Math.sin(a * 3) * 3;
    ramp = a < 1.8 ? 0 : a < 2.1 ? (a - 1.8) / 0.3 : a < 3.3 ? 1 : Math.max(0, 1 - (a - 3.3) / 0.3);
    thr = 0.5;
  } else {
    y = LY - 1300 * easeIn((a - 3.6) / 1.4);
    thr = 1.4;
  }
  return { y, ramp, thr };
}
const textoSubir = (falta) => (falta >= 0 ? `Suban a la nave · ${Math.ceil(falta)} s` : 'Sube cuando quieras');
const A_BORDO = 4096;
export const textoPortal = ({ pl, nm }) =>
  textoDelPortal(pl.flatMap((st, i) => (st[14] & A_BORDO && !st[15] ? [String(nm[i]).slice(0, 16)] : [])));
export function drawShipFx(t) {
  const a = introAge(),
    LX = WW / 2,
    LY = inicioDelMapa().y - 140;
  if (a >= 0 && a < 5.2) {
    const P = shipPose(a, LX, LY);
    const sh = a < 1.2 ? ease(a / 1.2) : a < 3.6 ? 1 : 1 - easeIn((a - 3.6) / 1.4);
    cx.fillStyle = `rgba(0,0,0,${0.45 * sh})`;
    cx.beginPath();
    cx.ellipse(LX, LY + 120, 90 * sh + 10, 24 * sh + 4, 0, 0, 7);
    cx.fill();
    if (a > 1.15 && !INTRO_FX.land) {
      INTRO_FX.land = 1;
      setShake(0.35);
      sfx('boom');
      for (let k = 0; k < 40; k++) {
        const an = (k / 40) * 6.28;
        PART.push({
          x: LX + Math.cos(an) * 60,
          y: LY + 110 + Math.sin(an) * 16,
          vx: Math.cos(an) * 260,
          vy: Math.sin(an) * 70,
          t: 0.8,
          m: 0.8,
          c: '#a3acd6',
        });
      }
    }
    G.ps.forEach((_, i) => {
      const td = 2 + 0.3 * i;
      if (a > td && !INTRO_FX['d' + i]) {
        INTRO_FX['d' + i] = 1;
        sfx('ab');
        const p = posOf(i);
        for (let k = 0; k < 16; k++) {
          const an = (k / 16) * 6.28;
          PART.push({ x: p.x, y: p.y, vx: Math.cos(an) * 150, vy: Math.sin(an) * 150, t: 0.45, m: 0.45, c: SLOTC[i] });
        }
      }
    });
    drawShip(LX, P.y, 1.6, P.ramp, t, P.thr);
  }
  if (G.sm) drawSmith(G.sm[0], G.sm[1], t);
  const e = G.ex;
  if (e) {
    const [ex, ey, et, go, falta] = e;
    let y,
      ramp = 0,
      thr = 1;
    if (go >= 0) {
      y = ey - 1300 * easeIn(go / 1.8);
      thr = 1.4;
    } else if (et < ATERRIZA) {
      y = ey - 1100 * (1 - ease(Math.max(0, et) / ATERRIZA));
    } else {
      y = ey + Math.sin(et * 3) * 3;
      ramp = Math.min(1, (et - ATERRIZA) / 0.3);
      thr = 0.5;
    }
    const aterrizo = et >= ATERRIZA;
    if (go < 0 && (aterrizo || G.sm)) {
      cx.strokeStyle = '#4ade80';
      cx.fillStyle = '#4ade8018';
      cx.lineWidth = 3;
      cx.setLineDash([12, 10]);
      cx.beginPath();
      cx.arc(ex, ey + 130, 110, 0, 7);
      cx.fill();
      cx.stroke();
      cx.setLineDash([]);
      cx.fillStyle = '#4ade80';
      cx.font = '700 18px "Chakra Petch",sans-serif';
      cx.textAlign = 'center';
      cx.fillText(aterrizo ? textoSubir(falta) : `La nave llega en ${Math.ceil(ATERRIZA - et)} s`, ex, ey + 270);
    }
    if (et >= 0 || go >= 0) drawShip(ex, y, 1.6, ramp, t, thr);
  }
}
const SHIPPT = [
  [0, -74],
  [22, -44],
  [26, 18],
  [50, 38],
  [52, 62],
  [22, 52],
  [0, 58],
  [-22, 52],
  [-52, 62],
  [-50, 38],
  [-26, 18],
  [-22, -44],
];
function shipImg() {
  if (ENVC.ship) return ENVC.ship;
  const S = 3,
    x0 = -54,
    y0 = -76,
    w = Math.ceil(108 / S),
    h = Math.ceil(140 / S),
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const q = c.getContext('2d');
  const inP = (X, Y, pts) => {
    let r = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i],
        [xj, yj] = pts[j];
      if (yi > Y !== yj > Y && X < ((xj - xi) * (Y - yi)) / (yj - yi) + xi) r = !r;
    }
    return r;
  };
  const cp = [
      [0, -58],
      [11, -38],
      [0, -28],
      [-11, -38],
    ],
    I = (x, y) => x >= 0 && y >= 0 && x < w && y < h && inP(x0 + (x + 0.5) * S, y0 + (y + 0.5) * S, SHIPPT);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!I(x, y)) continue;
      const X = x0 + (x + 0.5) * S,
        Y = y0 + (y + 0.5) * S;
      let col;
      if (!I(x - 1, y) || !I(x + 1, y) || !I(x, y - 1) || !I(x, y + 1)) col = '#0b0e20';
      else if (inP(X, Y, cp)) col = Y < -46 && X < 2 ? '#e0f2fe' : '#38bdf8';
      else if (Math.abs(Y - 18) < 3) col = '#ff7a1a';
      else if (Math.abs(Y + 10) < 2 && Math.abs(X) < 14) col = '#8fa0d8';
      else col = X < -8 ? '#5b67a3' : X < 8 ? '#4a5488' : '#343c6a';
      if (Y > 44 && Math.abs(X) > 40) col = '#2a3156';
      q.fillStyle = col;
      q.fillRect(x, y, 1, 1);
    }
  q.fillStyle = '#e8ecff';
  q.fillRect(Math.round((0 - x0) / S) - 1, Math.round((-66 - y0) / S), 2, 1);
  return (ENVC.ship = c);
}
