import { rnd } from '../../dominio/comun/util.js';
import { MON } from '../../dominio/mundos/monstruos.js';
import { avisoTiron, dibujarSumergida, escudoEscarcha } from './monstruos-glaciar.js';
import { drawShape } from '../graficos/figuras.js';
import { MSPR } from '../graficos/monstruos-sprites.js';
import { PART } from '../partida/estado.js';
import { cx } from '../partida/lienzo.js';

export function drawMonster(v, t) {
  const D = MON[v.t],
    r = D.r,
    c = D.col,
    alto = v.alto || 0;
  if (v.t === 'Si' && v.fl) {
    dibujarSumergida(v, t);
    return;
  }
  cx.save();
  cx.translate(v.x, v.y);
  const SP = MSPR[v.t];
  if (SP) {
    if (v.t === 'S' && v.tl != null) {
      cx.save();
      cx.rotate(v.tl / 100);
      cx.fillStyle = '#ff3b5c30';
      cx.strokeStyle = '#ff3b5c';
      cx.lineWidth = 2;
      cx.setLineDash([10, 8]);
      cx.fillRect(0, -r, 460, 2 * r);
      cx.strokeRect(0, -r, 460, 2 * r);
      cx.restore();
    }
    if (v.t === 'D' || v.t === 'Y') {
      const IC = v.t === 'Y';
      if (v.tl != null) {
        cx.save();
        cx.rotate(v.tl / 100);
        cx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 20);
        cx.fillStyle = IC ? '#7dd3fc33' : '#ff3b5c33';
        cx.strokeStyle = IC ? '#7dd3fc' : '#ff3b5c';
        cx.lineWidth = 3;
        cx.setLineDash([12, 8]);
        cx.beginPath();
        cx.moveTo(0, 0);
        cx.arc(0, 0, 420, -0.5, 0.5);
        cx.closePath();
        cx.fill();
        cx.stroke();
        cx.restore();
      }
      if (v.br != null) {
        const a = v.br / 100;
        for (let k = 0; k < 10; k++) {
          const aa = a + rnd(-0.45, 0.45),
            sp = rnd(500, 900),
            c = (IC ? ['#ffffff', '#e0f2fe', '#7dd3fc', '#3b82c4'] : ['#fff3b0', '#ffd166', '#ff7a1a', '#ef4444'])[k % 4];
          PART.push({
            x: v.x + Math.cos(a) * 50,
            y: v.y + Math.sin(a) * 50,
            vx: Math.cos(aa) * sp,
            vy: Math.sin(aa) * sp,
            t: 0.45,
            m: 0.45,
            c,
            s: 9,
            dr: 1,
          });
        }
      }
      if (v.p2) {
        cx.save();
        cx.globalAlpha = 0.3 + Math.sin(t * 8) * 0.15;
        cx.strokeStyle = IC ? '#7dd3fc' : '#ff1f3d';
        cx.lineWidth = 6;
        cx.beginPath();
        cx.arc(0, 0, r * 1.5, 0, 7);
        cx.stroke();
        cx.restore();
      }
      if (v.fl) {
        cx.fillStyle = '#00000066';
        cx.beginPath();
        cx.ellipse(0, r * 0.9, r * 1.3, r * 0.4, 0, 0, 7);
        cx.fill();
        cx.translate(0, -90 - Math.sin(t * 3) * 12);
        cx.scale(1.35, 1.35);
      }
    }
    // Los jefes de los mundos nuevos que se elevan: la sombra queda en el suelo.
    if (D.mundo && v.fl) {
      cx.fillStyle = '#00000066';
      cx.beginPath();
      cx.ellipse(0, r * 0.9, r * 1.2, r * 0.4, 0, 0, 7);
      cx.fill();
      cx.translate(0, -90 - Math.sin(t * 3) * 10);
      cx.scale(1.25, 1.25);
    }
    if (v.t === 'Si' && v.tl != null) avisoTiron(v.tl / 100, t);
    if ((v.t === 'J' || v.t === 'A' || v.t === 'Nu' || D.guardian || (D.mundo && D.boss)) && v.p2) {
      cx.save();
      cx.globalAlpha = 0.35 + Math.sin(t * 8) * 0.15;
      cx.strokeStyle = '#ff1f3d';
      cx.lineWidth = 6;
      cx.beginPath();
      cx.arc(0, 0, r * 1.45, 0, 7);
      cx.stroke();
      cx.restore();
    }
    if (!D.fly && !v.fl) {
      cx.fillStyle = '#00000050';
      cx.beginPath();
      cx.ellipse(0, r * 0.85, r * (0.9 - alto * 0.004), r * (0.3 - alto * 0.0015), 0, 0, 7);
      cx.fill();
    }
    const fr =
        (v.t === 'D' || v.t === 'Y') && v.br != null
          ? SP[2]
          : ((v.p2 && MSPR[v.t + '2']) || SP)[
              Math.floor(t * (D.fly || v.fl ? 12 : v.t === 'D' || v.t === 'Y' || D.meteo ? 3 : 4) + (((v.x * 7) | 0) % 3)) % 2
            ],
      sz = r * ({ z: 2.9, J: 2.5, S: 2.6, P: 2.2, D: 2.9, Y: 2.9, w: 2.6, m: 2.9, k: 2.6, O: 2.6, Q: 2.6, A: 2.6 }[v.t] || 2.7),
      fy = D.vuela ? (D.fly ? 0 : 6) + Math.sin(t * 6) * 3 : alto;
    cx.imageSmoothingEnabled = false;
    if (D.clon) cx.globalAlpha = 0.45 + 0.1 * Math.sin(t * 9);
    cx.drawImage(fr, -sz / 2, -sz / 2 - fy, sz, sz);
    cx.globalAlpha = 1;
    if (v.t === 'P' || D.stat) {
      cx.font = '700 11px "Chakra Petch",sans-serif';
      cx.textAlign = 'center';
      cx.fillStyle = c;
      cx.fillText(D.n, 0, r + (D.meteo ? 34 : 16));
    }
  }
  cx.fillStyle = c + '33';
  cx.strokeStyle = c;
  cx.lineWidth = 2.2;
  if (SP) {
  } else if (v.t === 'r') {
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + Math.sin(t * 8 + k) * 0.2;
      cx.beginPath();
      cx.moveTo(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7);
      cx.lineTo(Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.35);
      cx.stroke();
    }
    cx.beginPath();
    cx.arc(0, 0, r * 0.8, 0, 7);
    cx.fill();
    cx.stroke();
  } else if (v.t === 'e') {
    for (let k = 0; k < 5; k++) {
      const a = Math.PI / 2 + (k - 2) * 0.35;
      cx.beginPath();
      cx.moveTo(0, 0);
      cx.quadraticCurveTo(
        Math.cos(a) * r * 1.2 + Math.sin(t * 5 + k) * 5,
        Math.sin(a) * r * 1.2,
        Math.cos(a) * r * 1.7,
        Math.sin(a) * r * 1.7,
      );
      cx.stroke();
    }
    cx.beginPath();
    cx.ellipse(0, -3, r, r * 0.8, 0, 0, 7);
    cx.fill();
    cx.stroke();
  } else if (v.t === 'b') {
    drawShape(
      Array.from({ length: 7 }, (_, k) => {
        const a = (k / 7) * Math.PI * 2;
        return [Math.cos(a) * r * (k % 2 ? 0.85 : 1.05), Math.sin(a) * r * (k % 2 ? 0.85 : 1.05)];
      }),
    );
    cx.fill();
    cx.stroke();
  } else if (v.t === 'h') {
    cx.rotate(t);
    drawShape([
      [0, -r * 1.2],
      [r, 0],
      [0, r * 1.2],
      [-r, 0],
    ]);
    cx.fill();
    cx.stroke();
    cx.rotate(-t * 2);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      cx.beginPath();
      cx.arc(Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5, 3, 0, 7);
      cx.fillStyle = c;
      cx.fill();
    }
  } else if (v.t === 'z') {
    const f = Math.sin(t * 40) * 0.5 + 0.5;
    cx.beginPath();
    cx.ellipse(-r * 0.9, -r * 0.35, r * 0.95, r * (0.2 + 0.35 * f), -0.5, 0, 7);
    cx.moveTo(r * 1.85, -r * 0.35);
    cx.ellipse(r * 0.9, -r * 0.35, r * 0.95, r * (0.2 + 0.35 * f), 0.5, 0, 7);
    cx.fillStyle = c + '33';
    cx.fill();
    cx.stroke();
    cx.beginPath();
    cx.ellipse(0, 0, r * 0.45, r * 0.85, 0, 0, 7);
    cx.fillStyle = '#2a2208';
    cx.fill();
    cx.stroke();
    cx.beginPath();
    cx.moveTo(-r * 0.4, r * 0.1);
    cx.lineTo(r * 0.4, r * 0.1);
    cx.moveTo(-r * 0.35, r * 0.45);
    cx.lineTo(r * 0.35, r * 0.45);
    cx.stroke();
  } else if (v.t === 'S') {
    if (v.tl != null) {
      cx.save();
      cx.rotate(v.tl / 100);
      cx.fillStyle = '#ff3b5c30';
      cx.strokeStyle = '#ff3b5c';
      cx.lineWidth = 2;
      cx.setLineDash([10, 8]);
      cx.fillRect(0, -r, 460, 2 * r);
      cx.strokeRect(0, -r, 460, 2 * r);
      cx.restore();
      cx.strokeStyle = c;
      cx.lineWidth = 2.2;
    }
    for (let k = 0; k < 3; k++)
      for (const sd of [-1, 1]) {
        const yy = (k - 1) * r * 0.45;
        cx.beginPath();
        cx.moveTo(sd * r * 0.6, yy);
        cx.lineTo(sd * r * 1.15, yy + Math.sin(t * 8 + k) * 6 - 6);
        cx.lineTo(sd * r * 1.4, yy + 12);
        cx.stroke();
      }
    for (const sd of [-1, 1]) {
      cx.beginPath();
      cx.moveTo(sd * r * 0.35, -r * 0.7);
      cx.quadraticCurveTo(sd * r * 1.05, -r * 1.5, sd * r * 0.12, -r * 1.5 + Math.sin(t * 6) * 4);
      cx.stroke();
    }
    drawShape([
      [0, -r * 0.95],
      [r * 0.75, -r * 0.45],
      [r * 0.75, r * 0.45],
      [0, r * 0.95],
      [-r * 0.75, r * 0.45],
      [-r * 0.75, -r * 0.45],
    ]);
    cx.fillStyle = '#2a0f1c';
    cx.fill();
    cx.lineWidth = 3;
    cx.stroke();
    cx.beginPath();
    cx.moveTo(0, -r * 0.85);
    cx.lineTo(0, r * 0.85);
    cx.moveTo(-r * 0.6, 0);
    cx.lineTo(r * 0.6, 0);
    cx.stroke();
    for (const sd of [-1, 1]) {
      cx.beginPath();
      cx.arc(sd * r * 0.24, -r * 0.55, 4, 0, 7);
      cx.fillStyle = '#a3e635';
      cx.fill();
    }
  } else if (v.t === 'J') {
    if (v.p2) {
      cx.save();
      cx.globalAlpha = 0.35 + Math.sin(t * 8) * 0.15;
      cx.strokeStyle = '#ff1f3d';
      cx.lineWidth = 6;
      cx.beginPath();
      cx.arc(0, 0, r * 1.45, 0, 7);
      cx.stroke();
      cx.restore();
    }
    cx.rotate(t * (v.p2 ? 0.9 : 0.3));
    drawShape(
      Array.from({ length: 18 }, (_, k) => {
        const a = (k / 18) * Math.PI * 2,
          q = k % 2 ? 0.72 : 1.05;
        return [Math.cos(a) * r * q, Math.sin(a) * r * q];
      }),
    );
    cx.fillStyle = '#2a1a24';
    cx.fill();
    cx.lineWidth = 3;
    cx.stroke();
    cx.rotate(-t * (v.p2 ? 0.9 : 0.3));
    cx.beginPath();
    cx.arc(0, 0, r * 0.32, 0, 7);
    cx.fillStyle = v.p2 ? '#ff1f3d' : '#ff7a1a';
    cx.fill();
    cx.beginPath();
    cx.arc(0, 0, r * 0.13, 0, 7);
    cx.fillStyle = '#060918';
    cx.fill();
  }
  if (v.t === 'P' && !SP) {
    cx.restore();
    cx.save();
    cx.translate(v.x, v.y);
    const pu = 1 + Math.sin(t * 3) * 0.06;
    cx.strokeStyle = c;
    cx.lineWidth = 2.2;
    cx.lineCap = 'round';
    cx.lineJoin = 'round';
    cx.shadowColor = c;
    cx.shadowBlur = 12;
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k - 2) * 0.45 + Math.sin(t * 2 + k) * 0.05;
      cx.beginPath();
      cx.moveTo(0, 14);
      cx.quadraticCurveTo(Math.cos(a) * 10, 14 + Math.sin(a) * 14, Math.cos(a) * 24 * pu, 10 + Math.sin(a) * 24 * pu);
      cx.stroke();
      cx.beginPath();
      cx.ellipse(Math.cos(a) * 24 * pu, 10 + Math.sin(a) * 24 * pu, 6, 3, a, 0, 7);
      cx.fillStyle = c + '55';
      cx.fill();
      cx.stroke();
    }
    cx.beginPath();
    cx.arc(0, -6, 8 * pu, 0, 7);
    cx.fillStyle = c + '66';
    cx.fill();
    cx.stroke();
    cx.fillStyle = '#fff';
    cx.fillRect(-1.5, -11, 3, 10);
    cx.fillRect(-5, -7.5, 10, 3);
    cx.shadowBlur = 0;
    cx.beginPath();
    cx.moveTo(-12, 16);
    cx.lineTo(12, 16);
    cx.stroke();
    cx.font = '700 11px "Chakra Petch",sans-serif';
    cx.textAlign = 'center';
    cx.fillStyle = c;
    cx.fillText('Planta curativa', 0, 32);
  }
  if (!SP && v.t !== 'J' && v.t !== 'h' && v.t !== 'P') {
    cx.fillStyle = '#fff';
    cx.beginPath();
    cx.arc(-r * 0.25, -r * 0.15, 2.4, 0, 7);
    cx.arc(r * 0.25, -r * 0.15, 2.4, 0, 7);
    cx.fill();
  }
  cx.restore();
  cx.save();
  cx.translate(0, -alto);
  escudoEscarcha(v, t);
  const bw = D.boss ? 120 : Math.max(28, r * 2);
  cx.fillStyle = '#24305e';
  cx.fillRect(v.x - bw / 2, v.y - r - 12, bw, 4);
  cx.fillStyle = D.plant ? '#4ade80' : D.boss ? '#ff7a1a' : '#ff5a5f';
  cx.fillRect(v.x - bw / 2, v.y - r - 12, (bw * v.hp) / 100, 4);
  if (v.st) {
    cx.fillStyle = '#ffd166';
    for (let k = 0; k < 3; k++) {
      const a = t * 6 + k * 2.1;
      cx.fillRect(v.x + Math.cos(a) * r * 0.6 - 2, v.y - r - 20 + Math.sin(a) * 3 - 2, 4, 4);
    }
  }
  if (v.sl) {
    cx.strokeStyle = '#60a5fa88';
    cx.lineWidth = 2;
    cx.beginPath();
    cx.arc(v.x, v.y, r + 6, 0, 7);
    cx.stroke();
  }
  cx.restore();
}
