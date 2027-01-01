import { WW } from '../../dominio/comun/constantes.js';
import { rnd } from '../../dominio/comun/util.js';
import { centroArena } from '../../dominio/mundos/terreno/arena.js';
import { zonasLisas } from '../../dominio/mundos/terreno/lisas.js';
import { LOSA, esFragil, franjas, losaEn, lugarLosa } from '../../dominio/mundos/terreno/losas.js';
import { FOGATA, enFogata, fogatas, vientoEn } from '../../dominio/mundos/terreno/viento.js';
import { CURM, WH } from '../../dominio/mundos/mapa.js';
import { fogataImg, lisaImg, losaImg } from '../graficos/terreno-suelo.js';
import { fueraDelCirculo, tapaTodo } from './fuera-del-circulo.js';
import { G, L, PART, camX, camY, ojo } from '../partida/estado.js';
import { H2, W, cx } from '../partida/lienzo.js';

// Los peligros del suelo y del aire. Los avisos van en rojo o naranja para que resalten sobre el hielo.
const PIXEL = 4,
  ALERTA = '#ff4d2e',
  // Lo que hay fuera del círculo de una arena: [fondo, lo que arrastra el viento]
  CLIMA = {
    nieve: ['#071226b8', '#dbeafe'],
    esporas: ['#16200cc4', '#bef264'],
    rayos: ['#0c0a1ecc', '#fde047'],
    vacio: ['#05020dd9', '#c084fc'],
  };
const seVe = (x, y, r) => x + r > camX && x - r < camX + W && y + r > camY && y - r < camY + H2;
const pintar = (im, x, y) =>
  cx.drawImage(
    im,
    Math.round(x - (im.width * PIXEL) / 2),
    Math.round(y - (im.height * PIXEL) / 2),
    im.width * PIXEL,
    im.height * PIXEL,
  );

