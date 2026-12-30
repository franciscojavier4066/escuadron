import { conResplandor } from './resplandor.js';

// Lo que brilla en el suelo y en el aire, alrededor de (0, 0).
const disco = (q, r, color) => {
  q.fillStyle = color;
  q.beginPath();
  q.arc(0, 0, r, 0, 7);
  q.fill();
};
export const moneda = () => conResplandor('moneda', { medio: 7, brillo: 10, color: '#ffd166' }, (q) => disco(q, 7, '#ffd166'));

// La caja «?». fuerza: de 0 a 1, lo que brilla ahora.
export const cajaPasiva = (fuerza) =>
  conResplandor('caja', { medio: 14, brillo: 12 + 8 * fuerza, color: '#facc15' }, (q) => {
    q.fillStyle = '#7c2d12';
    q.fillRect(-14, -14, 28, 28);
    q.fillStyle = '#f59e0b';
    q.fillRect(-12, -12, 24, 24);
  });
export const objetoSuelto = (id, im, color) =>
  conResplandor('objeto' + id, { medio: 16, brillo: 16, color }, (q) => q.drawImage(im, -16, -16, 32, 32));

export const balaEnemiga = (color) => conResplandor('bala', { medio: 7, brillo: 10, color }, (q) => disco(q, 7, color));

export const disparoRedondo = (color) => conResplandor('disparo', { medio: 8, brillo: 14, color }, (q) => disco(q, 8, color));
