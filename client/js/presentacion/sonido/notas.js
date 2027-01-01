import { actx } from './efectos.js';

// Una nota que va de una frecuencia a otra. `cuando`: segundos desde ahora.
export function nota(tipo, desde, hasta, cuando, dura, volumen) {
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
// Sin audio (aún sin tocar la pantalla, o navegador sin soporte) no suena, pero nada falla.
export const conAudio =
  (sonar) =>
  (...datos) => {
    if (!actx) return;
    try {
      sonar(...datos);
    } catch (e) {}
  };
