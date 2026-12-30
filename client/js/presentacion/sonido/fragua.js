import { actx } from './efectos.js';

// Sonidos del herrero: el martillo, la espera, la mejora y la rotura.
function nota(tipo, desde, hasta, cuando, dura, volumen) {
  const o = actx.createOscillator(),
    g = actx.createGain(),
    t = actx.currentTime + cuando;
  o.type = tipo;
  o.frequency.setValueAtTime(desde, t);
  o.frequency.exponentialRampToValueAtTime(hasta, t + dura);
  g.gain.setValueAtTime(volumen, t);
  g.gain.exponentialRampToValueAtTime(0.0008, t + dura);
  o.connect(g).connect(actx.destination);
  o.start(t);
  o.stop(t + dura + 0.02);
}
function ruido(frecuencia, cuando, dura, volumen) {
  const n = Math.ceil(actx.sampleRate * dura),
    b = actx.createBuffer(1, n, actx.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = actx.createBufferSource(),
    f = actx.createBiquadFilter(),
    g = actx.createGain();
  s.buffer = b;
  f.type = 'bandpass';
  f.frequency.value = frecuencia;
  g.gain.value = volumen;
  s.connect(f).connect(g).connect(actx.destination);
  s.start(actx.currentTime + cuando);
}
// Sin audio (aún sin tocar la pantalla, o navegador sin soporte) no suena, pero nada falla.
const conAudio =
  (sonar) =>
  (...datos) => {
    if (!actx) return;
    try {
      sonar(...datos);
    } catch (e) {}
  };

// `fuerza`: 1 normal, más de 1 para el golpe final.
export const sonarMartillo = conAudio((fuerza = 1) => {
  ruido(2600, 0, 0.07, 0.35 * fuerza);
  nota('triangle', 190, 70, 0, 0.12, 0.12 * fuerza);
  for (const [f, v] of [
    [1180, 0.05],
    [1870, 0.035],
    [2790, 0.02],
  ])
    nota('sine', f, f * 0.985, 0, 0.45 * fuerza, v * fuerza);
});
export const sonarEspera = conAudio((segundos) => {
  nota('triangle', 130, 520, 0, segundos, 0.045);
  nota('sine', 262, 1040, 0, segundos, 0.025);
});
export const sonarMejora = conAudio(() => {
  [523, 659, 784, 1047].forEach((f, i) => nota('triangle', f, f, i * 0.11, i === 3 ? 1.1 : 0.3, 0.09));
  [1319, 1568, 2093].forEach((f, i) => nota('sine', f, f, 0.44 + i * 0.07, 0.8, 0.035));
});
export const sonarRotura = conAudio(() => {
  ruido(900, 0, 0.35, 0.6);
  ruido(4200, 0.02, 0.25, 0.3);
  nota('sawtooth', 160, 38, 0, 0.5, 0.1);
  [3100, 2300, 3600, 1900, 2700].forEach((f, i) => nota('sine', f, f * 0.8, 0.08 + i * 0.07, 0.16, 0.035)); // pedazos que caen
  [330, 262, 196].forEach((f, i) => nota('triangle', f, f * 0.97, 0.5 + i * 0.2, i === 2 ? 0.7 : 0.25, 0.07));
});
