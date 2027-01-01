import { area } from '../ataques.js';

// Ataques propios de los jefes mayores; los que comparten con los demás jefes están en partida/ataques.js.
// La red manda hasta 24 zonas y 24 proyectiles a la vez: ninguno de estos pasa de 20.

// Brazos de zonas que salen del jefe como los rayos de una rueda; entre uno y otro se puede pasar.
export const cruz = (brazos, n, r, mas) => (h, m, T) => {
  const a0 = Math.atan2(T.y - m.y, T.x - m.x);
  for (let b = 0; b < brazos; b++)
    for (let k = 0; k < n; k++) {
      const a = a0 + (b / brazos) * 6.283,
        d = m.r + r * (0.7 + k * 1.6);
      area(h, m, m.x + Math.cos(a) * d, m.y + Math.sin(a) * d, r, 1 + k * 0.1, 0.85, mas);
    }
};
// Una pared de proyectiles que avanza hacia su objetivo con un hueco: hay que meterse en él.
export const ola = (n, mas) => (h, m, T) => {
  const a = Math.atan2(T.y - m.y, T.x - m.x),
    hueco = 2 + Math.floor(Math.random() * (n - 5)),
    vx = Math.cos(a) * 210,
    vy = Math.sin(a) * 210;
  for (let k = 0; k < n; k++) {
    if (k === hueco || k === hueco + 1) continue;
    const lado = (k - (n - 1) / 2) * 52;
    h.ep.push({
      x: m.x - Math.sin(a) * lado,
      y: m.y + Math.cos(a) * lado,
      vx,
      vy,
      t: 3.2,
      dmg: m.dmg * 0.5,
      el: 1,
      de: m,
      pasa: 1, // la ola no se detiene en las rocas
      ...mas,
    });
  }
};
// Un haz que gira: las zonas revientan una tras otra, empezando a un lado de su objetivo.
export const barrido = (pasos, n, r, mas) => (h, m, T) => {
  const sentido = Math.random() < 0.5 ? 1 : -1,
    a0 = Math.atan2(T.y - m.y, T.x - m.x) - sentido * 0.9;
  for (let p = 0; p < pasos; p++)
    for (let k = 0; k < n; k++) {
      const a = a0 + sentido * p * 0.36,
        d = m.r + r * (0.8 + k * 1.7);
      area(h, m, m.x + Math.cos(a) * d, m.y + Math.sin(a) * d, r, 0.95 + p * 0.22, 0.85, mas);
    }
};
