import { shade } from '../graficos/pixel.js';

export const PAL = {
  fire: ['#fff3b0', '#ffd166', '#ff7a1a', '#c2410c'],
  ice: ['#f0f9ff', '#7dd3fc', '#38bdf8', '#1d4ed8'],
  nature: ['#f7fee7', '#bef264', '#4ade80', '#15803d'],
  arcane: ['#faf5ff', '#d8b4fe', '#a78bfa', '#6d28d9'],
  blood: ['#ffe4e6', '#fb7185', '#ff3b5c', '#9f1239'],
  stone: ['#fdf4e3', '#e7cfa3', '#c08a4a', '#6b4423'],
  steel: ['#ffffff', '#e2e8f0', '#94a3b8', '#475569'],
  gold: ['#fffbeb', '#fde68a', '#facc15', '#b45309'],
  storm: ['#ffffff', '#e0f2fe', '#7dd3fc', '#6366f1'],
};
// Colores de cada meteorito, por su id.
export const PALM = {
  brasa: PAL.fire,
  escarcha: PAL.ice,
  peste: PAL.nature,
  tormenta: PAL.gold,
  vacio: PAL.arcane,
  carmesi: PAL.blood,
};
const HPAL = {
    luchador: 'fire',
    kael: 'blood',
    tanque: 'ice',
    gorrak: 'stone',
    soporte: 'nature',
    tempo: 'arcane',
    tirador: 'gold',
    sable: 'steel',
    mago: 'fire',
    voltra: 'storm',
  },
  // Las habilidades cuyo elemento no es el de su héroe.
  APAL = {
    tanquee: 'steel',
    gorrakw: 'nature',
    soporteq: 'gold',
    soportee: 'ice',
    soporter: 'gold',
    tempoe: 'gold',
    tiradorw: 'nature',
    tiradorr: 'fire',
    sabler: 'blood',
  };
export const paletaDe = (rl, k) => PAL[APAL[rl + k] || HPAL[rl]];
export const palOf = (f) => f.pal || [shade(f.c, 1.6), shade(f.c, 1.2), f.c, shade(f.c, 0.5)];
