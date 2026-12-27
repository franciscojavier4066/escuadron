// dificultades: cnt enemigos, hp vida, dmg daño, gold oro, drop prob. de objeto, q pesos de calidad [normal, mejorado, épico, diabólico]
export const DIF = [
  { n: 'Normal', sl: 8, col: '#4ade80', cnt: 1.2, hp: 1.2, dmg: 1.25, gold: 1, drop: 1, q: [1, 0, 0, 0] },
  { n: 'Difícil', sl: 8, col: '#ffd166', cnt: 1.25, hp: 1.4, dmg: 1.3, gold: 1.4, drop: 1.3, q: [0.5, 0.5, 0, 0] },
  { n: 'Experto', sl: 10, col: '#fb923c', cnt: 1.55, hp: 1.9, dmg: 1.6, gold: 1.9, drop: 1.6, q: [0, 0.5, 0.5, 0] },
  { n: 'Diabólico', sl: 10, col: '#ff3b5c', cnt: 1.9, hp: 2.6, dmg: 2, gold: 2.5, drop: 2, q: [0, 0, 0.5, 0.5] },
];
for (const d of DIF) {
  d.cnt *= 1.02;
  d.hp *= 1.02;
  d.dmg *= 1.02;
}
