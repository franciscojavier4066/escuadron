import { MON } from '../../dominio/mundos/monstruos.js';
import { $ } from '../comun/dom.js';
import { mode } from '../comun/modo.js';
import { toast } from '../comun/toast.js';
import { TITLE } from '../menu/titulo.js';
import { G, L } from '../partida/estado.js';
import { actx, despertarAudio } from './efectos.js';

export const MUS = {
  on: (() => {
    try {
      return localStorage.getItem('e5.mus') !== '0';
    } catch (e) {
      return true;
    }
  })(),
  vol: (() => {
    try {
      const v = localStorage.getItem('e5.vol');
      return v == null ? 0.6 : +v;
    } catch (e) {
      return 0.6;
    }
  })(),
  cur: null,
  want: null,
  g: null,
  step: 0,
  next: 0,
  nb: null,
  sw: 0,
};
const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
const TRK = {
  menu: {
    bpm: 80,
    root: 57,
    ch: [
      [0, 3, 7],
      [-4, 0, 3],
      [3, 7, 10],
      [-2, 2, 5],
    ],
    pad: 1,
    arp: 'triangle',
    bass: 'r.......r.......',
    bw: 'triangle',
    lw: 'triangle',
    lead: [
      [0, 12, 5],
      [6, 10, 2],
      [8, 7, 4],
      [12, 5, 4],
      [16, 3, 6],
      [22, 5, 2],
      [24, 7, 6],
      [30, 8, 2],
      [32, 10, 5],
      [38, 7, 2],
      [40, 3, 4],
      [44, 7, 4],
      [48, 14, 6],
      [54, 12, 2],
      [56, 10, 4],
      [60, 7, 4],
    ],
    dr: { k: 'x.......x.......', s: '................', h: '....x.......x...' },
  },
  batalla: {
    bpm: 136,
    root: 50,
    ch: [
      [0, 3, 7],
      [-2, 2, 5],
      [-4, 0, 3],
      [-5, -1, 2],
    ],
    pad: 1,
    arp: 'square',
    bass: 'r.r.o.r.r.r.o.r.',
    bw: 'square',
    lw: 'square',
    lead: [
      [0, 12, 3],
      [3, 15, 3],
      [6, 17, 2],
      [8, 19, 4],
      [12, 17, 2],
      [14, 15, 2],
      [16, 14, 3],
      [19, 12, 3],
      [22, 10, 2],
      [24, 12, 4],
      [28, 14, 4],
      [32, 10, 3],
      [35, 12, 3],
      [38, 14, 2],
      [40, 15, 4],
      [44, 17, 2],
      [46, 19, 2],
      [48, 19, 4],
      [52, 14, 4],
      [56, 11, 4],
      [60, 7, 4],
    ],
    dr: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
  },
  jefe: {
    bpm: 150,
    root: 52,
    ch: [
      [0, 3, 7],
      [1, 5, 8],
      [0, 3, 7],
      [-2, 2, 5],
    ],
    pad: 1,
    arp: '',
    bass: 'rrrorrrorrrorrro',
    bw: 'sawtooth',
    lw: 'sawtooth',
    lead: [
      [0, 12, 8],
      [8, 13, 8],
      [16, 12, 6],
      [22, 10, 2],
      [24, 7, 8],
      [32, 12, 8],
      [40, 13, 4],
      [44, 15, 4],
      [48, 14, 8],
      [56, 10, 8],
    ],
    dr: { k: 'x..x..x.x..x..x.', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' },
  },
};
for (const T of Object.values(TRK)) {
  T.LM = {};
  for (const [st, o, l] of T.lead) T.LM[st] = [o, l];
}
export function audioOn() {
  despertarAudio();
  musInit();
}
function musInit() {
  if (!actx || MUS.g) return;
  try {
    MUS.g = actx.createGain();
    MUS.g.gain.value = 0;
    const lp = actx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 4200;
    MUS.g.connect(lp).connect(actx.destination);
    const n = actx.sampleRate * 0.5,
      b = actx.createBuffer(1, n, actx.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    MUS.nb = b;
    setInterval(musTick, 40);
  } catch (e) {
    MUS.g = null;
  }
}
function musLevel() {
  return MUS.on ? MUS.vol * 0.42 : 0;
}
export function musApply() {
  if (!MUS.g) return;
  const t = actx.currentTime;
  MUS.g.gain.cancelScheduledValues(t);
  MUS.g.gain.setTargetAtTime(MUS.sw ? 0 : musLevel(), t, 0.15);
  try {
    localStorage.setItem('e5.mus', MUS.on ? '1' : '0');
    localStorage.setItem('e5.vol', String(MUS.vol));
  } catch (e) {}
  musUI();
}
export function musToggle() {
  audioOn();
  MUS.on = !MUS.on;
  musApply();
  toast(MUS.on ? 'Música encendida (M para apagarla)' : 'Música apagada (M para encenderla)', 1.6);
}
export function musUI() {
  const b = $('musBtn');
  if (b) b.textContent = MUS.on ? '🔊 Música' : '🔇 Música';
  const n = $('musn');
  if (n) n.textContent = MUS.on ? 'Sí' : 'No';
  const v = $('musVol');
  if (v && +v.value !== Math.round(MUS.vol * 100)) v.value = Math.round(MUS.vol * 100);
  const c = $('musChk');
  if (c) c.checked = MUS.on;
}
function musWant(name) {
  if (name === MUS.want) return;
  MUS.want = name;
  if (!MUS.g) {
    MUS.cur = name;
    return;
  }
  MUS.sw = 1;
  musApply();
  setTimeout(
    () => {
      MUS.cur = MUS.want;
      MUS.step = 0;
      MUS.next = actx.currentTime + 0.08;
      MUS.sw = 0;
      musApply();
    },
    MUS.cur ? 600 : 0,
  );
}
function vox(type, freq, t, dur, vol) {
  const o = actx.createOscillator(),
    g = actx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
  o.connect(g).connect(MUS.g);
  o.start(t);
  o.stop(t + dur + 0.03);
}
function drum(k, t) {
  if (k === 'k') {
    const o = actx.createOscillator(),
      g = actx.createGain();
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    o.connect(g).connect(MUS.g);
    o.start(t);
    o.stop(t + 0.18);
    return;
  }
  const src = actx.createBufferSource(),
    f = actx.createBiquadFilter(),
    g = actx.createGain(),
    d = k === 's' ? 0.12 : 0.035;
  src.buffer = MUS.nb;
  f.type = k === 's' ? 'bandpass' : 'highpass';
  f.frequency.value = k === 's' ? 1800 : 7000;
  g.gain.setValueAtTime(k === 's' ? 0.16 : 0.05, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  src.connect(f).connect(g).connect(MUS.g);
  src.start(t, Math.random() * 0.3);
  src.stop(t + d + 0.02);
}
function musTick() {
  if (!actx || !MUS.g || !MUS.cur || !MUS.on || actx.state !== 'running') return;
  const T = TRK[MUS.cur];
  if (!T) return;
  const sp = 60 / T.bpm / 4;
  if (MUS.next < actx.currentTime - 0.2) MUS.next = actx.currentTime + 0.05;
  while (MUS.next < actx.currentTime + 0.3) {
    const st = MUS.step,
      t = MUS.next,
      bar = st >> 4,
      x = st & 15,
      ch = T.ch[bar],
      r = T.root;
    if (T.pad && x === 0) for (const o of ch) vox('triangle', mf(r + o), t, sp * 16, 0.035);
    if (T.arp && x % 2 === 0) {
      const k = x >> 1;
      vox(T.arp, mf(r + 12 + ch[k % 3] + 12 * (((k / 3) | 0) % 2)), t, sp * 1.7, 0.022);
    }
    const bc = T.bass[x];
    if (bc !== '.')
      vox(
        T.bw,
        mf(r + ch[0] - 12 + (bc === 'o' ? 12 : 0)),
        t,
        sp * (T.bass.length && T.bw === 'sawtooth' ? 0.9 : 1.8),
        T.bw === 'sawtooth' ? 0.035 : 0.07,
      );
    const L0 = T.LM[st];
    if (L0) vox(T.lw, mf(r + 12 + L0[0]), t, sp * L0[1] * 0.95, T.lw === 'sawtooth' ? 0.028 : 0.045);
    for (const k of ['k', 's', 'h']) if (T.dr[k][x] === 'x') drum(k, t);
    MUS.step = (st + 1) % 64;
    MUS.next += sp;
  }
}
export function musPick() {
  if (mode !== 'game' || !G) {
    musWant('menu');
    return;
  }
  let boss = false;
  if (L && Array.isArray(G.m))
    for (const m of G.m) {
      const D = MON[m[1]];
      if (D && D.boss && Math.hypot(m[2] - L.x, m[3] - L.y) < 950) {
        boss = true;
        break;
      }
    }
  musWant(boss ? 'jefe' : 'batalla');
}
export function iniciarMusica() {
  $('musBtn').onclick = musToggle;
  $('musChk').onchange = (e) => {
    audioOn();
    MUS.on = e.target.checked;
    musApply();
  };
  $('musVol').oninput = (e) => {
    audioOn();
    MUS.vol = +e.target.value / 100;
    if (MUS.vol > 0) MUS.on = true;
    musApply();
  };
  musUI();
  addEventListener('keydown', (e) => {
    if (
      mode === 'menu' &&
      !TITLE &&
      e.code === 'KeyM' &&
      !e.repeat &&
      !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')
    ) {
      musToggle();
    }
  });
  addEventListener(
    'pointerdown',
    () => {
      if (!MUS.g) audioOn();
    },
    { once: true },
  );
}
