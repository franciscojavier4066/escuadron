import { rnd } from '../../dominio/comun/util.js';
import { CURM } from '../../dominio/mundos/mapa.js';
import { anilloEn } from '../../dominio/mundos/terreno/anillos.js';
import { centroArena } from '../../dominio/mundos/terreno/arena.js';
import { FISURA, tironEn } from '../../dominio/mundos/terreno/fisuras.js';
import { grietas } from '../../dominio/mundos/terreno/grietas.js';
import { G, MV, PART, camX, camY } from '../partida/estado.js';
import { horaPareja } from '../partida/reloj.js';
import { H2, W, cx } from '../partida/lienzo.js';

// Los peligros de la Grieta del Vacío: grietas, fisuras que jalan, zonas de vacío y anillos de proyectiles.
// El suelo es morado oscuro: lo que hiere va con borde blanco o rosa vivo para que se distinga.
const BORDE = '#fdf4ff',
  LUZ = '#f0abfc',
  NADA = '#05020d';
const visible = (x, y, r) => x + r > camX && x - r < camX + W && y + r > camY && y - r < camY + H2;

function grieta(g, t) {
  if (!g.some((p) => visible(p.x, p.y, 60))) return;
  cx.beginPath();
  g.forEach((p, i) => (i ? cx.lineTo(p.x, p.y) : cx.moveTo(p.x, p.y)));
  cx.lineJoin = 'miter';
  for (const [ancho, color] of [
    [34, BORDE],
    [27, '#c026d3'],
    [17, NADA],
  ]) {
    cx.lineWidth = ancho;
    cx.strokeStyle = color;
    cx.stroke();
  }
  cx.lineWidth = 4;
  cx.strokeStyle = LUZ;
  cx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 4 + g[0].x);
  cx.stroke();
  cx.globalAlpha = 1;
  if (Math.random() < 0.12) {
    const p = g[Math.floor(Math.random() * g.length)];
    PART.push({ x: p.x + rnd(-10, 10), y: p.y, vx: 0, vy: -rnd(40, 90), t: 0.8, m: 0.8, c: LUZ, s: 4 });
  }
}
// El círculo se cierra hacia el centro justo antes de cada tirón.
function fisura(v, t, carga) {
  if (!visible(v.x, v.y, FISURA.radio)) return;
  cx.strokeStyle = LUZ;
  cx.lineWidth = 3;
  cx.setLineDash([12, 12]);
  cx.lineDashOffset = t * 40;
  cx.globalAlpha = 0.6;
  cx.beginPath();
  cx.arc(v.x, v.y, FISURA.radio, 0, 7);
  cx.stroke();
  cx.setLineDash([]);
  if (carga) {
    cx.globalAlpha = 0.9;
    cx.strokeStyle = BORDE;
    cx.lineWidth = 5;
    cx.beginPath();
    cx.arc(v.x, v.y, FISURA.radio * (1 - carga * 0.85), 0, 7);
    cx.stroke();
  }
  cx.globalAlpha = 1;
}
function zonaVacia([x, y, r, quedan], t) {
  if (!visible(x, y, r)) return;
  cx.globalAlpha = Math.min(1, quedan / 10);
  cx.fillStyle = NADA;
  cx.strokeStyle = LUZ;
  cx.lineWidth = 5;
  cx.beginPath();
  cx.arc(x, y, r, 0, 7);
  cx.fill();
  cx.stroke();
  cx.lineWidth = 3;
  cx.strokeStyle = '#7c3aed';
  for (const k of [0, 1, 2]) {
    cx.beginPath();
    cx.arc(x, y, r * (0.3 + k * 0.22), t * 3 + k * 2, t * 3 + k * 2 + 2.4);
    cx.stroke();
  }
  cx.globalAlpha = 1;
}
function avisoAnillo(carga, t) {
  const c = centroArena();
  cx.strokeStyle = Math.sin(t * 30) > 0 ? BORDE : LUZ;
  cx.lineWidth = 6 + carga * 12;
  cx.globalAlpha = 0.35 + carga * 0.5;
  cx.beginPath();
  cx.arc(c.x, c.y, G.cam[2] - 30, 0, 7);
  cx.stroke();
  cx.globalAlpha = 1;
}
// Debajo de héroes y monstruos.
export function dibujarSueloVacio(t) {
  const hora = horaPareja(t);
  cx.save();
  for (const g of grietas(G.mid)) grieta(g, t);
  for (const v of G.vz || []) zonaVacia(v, t);
  if (CURM.fisuras) for (const v of MV.values()) if (v.t === 'Vg') fisura(v, t, tironEn(hora).carga);
  const A = anilloEn(hora);
  if (A?.carga && G.cam && !G.cam[3] && !G.ex) avisoAnillo(A.carga, t);
  cx.restore();
}
// Proyectil de daño verdadero: rombo oscuro con borde blanco.
export function dibujarProyectilVacio([x, y, , , , ang], t) {
  cx.save();
  cx.translate(x, y);
  cx.rotate(ang / 100 + Math.sin(t * 10) * 0.2);
  for (const [color, m] of [
    [BORDE, 13],
    ['#c026d3', 10],
    [NADA, 5],
  ]) {
    cx.fillStyle = color;
    cx.beginPath();
    cx.moveTo(m, 0);
    cx.lineTo(0, m * 0.75);
    cx.lineTo(-m, 0);
    cx.lineTo(0, -m * 0.75);
    cx.fill();
  }
  cx.restore();
}
