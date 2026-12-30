import { MATS } from '../../dominio/objetos/mejora.js';
import { GEMS } from '../../dominio/objetos/piedras.js';
import { POT } from '../../dominio/objetos/pociones.js';
import { ICONOS_REFUERZO } from './refuerzos-iconos.js';

const GPAT = ['...11...', '..1221..', '.123221.', '12332221', '12322221', '.122221.', '..1221..', '...11...'];
export function gemSvg(k, sz = 18) {
  const G = GEMS[k];
  if (!G) return '';
  const C = { 1: '#0b0f1a', 2: G.c, 3: '#ffffff' };
  let r = '';
  GPAT.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (C[ch]) r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${C[ch]}"${ch === '3' ? ' opacity=".85"' : ''}/>`;
    }),
  );
  return `<svg width="${sz}" height="${sz}" viewBox="0 0 8 8" shape-rendering="crispEdges" style="flex:none;vertical-align:middle">${r}</svg>`;
}
export const potSvg = (i, sz = 22) =>
  `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" aria-hidden="true" fill="none" stroke="${POT[i].col}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${POT[i].ic}</svg>`;
export const matSvg = (i, sz = 18) => {
  const c = MATS[i].c;
  return `<svg viewBox="0 0 16 16" width="${sz}" height="${sz}" aria-hidden="true" style="vertical-align:middle"><path d="M8 1 14 6 8 15 2 6Z" fill="${c}" stroke="#0b1020" stroke-width="1"/><path d="M8 1 10 6 8 15 6 6Z" fill="#ffffff55"/></svg>`;
};
export const PASI = [
  '<svg viewBox="0 0 8 8" shape-rendering="crispEdges"><path fill="#b91c1c" d="M3 0h1v1h1v1h1v1h1v3h-1v1h-1v1h-3v-1h-1v-1h-1v-3h1v-1h1z"/><path fill="#ff6b6b" d="M3 2h1v1h1v1h1v2h-1v1h-3v-1h-1v-2h1v-1h1z"/><path fill="#fde68a" d="M3 4h2v2h-2z"/></svg>',
  '<svg viewBox="0 0 8 8" shape-rendering="crispEdges"><path fill="#fbbf24" d="M4 0h3v1h-1v1h-1v1h2v1h-1v1h-1v1h-1v1h-1v1h-1v-1h1v-2h-2v-1h1v-1h1v-1h1z"/><path fill="#fff7cc" d="M4 1h1v1h-1z"/></svg>',
  '<svg viewBox="0 0 8 8" shape-rendering="crispEdges"><path fill="#9f1239" d="M3 0h2v2h1v2h1v2h-1v1h-1v1h-2v-1h-1v-1h-1v-2h1v-2h1z"/><path fill="#f43f5e" d="M3 2h2v1h1v3h-1v1h-2v-1h-1v-3h1z"/><path fill="#ffe4e6" d="M3 3h1v2h-1z"/></svg>',
  '<svg viewBox="0 0 8 8" shape-rendering="crispEdges"><path fill="#6d28d9" d="M2 2h4v1h2v2h-2v1h-4v-1h-2v-2h2z"/><path fill="#ede9fe" d="M2 3h4v2h-4z"/><path fill="#a78bfa" d="M3 3h2v2h-2z"/><path fill="#1e1b4b" d="M4 3h1v1h-1z"/></svg>',
  '<svg viewBox="0 0 8 8" shape-rendering="crispEdges"><path fill="#475569" d="M0 1h8v4h-1v1h-2v1h-2v-1h-2v-1h-1z"/><path fill="#94a3b8" d="M1 2h6v3h-2v1h-2v-1h-2z"/><path fill="#e2e8f0" d="M1 2h2v1h-2zM5 2h2v1h-2z"/></svg>',
  '<svg viewBox="0 0 8 8" shape-rendering="crispEdges"><path fill="#166534" d="M2 0h3v4h2v1h1v2h-7v-1h1z"/><path fill="#4ade80" d="M3 1h1v4h3v1h-5v-1h1z"/><path fill="#dcfce7" d="M0 2h1v1h-1zM0 4h1v1h-1z"/></svg>',
];
const svPx = (cs, d) =>
  '<svg viewBox="0 0 8 8" shape-rendering="crispEdges">' +
  d.map((p, k) => `<path fill="${cs[k]}" d="${p}"/>`).join('') +
  '</svg>';
