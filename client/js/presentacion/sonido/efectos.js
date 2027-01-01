export let actx = null;
export function despertarAudio() {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    actx.resume?.();
  } catch (e) {}
}
export function sfx(type) {
  if (!actx) return;
  try {
    const o = actx.createOscillator(),
      g = actx.createGain(),
      t = actx.currentTime;
    const P = {
      shot: [620, 200, 0.06, 0.03, 'square'],
      boom: [140, 40, 0.25, 0.08, 'sawtooth'],
      pick: [600, 1200, 0.12, 0.06, 'triangle'],
      hit: [220, 90, 0.12, 0.07, 'square'],
      ab: [300, 900, 0.2, 0.06, 'sine'],
      lvl: [500, 1500, 0.35, 0.07, 'triangle'],
      caida: [900, 70, 3.2, 0.05, 'sawtooth'],
      impacto: [110, 24, 0.9, 0.16, 'sawtooth'],
      rifle: [1400, 60, 0.3, 0.09, 'sawtooth'],
      gusano: [70, 260, 0.28, 0.14, 'sawtooth'],
      mira: [1100, 1500, 0.3, 0.07, 'square'],
      no: [200, 110, 0.14, 0.05, 'square'],
    }[type];
    o.type = P[4];
    o.frequency.setValueAtTime(P[0], t);
    o.frequency.exponentialRampToValueAtTime(P[1], t + P[2]);
    g.gain.setValueAtTime(P[3], t);
    g.gain.exponentialRampToValueAtTime(0.001, t + P[2]);
    o.connect(g).connect(actx.destination);
    o.start(t);
    o.stop(t + P[2] + 0.02);
  } catch (e) {}
}