function losas(t) {
  const estado = new Map((G.ls || []).map((l) => [l[0], l])),
    m = LOSA.lado / 2;
  for (const y0 of franjas()) {
    if (y0 + LOSA.lado * LOSA.filas < camY || y0 > camY + H2) continue;
    for (let fila = 0; fila < LOSA.filas; fila++)
      for (let x = Math.max(m, Math.floor(camX / LOSA.lado) * LOSA.lado + m); x < Math.min(WW, camX + W + m); x += LOSA.lado) {
        const i = losaEn(x, y0 + (fila + 0.5) * LOSA.lado),
          c = lugarLosa(i),
          l = estado.get(i);
        pintar(
          losaImg(
            l?.[1] ? CURM.losas.hueco : esFragil(G.mid, i) ? 'fragil' : 'firme',
            l?.[1] ? Math.floor(t * 3) % 2 : 0,
            CURM.losas.hueco,
          ),
          c.x,
          c.y,
        );
        if (!l) continue;
        const queda = l[2] / 10;
        if (l[1]) {
          // Rota: borde rojo que se va cerrando.
          cx.strokeStyle = ALERTA;
          cx.lineWidth = 4;
          cx.globalAlpha = queda < 1.2 ? 0.35 : 0.9;
          cx.strokeRect(c.x - m + 4, c.y - m + 4, LOSA.lado - 8, LOSA.lado - 8);
        } else {
          const k = 1 - queda / CURM.losas.aguanta;
          cx.globalAlpha = 0.2 + 0.4 * k + 0.12 * Math.sin(t * 24);
          cx.fillStyle = ALERTA;
          cx.fillRect(c.x - (m - 6) * k, c.y - (m - 6) * k, (LOSA.lado - 12) * k, (LOSA.lado - 12) * k);
          cx.globalAlpha = 1;
          cx.strokeStyle = '#ffb020';
          cx.lineWidth = 4;
          const v = Math.sin(t * 40) * 1.5;
          cx.strokeRect(c.x - m + 5 + v, c.y - m + 5, LOSA.lado - 10, LOSA.lado - 10);
        }
        cx.globalAlpha = 1;
      }
  }
}
function fogata(f, t) {
  cx.globalAlpha = 0.1 + 0.03 * Math.sin(t * 3 + f.x);
  cx.fillStyle = '#ffb454';
  cx.beginPath();
  cx.arc(f.x, f.y, FOGATA.radio, 0, 7);
  cx.fill();
  cx.globalAlpha = 0.7;
  cx.strokeStyle = '#ffb454';
  cx.lineWidth = 3;
  cx.setLineDash([12, 12]);
  cx.stroke();
  cx.setLineDash([]);
  cx.globalAlpha = 1;
  pintar(fogataImg(Math.floor(t * 6) % 2), f.x, f.y - 14);
  if (Math.random() < 0.3)
    PART.push({ x: f.x + rnd(-14, 14), y: f.y - 20, vx: 0, vy: -rnd(30, 70), t: 0.8, m: 0.8, c: '#ffd9a0', s: 5 });
}
function charcos() {
  for (const [x, y, r, queda] of G.hz || []) {
    if (!seVe(x, y, r)) continue;
    cx.globalAlpha = Math.min(1, queda / 8) * 0.8;
    cx.fillStyle = '#bfe9ff';
    cx.beginPath();
    cx.ellipse(x, y, r, r * 0.8, 0, 0, 7);
    cx.fill();
    cx.strokeStyle = '#1d4ed8';
    cx.lineWidth = 4;
    cx.stroke();
    cx.fillStyle = '#ffffff';
    cx.fillRect(x - r * 0.5, y - r * 0.35, r * 0.5, 4);
    cx.fillRect(x + r * 0.05, y + r * 0.2, r * 0.4, 4);
  }
  cx.globalAlpha = 1;
}
// Debajo de rocas, héroes y monstruos.
export function dibujarSueloTerreno(t) {
  if (!G) return;
  cx.save();
  cx.imageSmoothingEnabled = false;
  for (const z of zonasLisas(G.mid)) if (seVe(z.x, z.y, z.rx)) pintar(lisaImg(z), z.x, z.y);
  if (CURM.losas) losas(t);
  for (const f of fogatas(G.mid)) if (seVe(f.x, f.y, FOGATA.radio)) fogata(f, t);
  charcos();
  cx.restore();
}
const TEMBLOR = 8; // lo que puede moverse la imagen al temblar la pantalla
// La tormenta de afuera del círculo, solo donde se ve.
function clima(c, r, t) {
  const x0 = Math.max(0, camX - TEMBLOR),
    y0 = Math.max(0, camY - TEMBLOR),
    x1 = Math.min(WW, camX + W + TEMBLOR),
    y1 = Math.min(WH, camY + H2 + TEMBLOR);
  if (tapaTodo(c, r, x0, y0, x1 - x0, y1 - y0)) return;
  const [fondo, soplo] = CLIMA[CURM.arena.clima];
  cx.fillStyle = fondo;
  cx.beginPath();
  cx.rect(x0, y0, x1 - x0, y1 - y0);
  cx.arc(c.x, c.y, r, 0, Math.PI * 2, true);
  cx.fill('evenodd');
  cx.fillStyle = soplo;
  for (let k = 0; k < 130; k++) {
    const x = (((k * 397 + t * 520) % WW) + WW) % WW,
      y = (k * 211 + t * 160 + Math.sin(t + k) * 40) % WH,
      largo = Math.min(14 + (k % 4) * 6, WW - x);
    if (x > x1 || x + largo < x0 || y > y1 || y + 4 < y0) continue;
    cx.globalAlpha = 0.35 + (k % 3) * 0.2;
    for (const [desde, l] of fueraDelCirculo(x, largo, y + 2, c, r)) cx.fillRect(desde, y, l, 4);
  }
}
// El círculo de una arena: afuera sopla la tormenta.
export function dibujarTormenta(t) {
  if (!G?.cam) return;
  const c = centroArena(),
    r = G.cam[2];
  clima(c, r, t);
  cx.strokeStyle = ALERTA;
  cx.lineWidth = 6;
  cx.globalAlpha = 0.75 + 0.25 * Math.sin(t * 5);
  cx.beginPath();
  cx.arc(c.x, c.y, r, 0, 7);
  cx.stroke();
  cx.globalAlpha = 1;
}
export function dibujarTormentaMinimapa(mx, my, s) {
  if (!G.cam) return;
  const c = centroArena();
  cx.strokeStyle = ALERTA;
  cx.lineWidth = 2;
  cx.beginPath();
  cx.arc(mx + c.x * s, my + c.y * s, G.cam[2] * s, 0, 7);
  cx.save();
  cx.beginPath();
  cx.rect(mx, my, WW * s, WH * s);
  cx.clip();
  cx.beginPath();
  cx.arc(mx + c.x * s, my + c.y * s, G.cam[2] * s, 0, 7);
  cx.stroke();
  cx.restore();
}
// La ventisca va sobre toda la pantalla: nieve en la dirección del viento y poca vista lejos del héroe.
let fuerza = 0;
// Viento eléctrico: no tapa la vista, solo rayas amarillas en la dirección en que empuja.
function rafagaElectrica(V, t) {
  cx.save();
  cx.lineWidth = 3;
  for (const [color, desde] of [
    ['#fde047', 0],
    ['#e0f2fe', 1],
  ]) {
    cx.strokeStyle = color;
    cx.globalAlpha = fuerza * 0.65;
    cx.beginPath();
    for (let k = desde; k < 70; k += 2) {
      const v = 700 + (k % 5) * 140,
        px = (((k * 173 + V.dx * v * t) % W) + W) % W,
        py = (((k * 311 + V.dy * v * t) % H2) + H2) % H2,
        l = 34 + (k % 4) * 12;
      cx.moveTo(px, py);
      cx.lineTo(px - V.dx * l * 0.5 - V.dy * 7, py - V.dy * l * 0.5 + V.dx * 7);
      cx.lineTo(px - V.dx * l, py - V.dy * l);
    }
    cx.stroke();
  }
  cx.restore();
}
export function dibujarViento(t, dt) {
  const V = G && L && !G.ex ? vientoEn(G.mid, G.ht2) : null,
    abrigo = V && enFogata(G.mid, ojo.x, ojo.y);
  fuerza += ((V?.activa ? 1 : 0) - fuerza) * Math.min(1, dt * 3);
  if (!V || fuerza < 0.02 || !(CURM.viento.vista || CURM.viento.electrico)) return;
  if (CURM.viento.electrico) return rafagaElectrica(V, t);
  const x = ojo.x - camX,
    y = ojo.y - camY,
    vista = CURM.viento.vista * (abrigo ? 1.35 : 1),
    g = cx.createRadialGradient(x, y, vista * 0.45, x, y, vista * 1.7);
  g.addColorStop(0, 'rgba(190,215,240,0)');
  g.addColorStop(1, 'rgba(170,198,228,.86)');
  cx.save();
  cx.globalAlpha = fuerza;
  cx.fillStyle = g;
  cx.fillRect(0, 0, W, H2);
  cx.strokeStyle = '#ffffff';
  cx.lineWidth = 3;
  cx.globalAlpha = fuerza * 0.7;
  cx.beginPath();
  for (let k = 0; k < 90; k++) {
    const v = 620 + (k % 5) * 130,
      px = (((k * 173 + V.dx * v * t) % W) + W) % W,
      py = (((k * 311 + V.dy * v * t) % H2) + H2) % H2,
      l = 16 + (k % 4) * 9;
    cx.moveTo(px, py);
    cx.lineTo(px - V.dx * l, py - V.dy * l);
  }
  cx.stroke();
  cx.restore();
}
