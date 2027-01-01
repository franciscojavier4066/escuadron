import { METEORITOS } from '../../dominio/mundos/meteoritos.js';
import { ESTRUCTURA } from '../../dominio/mundos/vigilia/defensa.js';
import { leerVigilia } from '../../dominio/partida/vigilia/leer.js';
import { campamentoImg, ruinaImg, torreImg } from '../graficos/vigilia-sprites.js';
import { G, L, MV, lejosDelOjo } from '../partida/estado.js';
import { cx } from '../partida/lienzo.js';
import { enPantalla, puntoEnOrilla } from './orilla.js';

// El campamento, las torres, sus disparos y las flechas del borde del Bastión de la Vigilia. Todo sale de `G.vg`.
const PIXEL = 4,
  COL = { bien: '#4ade80', media: '#facc15', poca: '#ff5a5f', obra: '#7dd3fc', ataque: '#ff3b5c' };
const colorDe = (vida) => (vida > 60 ? COL.bien : vida > 30 ? COL.media : COL.poca);
const defensa = () => (G ? leerVigilia(G.vg) : null);

function barra(e, y) {
  const ancho = e.campamento ? 170 : 96,
    parte = (e.caida ? e.obra : e.vida) / 100;
  cx.fillStyle = '#060918cc';
  cx.fillRect(e.x - ancho / 2 - 2, y - 2, ancho + 4, 14);
  cx.fillStyle = e.caida ? COL.obra : colorDe(e.vida);
  cx.fillRect(e.x - ancho / 2, y, ancho * parte, 10);
  cx.font = '700 13px "Chakra Petch",sans-serif';
  cx.textAlign = 'center';
  cx.lineWidth = 4;
  cx.strokeStyle = '#060918';
  cx.fillStyle = e.caida ? '#fca5a5' : '#e8ecff';
  const texto = e.caida ? `${e.n}: caída` : e.n;
  cx.strokeText(texto, e.x, y - 8);
  cx.fillText(texto, e.x, y - 8);
}
// Donde hay que pararse para repararla o levantarla.
function zonaDeReparar(e, t) {
  if (e.vida >= 100 && !e.caida) return;
  if (!e.repara && (!L || Math.hypot(L.x - e.x, L.y - e.y) > 420)) return;
  cx.strokeStyle = e.repara ? COL.bien : '#ffffff66';
  cx.lineWidth = e.repara ? 4 : 2;
  cx.setLineDash([12, 10]);
  cx.lineDashOffset = -t * 30;
  cx.beginPath();
  cx.arc(e.x, e.y, ESTRUCTURA.reparar.cerca, 0, 7);
  cx.stroke();
  cx.setLineDash([]);
  cx.font = '600 13px Inter,sans-serif';
  cx.textAlign = 'center';
  cx.fillStyle = e.repara ? '#bbf7d0' : '#e8ecffaa';
  cx.fillText(e.repara ? 'Reparando…' : e.caida ? 'Quédate aquí para levantarla' : 'Quédate aquí para reparar', e.x, e.y + 195);
}
export function dibujarEstructuras(t) {
  const V = defensa();
  if (!V) return;
  cx.save();
  cx.imageSmoothingEnabled = false;
  for (const e of V.estructuras) {
    const f = Math.floor(t * 4 + e.i) % 2,
      im = e.campamento ? campamentoImg(f) : e.caida ? ruinaImg() : torreImg(f),
      w = im.width * PIXEL,
      temblor = e.atacada ? Math.sin(t * 50) * 3 : 0;
    cx.fillStyle = '#00000055';
    cx.beginPath();
    cx.ellipse(e.x, e.y + e.r * 0.75, e.r * 1.2, e.r * 0.45, 0, 0, 7);
    cx.fill();
    cx.drawImage(im, e.x - w / 2 + temblor, e.y + e.r - w, w, w);
    if (e.atacada) {
      cx.strokeStyle = COL.ataque;
      cx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 14);
      cx.lineWidth = 4;
      cx.beginPath();
      cx.arc(e.x, e.y, e.r + 14, 0, 7);
      cx.stroke();
      cx.globalAlpha = 1;
    }
    zonaDeReparar(e, t);
    barra(e, e.y + e.r - w - 18);
  }
  cx.restore();
}
// El rayo de cada torre hacia el monstruo al que le dispara.
export function dibujarDisparosTorres(t) {
  const V = defensa();
  if (!V) return;
  cx.save();
  cx.lineCap = 'round';
  for (const e of V.estructuras) {
    const m = e.tiro && MV.get(e.tiro);
    if (!m) continue;
    const y = e.y + e.r - 40 * PIXEL + 14;
    for (const [ancho, color] of [
      [7, '#f59e0b66'],
      [3, '#fff3b0'],
    ]) {
      cx.lineWidth = ancho + Math.sin(t * 40);
      cx.strokeStyle = color;
      cx.beginPath();
      cx.moveTo(e.x, y);
      cx.lineTo(m.x, m.y);
      cx.stroke();
    }
  }
  cx.restore();
}
function flecha({ x, y, a }, col, signo, texto, t) {
  const pulso = 1 + 0.12 * Math.sin(t * 8);
  cx.save();
  cx.translate(x, y);
  cx.fillStyle = '#0d1330e6';
  cx.strokeStyle = col;
  cx.lineWidth = 3;
  cx.beginPath();
  cx.arc(0, 0, 19, 0, 7);
  cx.fill();
  cx.stroke();
  cx.fillStyle = col;
  cx.font = '700 20px "Chakra Petch",sans-serif';
  cx.textAlign = 'center';
  cx.fillText(signo, 0, 7);
  cx.save();
  cx.rotate(a);
  cx.scale(pulso, pulso);
  cx.beginPath();
  cx.moveTo(38, 0);
  cx.lineTo(23, -11);
  cx.lineTo(23, 11);
  cx.closePath();
  cx.fill();
  cx.restore();
  cx.font = '700 12px "Chakra Petch",sans-serif';
  cx.textAlign = Math.cos(a) > 0.5 ? 'right' : Math.cos(a) < -0.5 ? 'left' : 'center';
  cx.lineWidth = 4;
  cx.strokeStyle = '#060918';
  const tx = Math.cos(a) > 0.5 ? 18 : Math.cos(a) < -0.5 ? -18 : 0,
    ty = Math.sin(a) > 0.5 ? -28 : 36;
  cx.strokeText(texto, tx, ty);
  cx.fillText(texto, tx, ty);
  cx.restore();
}
const metros = (p) => Math.round(lejosDelOjo(p.x, p.y) / 20) + ' m';
const SEPARADAS = 58;
// Las que quedarían encimadas se recorren hacia abajo.
function separar(p, puestas) {
  const q = { ...p };
  while (puestas.some((o) => Math.hypot(o.x - q.x, o.y - q.y) < SEPARADAS) && q.y < p.y + SEPARADAS * 5) q.y += SEPARADAS;
  puestas.push(q);
  return q;
}
// En el borde de la pantalla: un meteorito por flecha, con el color de su tipo, y las estructuras bajo ataque que no se ven.
export function dibujarFlechasVigilia(t) {
  const V = defensa();
  if (!V || !L || V.fin) return;
  const puestas = [];
  for (const e of V.estructuras)
    if (e.atacada && !enPantalla(e.x, e.y)) flecha(separar(puntoEnOrilla(e.x, e.y), puestas), COL.ataque, '!', e.n, t);
  for (const m of V.meteoritos)
    if (!enPantalla(m.x, m.y))
      flecha(separar(puntoEnOrilla(m.x, m.y), puestas), m.col, '☄', `${METEORITOS[m.tipo].art} · ${metros(m)}`, t);
}
export function dibujarVigiliaMinimapa(mx, my, s, t) {
  const V = defensa();
  if (!V) return;
  for (const e of V.estructuras) {
    const r = e.campamento ? 5 : 3.5,
      x = mx + e.x * s,
      y = my + e.y * s;
    cx.fillStyle = e.caida ? '#64748b' : colorDe(e.vida);
    cx.fillRect(x - r, y - r, r * 2, r * 2);
    cx.strokeStyle = e.atacada && Math.sin(t * 14) > 0 ? COL.ataque : '#060918';
    cx.lineWidth = e.atacada ? 2 : 1;
    cx.strokeRect(x - r - 0.5, y - r - 0.5, r * 2 + 1, r * 2 + 1);
  }
  // Por dónde viene la oleada que sigue.
  if (!V.descanso || Math.sin(t * 6) < -0.3) return;
  const c = V.estructuras[0];
  cx.fillStyle = COL.ataque;
  for (const f of V.flancos) {
    const a = { este: 0, sur: Math.PI / 2, oeste: Math.PI, norte: -Math.PI / 2 }[f];
    cx.save();
    cx.translate(mx + c.x * s + Math.cos(a) * 62, my + c.y * s + Math.sin(a) * 62);
    cx.rotate(a + Math.PI);
    cx.beginPath();
    cx.moveTo(9, 0);
    cx.lineTo(-5, -7);
    cx.lineTo(-5, 7);
    cx.fill();
    cx.restore();
  }
}
