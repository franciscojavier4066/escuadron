// Trazos que comparten las figuras de los efectos.
export const VUELTA = Math.PI * 2;
export function circulo(q, x, y, r, color, ancho = 0) {
  if (!(r > 0)) return;
  q.beginPath();
  q.arc(x, y, r, 0, VUELTA);
  if (ancho) {
    q.strokeStyle = color;
    q.lineWidth = ancho;
    q.stroke();
  } else {
    q.fillStyle = color;
    q.fill();
  }
}
export function camino(q, puntos, color, ancho) {
  q.strokeStyle = color;
  q.lineWidth = ancho;
  q.beginPath();
  puntos.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y)));
  q.stroke();
}
export function forma(q, puntos, color) {
  q.fillStyle = color;
  q.beginPath();
  puntos.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y)));
  q.closePath();
  q.fill();
}
export const en = (x, y, a, r) => [x + Math.cos(a) * r, y + Math.sin(a) * r];
// Azar fijo: el mismo número da siempre lo mismo, para que un efecto no tiemble entre cuadros.
export const azar = (n) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
export const suave = (u) => 1 - (1 - Math.min(1, u)) ** 3;
