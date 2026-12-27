import { srng } from '../comun/util.js';
import { ITEMS } from './catalogo.js';

export const QN = ['', 'Mejorado', 'Épico', 'Diabólico'],
  QC = ['#e8ecff', '#60a5fa', '#c084fc', '#ff3b5c'];
const AFF = {
  hp: ['vida', 40, 120, 0, ''],
  atk: ['ataque', 4, 12, 0, ''],
  ar: ['armadura', 8, 24, 0, ''],
  mr: ['res. mágica', 8, 24, 0, ''],
  crit: ['crítico', 0.02, 0.06, 1, ' %'],
  sh: ['escudo', 30, 90, 0, ''],
  cdr: ['vel. de habilidades', 0.02, 0.06, 1, ' %'],
  ls: ['robo de vida', 0.02, 0.05, 1, ' %'],
  dmg: ['daño', 0.03, 0.08, 1, ' %'],
};
export const IPAS = {
  quemar: ['Quemar', 'Tus ataques básicos queman: 15 % de tu ataque por segundo durante 3 s.'],
  escarcha: ['Escarcha', 'Tus ataques básicos frenan al enemigo 1 s.'],
  regen: ['Aura de regeneración', 'Tú y aliados a menos de 350 px regeneran 1 % de vida por segundo.'],
  escudo: ['Escudo automático', 'Cada 12 s tú y aliados cercanos ganan un escudo de 10 % de su vida por 4 s.'],
  estandarte: ['Estandarte', 'Tú y aliados a menos de 350 px hacen 8 % más de daño.'],
};
const IPK = Object.keys(IPAS);
// Calidad y semilla de un objeto del perfil: { q, sd }. Los normales se guardan como 1.
export function calidadDe(p, id) {
  const v = p.items[id];
  return v && typeof v === 'object' ? { q: v.q | 0, sd: v.sd | 0 } : { q: 0, sd: 0 };
}
// Un objeto en un número, como viaja por la red: índice en ITEMS, calidad (0 a 9) y semilla (0 a 9999).
// Las centenas del índice van arriba de todo: los primeros 100 objetos tienen el mismo código que antes.
const CENTENA = 1e7;
export const icode = (i, q, sd) => (i % 100) + 100 * q + 1000 * sd + CENTENA * Math.floor(i / 100),
  idec = (c) => ({
    i: (c % 100) + 100 * Math.floor(c / CENTENA),
    q: Math.floor(c / 100) % 10,
    sd: Math.floor(c / 1000) % 10000,
  });
export const DAFF = {
  dguantes: ['atk', 'crit', 'dmg', 'ls'],
  damuleto: ['hp', 'dmg', 'ls', 'sh'],
  dorbe: ['atk', 'dmg', 'cdr', 'mr'],
  dmaza: ['atk', 'hp', 'ar', 'sh'],
  hguantes: ['atk', 'cdr', 'ar', 'crit'],
  hamuleto: ['hp', 'mr', 'cdr', 'sh'],
  horbe: ['atk', 'cdr', 'ar', 'dmg'],
  hmaza: ['atk', 'hp', 'mr', 'sh'],
  dcapa: ['hp', 'mr', 'sh', 'cdr'],
  dcinto: ['hp', 'ar', 'sh', 'dmg'],
  danillo: ['atk', 'dmg', 'hp', 'ls'],
  hcapa: ['hp', 'mr', 'sh', 'cdr'],
  hcinto: ['hp', 'mr', 'ar', 'cdr'],
  hanillo: ['hp', 'cdr', 'dmg', 'sh'],
  dcasco: ['hp', 'mr', 'cdr', 'sh'],
  darmadura: ['hp', 'ar', 'mr', 'sh'],
  dbotas: ['hp', 'mr', 'crit', 'cdr'],
  descudo: ['hp', 'ar', 'mr', 'sh'],
  despada: ['atk', 'dmg', 'crit', 'ls'],
  hcasco: ['hp', 'mr', 'cdr', 'sh'],
  harmadura: ['hp', 'ar', 'mr', 'sh'],
  hbotas: ['hp', 'ar', 'mr', 'cdr'],
  hescudo: ['hp', 'ar', 'mr', 'sh'],
  hespada: ['atk', 'dmg', 'crit', 'cdr'],
  hbaculo: ['ap', 'dmg', 'cdr', 'sh'],
  hballesta: ['atk', 'dmg', 'crit', 'cdr'],
  dbaculo: ['ap', 'dmg', 'cdr', 'sh'],
  dballesta: ['atk', 'dmg', 'crit', 'ls'],
};
export function rollAff(i, q, sd) {
  const DI = ITEMS[i] && DAFF[ITEMS[i].id];
  if (DI)
    return {
      x: DI.map((k) => {
        const A = AFF[k] || AFX[k],
          v = A[2] * 1.75;
        return [k, A[3] ? Math.round(v * 100) / 100 : Math.round(v)];
      }),
      ps: null,
      dq: ITEMS[i].set,
    };
  if (!q) return { x: [], ps: null };
  const R = srng('aff' + i + '_' + q + '_' + sd),
    keys = Object.keys(AFF),
    n = q === 1 ? 2 : q === 2 ? (R() < 0.5 ? 3 : 4) : 4,
    x = [];
  for (let k = 0; k < n; k++) {
    const key = keys.splice(Math.floor(R() * keys.length), 1)[0],
      A = AFF[key];
    let v = (A[1] + R() * (A[2] - A[1])) * (1 + 0.25 * q);
    v = A[3] ? Math.round(v * 100) / 100 : Math.round(v);
    x.push([key, v]);
  }
  return { x, ps: q === 3 ? IPK[Math.floor(R() * IPK.length)] : null };
}
const AFX = { ap: ['poder de habilidad', 8, 24, 0, ''] };
export const affTxt = ([k, v]) => {
  const A = AFF[k] || AFX[k];
  return '+' + (A[3] ? Math.round(v * 100) : v) + A[4] + ' ' + A[0];
};
