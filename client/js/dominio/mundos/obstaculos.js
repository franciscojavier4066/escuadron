import { WW } from '../comun/constantes.js';
import { WH, inicioDelMapa, mapOf } from './mapa.js';

// Preguntas sobre las rocas del mapa. No mueven nada: solo responden.
const SOLIDO = 0.97;

// ¿Un cuerpo de radio `rad` en (x, y) toca alguna roca?
export const tocaRoca = (x, y, rad, mid) => mapOf(mid).some((b) => Math.hypot(b.x - x, b.y - y) < b.r * SOLIDO + rad);

// ¿Hay una roca entre los dos puntos? (los proyectiles chocan contra ella)
export function tapado(x0, y0, x1, y1, mid) {
  const dx = x1 - x0,
    dy = y1 - y0,
    l2 = dx * dx + dy * dy || 1;
  return mapOf(mid).some((b) => {
    const u = Math.max(0, Math.min(1, ((b.x - x0) * dx + (b.y - y0) * dy) / l2));
    return Math.hypot(x0 + dx * u - b.x, y0 + dy * u - b.y) < b.r * SOLIDO;
  });
}

// Cuánto avanza un disparo desde (x, y) hacia `a` antes de chocar con una roca, hasta `max`.
export function hastaRoca(x, y, a, max, mid) {
  const c = Math.cos(a),
    s = Math.sin(a);
  return mapOf(mid).reduce((largo, b) => {
    const u = (b.x - x) * c + (b.y - y) * s,
      v = (b.y - y) * c - (b.x - x) * s,
      r = b.r * SOLIDO;
    if (u <= 0 || Math.abs(v) >= r) return largo;
    return Math.min(largo, Math.max(0, u - Math.sqrt(r * r - v * v)));
  }, max);
}

// Dónde puede estar parado un héroe. Los huecos encerrados entre rocas no cuentan.
const CEL = 20,
  HEROE = 16;
let ALC = { mid: null, ok: null, co: 0, fi: 0 };
function calcularAlcance(mid) {
  const co = Math.ceil(WW / CEL),
    fi = Math.ceil(WH / CEL),
    tapa = new Array(co * fi).fill(0),
    ok = new Array(co * fi).fill(0);
  for (const b of mapOf(mid)) {
    const m = b.r * SOLIDO + HEROE;
    for (let j = Math.max(0, Math.floor((b.y - m) / CEL)); j <= Math.min(fi - 1, Math.floor((b.y + m) / CEL)); j++)
      for (let i = Math.max(0, Math.floor((b.x - m) / CEL)); i <= Math.min(co - 1, Math.floor((b.x + m) / CEL)); i++)
        if (Math.hypot((i + 0.5) * CEL - b.x, (j + 0.5) * CEL - b.y) < m) tapa[j * co + i] = 1;
  }
  const desde = inicioDelMapa(),
    inicio = Math.floor(desde.y / CEL) * co + Math.floor(desde.x / CEL),
    cola = [inicio];
  ok[inicio] = 1;
  while (cola.length) {
    const c = cola.pop(),
      i = c % co;
    for (const n of [i > 0 ? c - 1 : -1, i < co - 1 ? c + 1 : -1, c - co, c + co])
      if (n >= 0 && n < ok.length && !ok[n] && !tapa[n]) {
        ok[n] = 1;
        cola.push(n);
      }
  }
  ALC = { mid, ok, co, fi };
}
export function alcanzable(x, y, mid) {
  if (ALC.mid !== mid || ALC.fi !== Math.ceil(WH / CEL)) calcularAlcance(mid);
  const i = Math.floor(x / CEL),
    j = Math.floor(y / CEL);
  return i >= 0 && j >= 0 && i < ALC.co && j < ALC.fi && ALC.ok[j * ALC.co + i] === 1;
}
