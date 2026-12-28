import { prof } from '../../datos/perfil-repositorio.js';
import { $ } from '../comun/dom.js';
import { llenarPantalla } from '../comun/pantalla-completa.js';
import { tactil } from '../comun/tactil.js';
import { drawHeroSpr } from '../graficos/heroes-sprites.js';
import { abrirControles } from './controles/vista.js';
import { ofrecerTutorial } from '../tutorial/tutorial.js';
import { stars } from '../partida/estado.js';
import { H2, W, cx } from '../partida/lienzo.js';
import { sfx } from '../sonido/efectos.js';
import { audioOn } from '../sonido/musica.js';

export let TITLE = 1;
export function titleImg() {
  const F = {
    E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
    S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
    C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
    U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
    A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
    D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
    R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
    O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
    N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
    5: ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
    ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  };
  const txt = 'ESCUADRON 5',
    cw = 6,
    W0 = txt.length * cw + 3,
    H0 = 12,
    c = document.createElement('canvas');
  c.width = W0;
  c.height = H0;
  const q = c.getContext('2d');
  for (const pass of [0, 1])
    [...txt].forEach((ch, i) => {
      const g = F[ch];
      const five = ch === '5';
      for (let y = 0; y < 7; y++)
        for (let x = 0; x < 5; x++)
          if (g[y][x] === '1') {
            const px = 1 + i * cw + x,
              py = 3 + y;
            if (!pass) continue;
            q.fillStyle = five
              ? y < 3
                ? '#ffd166'
                : y < 5
                  ? '#ff9f43'
                  : '#ff7a1a'
              : y < 2
                ? '#ffffff'
                : y < 5
                  ? '#e8ecff'
                  : '#a3acd6';
            q.fillRect(px, py, 1, 1);
          }
    });
  // tilde de la O
  const io = txt.indexOf('O');
  q.fillStyle = '#e8ecff';
  q.fillRect(1 + io * cw + 3, 0, 1, 1);
  q.fillRect(1 + io * cw + 2, 1, 1, 1);
  const big = document.createElement('canvas');
  big.width = W0 + 2;
  big.height = H0 + 2;
  const b = big.getContext('2d');
  b.fillStyle = '#1a1020';
  for (const [dx, dy] of [
    [0, 1],
    [2, 1],
    [1, 0],
    [1, 2],
  ])
    b.drawImage(c, dx, dy);
  b.globalCompositeOperation = 'source-in';
  b.fillRect(0, 0, big.width, big.height);
  b.globalCompositeOperation = 'source-over';
  b.drawImage(c, 1, 1);
  return big.toDataURL();
}
export function closeTitle() {
  if (!TITLE) return;
  audioOn();
  if (tactil()) llenarPantalla();
  TITLE = 0;
  $('title').style.display = 'none';
  $('menu').style.display = '';
  sfx('lvl');
  setTimeout(() => (prof.ctl || tactil() ? ofrecerTutorial() : abrirControles(true)), 250);
}
export function drawTitleBg(t) {
  cx.fillStyle = '#060918';
  cx.fillRect(0, 0, W, H2);
  for (const s of stars) {
    cx.globalAlpha = 0.3 + s.z * 0.6;
    cx.fillStyle = '#dfe6ff';
    cx.fillRect((((s.x * W - t * 14 * s.z) % W) + W) % W, s.y * H2, Math.ceil(s.z * 2), Math.ceil(s.z * 2));
  }
  cx.globalAlpha = 1;
  const gy = H2 * 0.92;
  cx.fillStyle = '#120c1e';
  cx.fillRect(0, gy, W, H2 - gy);
  cx.fillStyle = '#2a1d3a';
  for (let x = ((((-t * 60) % 32) + 32) % 32) - 32; x < W; x += 32) {
    cx.fillRect(Math.round(x), gy, 16, 6);
  }
  cx.fillStyle = '#3b2a52';
  cx.fillRect(0, gy, W, 3);
  const ids = ['luchador', 'kael', 'tanque', 'gorrak', 'soporte', 'tempo', 'tirador', 'sable', 'mago', 'voltra'],
    sc = Math.min(1.1, W / 1100),
    sp = Math.min(118, W / 11);
  ids.forEach((id, k) => {
    const x = W / 2 + (k - 4.5) * sp,
      y = gy - 60 * sc * 0.85;
    cx.save();
    cx.translate(Math.round(x), Math.round(y));
    cx.scale(sc * 0.85, sc * 0.85);
    cx.fillStyle = '#00000066';
    cx.beginPath();
    cx.ellipse(0, 64, 30, 8, 0, 0, 7);
    cx.fill();
    drawHeroSpr(id, { sw: Math.sin(t * 8 + k * 0.7), bob: Math.abs(Math.cos(t * 8 + k * 0.7)) * 4 });
    cx.restore();
  });
  const fl = (t * 1.2) % 1;
  const gg = cx.createRadialGradient(W / 2, H2 * 0.25, 0, W / 2, H2 * 0.25, Math.max(W, H2) * 0.55);
  gg.addColorStop(0, `rgba(255,122,26,${0.16 + 0.04 * Math.sin(t * 2)})`);
  gg.addColorStop(1, 'rgba(255,122,26,0)');
  cx.fillStyle = gg;
  cx.fillRect(0, 0, W, H2);
}
export function setTITLE(v) {
  return (TITLE = v);
}
// Portada: START, Enter o Espacio.
export function iniciarTitulo() {
  try {
    $('titleImg').src = titleImg();
  } catch (e) {}
  $('startGame').onclick = closeTitle;
  addEventListener('keydown', (e) => {
    if (TITLE && (e.code === 'Enter' || e.code === 'Space')) {
      e.preventDefault();
      closeTitle();
    }
  });
}