export const SVI = [
  svPx(
    ['#365314', '#84cc16', '#ecfccb'],
    ['M2 0h4v1h1v3h-1v1h-1v1h-2v-1h-1v-1h-1v-3h1z', 'M2 1h4v3h-1v1h-2v-1h-1z', 'M2 2h1v1h-1zM5 2h1v1h-1zM3 6h2v2h-2z'],
  ),
  svPx(
    ['#9a3412', '#ff7a1a', '#fde68a'],
    ['M3 0h2v1h1v1h1v4h-1v1h-1v1h-2v-1h-1v-1h-1v-4h1v-1h1z', 'M3 2h2v1h1v3h-1v1h-2v-1h-1v-3h1z', 'M3 4h2v2h-2z'],
  ),
  svPx(
    ['#0c4a6e', '#7dd3fc', '#f0f9ff'],
    ['M3 0h2v2h1v1h2v2h-2v1h-1v2h-2v-2h-1v-1h-2v-2h2v-1h1z', 'M3 1h2v6h-2zM1 3h6v2h-6z', 'M3 3h2v2h-2z'],
  ),
  PASI[1],
  svPx(['#475569', '#e2e8f0', '#ffffff'], ['M3 0h2v3h3v2h-3v3h-2v-3h-3v-2h3z', 'M3 1h2v6h-2zM1 3h6v2h-6z', 'M3 3h2v2h-2z']),
  svPx(
    ['#44403c', '#a8a29e', '#fafaf9'],
    [
      'M0 0h1v1h1v1h1v1h2v-1h1v-1h1v-1h1v3h-1v2h1v3h-1v-1h-1v-1h-1v-1h-2v1h-1v1h-1v1h-1v-3h1v-2h-1z',
      'M2 3h4v2h-4z',
      'M3 3h2v2h-2z',
    ],
  ),
  svPx(
    ['#831843', '#f472b6', '#e2e8f0'],
    ['M1 1h6v3h-1v1h-1v1h-2v-1h-1v-1h-1z', 'M2 1h4v2h-1v1h-2v-1h-1z', 'M1 1h2v1h-2zM5 1h2v1h-2z'],
  ),
  svPx(
    ['#881337', '#f43f5e', '#ffe4e6'],
    ['M1 1h2v1h2v-1h2v1h1v2h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-1h-1v-2h1z', 'M2 2h1v1h2v-1h1v2h-1v1h-2v-1h-1z', 'M2 2h1v1h-1z'],
  ),
  svPx(
    ['#581c87', '#c084fc', '#faf5ff'],
    [
      'M2 0h4v1h1v1h1v4h-1v1h-1v1h-4v-1h-1v-1h-1v-4h1v-1h1zM2 2v4h4v-4z',
      'M2 1h4v1h-4zM1 2h1v4h-1zM6 2h1v4h-1zM2 6h4v1h-4z',
      'M3 3h2v2h-2z',
    ],
  ),
  svPx(
    ['#b45309', '#fbbf24', '#fffbeb'],
    [
      'M3 0h2v2h3v1h-1v1h-1v1h1v2h-2v-1h-2v1h-2v-2h1v-1h-1v-1h-1v-1h3z',
      'M3 1h2v2h1v1h-1v1h1v1h-1v-1h-2v1h-1v-1h1v-1h-1v-1h1z',
      'M3 2h1v1h-1z',
    ],
  ),
  svPx(
    ['#7f1d1d', '#ef4444', '#fecaca'],
    [
      'M0 1h8v3h-1v2h-1v2h-1v-3h-2v3h-1v-2h-1v-2h-1z',
      'M1 2h6v2h-1v1h-1v-1h-2v1h-1v-1h-1z',
      'M2 5h1v2h-1zM5 5h1v2h-1zM2 2h1v1h-1z',
    ],
  ),
  svPx(
    ['#1e3a8a', '#60a5fa', '#eff6ff'],
    [
      'M1 0h6v1h1v4h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-1h-1v-4h1z',
      'M1 1h6v4h-1v1h-1v1h-2v-1h-1v-1h-1z',
      'M3 2h2v1h1v1h-1v1h-2v-1h-1v-1h1z',
    ],
  ),
  ...ICONOS_REFUERZO,
];
export const SVEI = [
  svPx(
    ['#365314', '#a3e635', '#fde68a'],
    ['M3 0h1v1h1v1h1v1h1v3h-1v1h-1v1h-3v-1h-1v-1h-1v-3h1v-1h1z', 'M3 2h1v1h1v1h1v2h-1v1h-3v-1h-1v-2h1v-1h1z', 'M3 4h2v2h-2z'],
  ),
  svPx(
    ['#0c4a6e', '#38bdf8', '#ffffff'],
    ['M4 0h3v1h-1v1h-1v1h2v1h-1v1h-1v1h-1v1h-1v1h-1v-1h1v-2h-2v-1h1v-1h1v-1h1z', 'M4 1h1v1h-1zM3 4h1v1h-1z', 'M4 2h1v1h-1z'],
  ),
  svPx(
    ['#9a3412', '#fb923c', '#fff7ed'],
    ['M2 0h4v1h1v1h1v4h-1v1h-1v1h-4v-1h-1v-1h-1v-4h1v-1h1z', 'M2 2h4v4h-4z', 'M3 3h2v2h-2z'],
  ),
  svPx(['#1a2e05', '#65a30d', '#d9f99d'], ['M1 1h6v4h-1v1h-1v1h-2v-1h-1v-1h-1z', 'M2 2h4v3h-1v1h-2v-1h-1z', 'M3 3h2v1h-2z']),
];
export const STI = {
  oro: '<svg viewBox="0 0 8 8" shape-rendering="crispEdges"><path fill="#b8860b" d="M2 1h4v1h1v4h-1v1h-4v-1h-1v-4h1z"/><path fill="#ffd166" d="M2 2h4v4h-4z"/><path fill="#fff3b0" d="M3 2h1v1h-1z"/><path fill="#b8860b" d="M4 3h1v2h-1z"/></svg>',
  cri: '<svg viewBox="0 0 8 8" shape-rendering="crispEdges"><path fill="#ff7a59" d="M3 0h2v3h3v2h-3v3h-2v-3h-3v-2h3z"/><path fill="#ffe0d6" d="M3 3h2v2h-2z"/></svg>',
  arm: '<svg viewBox="0 0 8 8" shape-rendering="crispEdges"><path fill="#64748b" d="M1 1h6v4h-1v1h-1v1h-2v-1h-1v-1h-1z"/><path fill="#cbd5e1" d="M2 2h4v3h-1v1h-2v-1h-1z"/><path fill="#f8fafc" d="M2 2h1v2h-1z"/></svg>',
  res: '<svg viewBox="0 0 8 8" shape-rendering="crispEdges"><path fill="#5b21b6" d="M1 1h6v4h-1v1h-1v1h-2v-1h-1v-1h-1z"/><path fill="#a78bfa" d="M2 2h4v3h-1v1h-2v-1h-1z"/><path fill="#f5f3ff" d="M4 2h1v1h-1zM3 3h1v1h-1zM4 4h1v1h-1z"/></svg>',
};
