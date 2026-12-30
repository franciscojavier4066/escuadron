import { VUELTA, azar, camino, circulo, en, forma, suave } from './trazos.js';

// Flecha con una estela que se ensancha: crece con cada enemigo que cruza.
function perforante(q, f, { al, u, P, x, y }) {
  const d = f.len * Math.min(1, u * 1.8),
    punta = en(x, y, f.a, d),
    lado = f.a + Math.PI / 2;
  q.globalAlpha = al * 0.6;
  forma(q, [[x, y], en(...punta, lado, f.w * 0.5), en(...punta, lado, -f.w * 0.5)], P[2]);
  q.globalAlpha = al;
  camino(q, [[x, y], punta], P[0], 5);
  if (u > 0.6) return;
  q.globalAlpha = 1;
  forma(q, [en(...punta, f.a, 26), en(...punta, lado, 13), en(...punta, f.a, -8), en(...punta, lado, -13)], '#ffffff');
}
// Bala con su trazo corto y el fogonazo.
function trazadora(q, f, { al, u, P, x, y }) {
  const d = f.len * Math.min(1, u * 2.5),
    punta = en(x, y, f.a, d);
  q.globalAlpha = al;
  camino(q, [en(x, y, f.a, Math.max(0, d - 130)), punta], P[2], 7);
  camino(q, [en(x, y, f.a, Math.max(0, d - 70)), punta], '#ffd166', 4);
  if (u < 0.35) circulo(q, ...en(x, y, f.a, 30), 11, '#ffd166');
}
// Línea finita de puntería antes del disparo.
function mira(q, f, { u, P, x, y }) {
  q.globalAlpha = 0.35 + u * 0.6;
  camino(q, [[x, y], en(x, y, f.a, f.len)], P[2], 3 + u * 3);
}
// Disparo que cruza el mapa.
function ejecucion(q, f, { al, u, P, x, y }) {
  const fin = en(x, y, f.a, f.len);
  q.globalAlpha = al * 0.5;
  camino(q, [[x, y], fin], P[2], f.w * (0.5 + al * 0.7));
  q.globalAlpha = al;
  camino(q, [[x, y], fin], P[1], f.w * 0.5 * al + 3);
  camino(q, [[x, y], fin], '#ffffff', f.w * 0.22 * al + 2);
  for (let k = 1; k < 5; k++) {
    const [cx, cy] = en(x, y, f.a, 60 + k * 90),
      r = (f.w * 0.7 + u * 46) * (1 - k * 0.12);
    camino(q, [en(cx, cy, f.a + Math.PI / 2, r), en(cx, cy, f.a, r * 0.35), en(cx, cy, f.a - Math.PI / 2, r)], P[0], 4);
  }
}
const malla = (q, x, y, r, gira, color, ancho) => {
  for (const v of [1, 0.62, 0.28])
    camino(
      q,
      Array.from({ length: 9 }, (_, k) => en(x, y, (k / 8) * VUELTA + gira, r * v)),
      color,
      ancho,
    );
  for (let k = 0; k < 8; k++) camino(q, [[x, y], en(x, y, (k / 8) * VUELTA + gira, r)], color, ancho);
};
// Trampa en el suelo, esperando.
function trampa(q, f, { u, P, x, y, t }) {
  q.globalAlpha = Math.min(1, u * 40) * (0.65 + 0.25 * Math.sin(t * 5));
  malla(q, x, y, f.r, 0, P[2], 4);
  circulo(q, x, y, 8, '#ff7a1a');
}
// La red se abre y cae sobre todos.
function red(q, f, { al, u, P, x, y }) {
  const r = f.r * suave(u * 5);
  q.globalAlpha = Math.min(1, al * 2);
  malla(q, x, y, r, 0.2, P[3], 8);
  malla(q, x, y, r, 0.2, P[0], 4);
  for (let k = 0; k < 8; k++) circulo(q, ...en(x, y, (k / 8) * VUELTA + 0.2, r), 7, '#e2e8f0');
}
// Haz del cielo.
function orbital(q, f, { al, u, P, x, y }) {
  const w = f.r * 0.34 * Math.min(1, u * 8) * (0.3 + al * 0.7);
  q.globalAlpha = al * 0.55;
  q.fillStyle = P[2];
  q.fillRect(x - w, y - 700, w * 2, 700);
  q.globalAlpha = al;
  q.fillStyle = P[1];
  q.fillRect(x - w * 0.6, y - 700, w * 1.2, 700);
  q.fillStyle = P[0];
  q.fillRect(x - w * 0.25, y - 700, w * 0.5, 700);
  circulo(q, x, y, w * 1.1, P[1]);
  q.globalAlpha = al * 0.4;
  circulo(q, x, y, f.r * suave(u * 3), P[2]);
  q.globalAlpha = al;
  circulo(q, x, y, f.r * suave(u * 3), P[1], 10 * al + 2);
}
// Nube de humo que queda en el área.
function humo(q, f, { u, x, y, t }) {
  const fin = Math.min(1, f.t / 0.6) * Math.min(1, u * 14),
    n = 15;
  for (let k = 0; k < n; k++) {
    const [px, py] = en(x, y, k * 2.4 + t * 0.12, f.r * 0.86 * Math.sqrt((k + 0.5) / n) * suave(u * 10)),
      r = f.r * (0.2 + azar(k) * 0.13) + Math.sin(t * 1.7 + k) * 4;
    q.globalAlpha = 0.5 * fin;
    circulo(q, px, py + 4, r, '#334155');
    q.globalAlpha = 0.55 * fin;
    circulo(q, px - r * 0.2, py - r * 0.25, r * 0.68, k % 3 ? '#64748b' : '#94a3b8');
  }
}
// Mina que parpadea antes de estallar.
function mina(q, f, { u, x, y }) {
  q.globalAlpha = 1;
  circulo(q, x, y, 15, '#1a1020');
  circulo(q, x, y, 12, '#475569');
  circulo(q, x, y - 2, 6, Math.sin(u * u * 40) > 0 ? '#ff3b5c' : '#7f1d1d');
}
// Gancho y cable que tiran del héroe hacia atrás.
function gancho(q, f, { al, P, x, y }) {
  q.globalAlpha = Math.min(1, al * 2);
  camino(
    q,
    [
      [x, y],
      [f.x1, f.y1],
    ],
    '#1a1020',
    7,
  );
  camino(
    q,
    [
      [x, y],
      [f.x1, f.y1],
    ],
    P[1],
    3,
  );
  const a = Math.atan2(f.y1 - y, f.x1 - x);
  for (const s of [-2.4, 2.4]) camino(q, [[f.x1, f.y1], en(f.x1, f.y1, a + s, 20)], P[1], 6);
}
export const tiro = { perforante, trazadora, mira, ejecucion, trampa, red, orbital, humo, mina, gancho };
