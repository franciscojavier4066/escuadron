import { conAudio, nota } from './notas.js';

// Fanfarria del nivel nuevo. Las notas siguen a la animación: el tono sube y a los 0.9 s cambia el número.
export const sonarSubida = conAudio(() => {
  nota('triangle', 196, 784, 0, 0.85, 0.05);
  [523, 659, 784, 1047].forEach((f, i) => nota('triangle', f, f, 0.9 + i * 0.12, i === 3 ? 1.3 : 0.3, 0.1));
  [262, 392].forEach((f) => nota('sine', f, f, 1.26, 1.3, 0.06));
  [1568, 2093, 2637].forEach((f, i) => nota('sine', f, f, 1.4 + i * 0.08, 0.8, 0.03));
});
export const sonarPunto = conAudio(() => {
  nota('triangle', 660, 660, 0, 0.12, 0.08);
  nota('triangle', 990, 990, 0.08, 0.3, 0.08);
});
