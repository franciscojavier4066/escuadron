import { pD, pP, pR } from './pixel.js';

// Figuras de los objetos con efecto propio (16 × 16, sin contorno). Peste: verdes; tormenta: azul y amarillo; vacío: morados;
// Bastión Carmesí: rojos y obsidiana.
const puntos = (g, c, lista) => lista.forEach(([x, y]) => pP(g, x, y, c));

export const ICONOS_DE_MUNDO = {
  // Bota de cuero verde con hongos en la punta y esporas alrededor.
  botasesp(g) {
    pR(g, 4, 2, 8, 9, '#4d7c0f');
    pR(g, 7, 2, 8, 9, '#365314');
    pR(g, 3, 2, 9, 3, '#d9f99d');
    pR(g, 4, 9, 12, 12, '#4d7c0f');
    pR(g, 4, 12, 12, 12, '#365314');
    pR(g, 3, 13, 13, 13, '#1a2e05');
    pD(g, 11, 7, 1, '#e879f9');
    pP(g, 11, 6, '#fdf4ff');
    pP(g, 11, 9, '#fef9c3');
    puntos(g, '#bef264', [
      [5, 6],
      [6, 10],
      [14, 4],
      [1, 8],
      [13, 10],
    ]);
  },
  // Casco azul acero con un rayo al frente y dos puntas.
  yelmot(g) {
    pR(g, 4, 4, 11, 12, '#3b82f6');
    pR(g, 10, 4, 11, 12, '#1e3a8a');
    pR(g, 5, 3, 10, 3, '#93c5fd');
    pR(g, 2, 2, 3, 6, '#fde047');
    pR(g, 12, 2, 13, 6, '#ca8a04');
    pP(g, 2, 1, '#fefce8');
    pP(g, 13, 1, '#fde047');
    pR(g, 5, 9, 10, 10, '#0b1530');
    pP(g, 6, 9, '#fde047');
    pP(g, 9, 9, '#fde047');
    pR(g, 7, 11, 8, 13, '#1e3a8a');
    puntos(g, '#fde047', [
      [8, 4],
      [7, 5],
      [8, 6],
      [7, 7],
    ]);
  },
  // Peto oscuro con un hueco de vacío en el pecho.
  corazav(g) {
    pR(g, 3, 3, 12, 12, '#4c1d95');
    pR(g, 11, 3, 12, 12, '#2e1065');
    pR(g, 1, 3, 4, 5, '#8b5cf6');
    pR(g, 11, 3, 14, 5, '#6d28d9');
    pR(g, 6, 3, 9, 4, null);
    pR(g, 4, 13, 11, 14, '#2e1065');
    pD(g, 8, 8, 3, '#d8b4fe', '#a855f7');
    pD(g, 8, 8, 1, '#0b0214');
    puntos(g, '#f5f3ff', [
      [6, 6],
      [4, 11],
      [11, 11],
    ]);
  },
  // Escudo redondo de metal con pararrayos en el centro.
  broquel(g) {
    pD(g, 8, 8, 6, '#64748b', '#334155');
    pD(g, 8, 8, 5, '#cbd5e1', '#94a3b8');
    pD(g, 8, 8, 3, '#1d4ed8', '#1e3a8a');
    puntos(g, '#fde047', [
      [9, 4],
      [8, 5],
      [8, 6],
      [7, 7],
      [8, 7],
      [9, 7],
      [8, 8],
      [8, 9],
      [7, 10],
      [7, 11],
    ]);
    puntos(g, '#475569', [
      [3, 8],
      [13, 8],
    ]);
  },
  // Espada curva y dentada que gotea veneno.
  filop(g) {
    for (let i = 0; i < 9; i++) {
      pP(g, 5 + i, 10 - i, i % 2 ? '#d9f99d' : '#a3e635');
      pP(g, 6 + i, 10 - i, '#65a30d');
      if (i % 3 === 1) pP(g, 4 + i, 9 - i, '#ecfccb');
    }
    pR(g, 3, 10, 7, 11, '#a855f7');
    pR(g, 3, 8, 4, 12, '#7e22ce');
    pR(g, 1, 13, 3, 14, '#3b0764');
    pP(g, 3, 12, '#3b0764');
    pR(g, 11, 9, 11, 10, '#84cc16');
    pP(g, 11, 13, '#a3e635');
    pP(g, 14, 6, '#a3e635');
  },
  // Esfera negra con un anillo de luz inclinado.
  orbes(g) {
    pD(g, 8, 8, 5, '#6d28d9', '#4c1d95');
    pD(g, 8, 8, 3, '#0b0214');
    for (let x = 0; x < 16; x++) {
      const y = Math.round(11 - x * 0.42);
      if (x < 5 || x > 10) pP(g, x, y, '#f0abfc');
      else pP(g, x, y + 1, '#fdf4ff');
    }
    puntos(g, '#e9d5ff', [
      [6, 4],
      [5, 5],
      [3, 2],
      [13, 13],
    ]);
  },
  // Peto negro cubierto de espinas rojas.
  cotaesp(g) {
    pR(g, 4, 4, 11, 13, '#3f1220');
    pR(g, 10, 4, 11, 13, '#240a13');
    pR(g, 2, 3, 5, 5, '#9f1239');
    pR(g, 10, 3, 13, 5, '#7f1130');
    pR(g, 7, 3, 8, 4, null);
    for (const y of [6, 9, 12]) {
      pR(g, 5, y, 10, y, '#be123c');
      puntos(g, '#ffe4e6', [
        [3, y],
        [6, y - 1],
        [9, y - 1],
        [12, y],
      ]);
    }
    puntos(g, '#fda4af', [
      [1, 1],
      [2, 2],
      [14, 1],
      [13, 2],
      [1, 5],
      [14, 5],
    ]);
  },
  // Yelmo de hierro cerrado, con rendija en cruz y puntas.
  yelmop(g) {
    pR(g, 4, 3, 11, 13, '#94a3b8');
    pR(g, 10, 3, 11, 13, '#475569');
    pR(g, 5, 2, 10, 2, '#e2e8f0');
    pR(g, 5, 7, 10, 7, '#150a12');
    pR(g, 7, 5, 8, 11, '#150a12');
    pP(g, 5, 7, '#fb7185');
    pP(g, 10, 7, '#fb7185');
    pR(g, 4, 13, 11, 13, '#9f1239');
    for (const x of [5, 8, 10]) pP(g, x, 1, '#e11d48');
    pP(g, 8, 0, '#fda4af');
    pR(g, 2, 8, 3, 9, '#e11d48');
    pR(g, 12, 8, 13, 9, '#9f1239');
  },
  // Escudo redondo de obsidiana con un eclipse.
  rodelao(g) {
    pD(g, 8, 8, 6, '#4b4b5c', '#26262f');
    pD(g, 8, 8, 5, '#26262f', '#150a12');
    pD(g, 8, 8, 3, '#fb7185', '#be123c');
    pD(g, 7, 7, 2, '#150a12');
    puntos(g, '#cbd5e1', [
      [8, 2],
      [2, 8],
      [14, 8],
      [8, 14],
    ]);
    pP(g, 4, 4, '#94a3b8');
  },
  // Capa rota por abajo, con ondas de eco.
  mantoe(g) {
    for (let y = 2; y < 14; y++) {
      const w = 2 + ((y - 2) >> 1);
      pR(g, 8 - w, y, 7 + w, y, y < 4 ? '#c4b5fd' : '#312e81');
      if (y >= 4) pP(g, 7 + w, y, '#1e1b4b');
    }
    for (const x of [3, 6, 9, 12]) pP(g, x, 13, null);
    pR(g, 6, 2, 9, 2, '#e9d5ff');
    pD(g, 8, 9, 3, '#818cf8');
    pD(g, 8, 9, 2, '#312e81');
    pD(g, 8, 9, 1, '#e0e7ff');
    pP(g, 8, 9, '#0b0214');
  },
  // Guantelete azul con chispas entre los dedos.
  guantesv(g) {
    pR(g, 4, 6, 11, 11, '#2563eb');
    pR(g, 10, 6, 11, 11, '#1e3a8a');
    for (let x = 4; x <= 10; x += 2) {
      pR(g, x, 4, x, 5, '#60a5fa');
      pP(g, x, 3, '#fde047');
    }
    pR(g, 2, 7, 3, 9, '#60a5fa');
    pR(g, 3, 12, 12, 14, '#facc15');
    pR(g, 3, 14, 12, 14, '#a16207');
    puntos(g, '#fef08a', [
      [8, 6],
      [7, 7],
      [8, 8],
      [7, 9],
      [8, 10],
      [5, 1],
      [9, 1],
      [13, 5],
    ]);
  },
  // Faja hecha de una larva enrollada, con su cara de hebilla.
  fajal(g) {
    for (let x = 0; x < 16; x++) {
      const y = 6 + (x < 3 || x > 12 ? -1 : 0);
      pR(g, x, y, x, y + 4, x % 3 === 2 ? '#a16207' : '#fde68a');
      pP(g, x, y + 4, '#ca8a04');
    }
    pD(g, 8, 8, 4, '#bef264', '#84cc16');
    pR(g, 6, 7, 6, 8, '#1a2e05');
    pR(g, 10, 7, 10, 8, '#1a2e05');
    pR(g, 7, 10, 9, 10, '#365314');
    pP(g, 6, 3, '#84cc16');
    pP(g, 10, 3, '#84cc16');
  },
  // Aro oscuro con un amanecer violeta por gema.
  anilloh(g) {
    pD(g, 8, 10, 4, '#a5b4fc', '#4f46e5');
    pD(g, 8, 10, 2, null);
    pR(g, 6, 10, 10, 10, null);
    pR(g, 3, 5, 13, 5, '#fdf4ff');
    pR(g, 5, 3, 11, 4, '#d946ef');
    pR(g, 6, 2, 10, 2, '#f0abfc');
    pR(g, 5, 6, 11, 6, '#6d28d9');
    puntos(g, '#f0abfc', [
      [8, 0],
      [3, 2],
      [13, 2],
    ]);
  },
  // Medallón con un remolino de viento.
  relicario(g) {
    for (let x = 3; x < 14; x++) pP(g, x, Math.round(3 - Math.abs(x - 8) * 0.5), '#facc15');
    pR(g, 7, 3, 9, 4, '#a16207');
    pD(g, 8, 9, 5, '#ca8a04', '#854d0e');
    pD(g, 8, 9, 4, '#134e4a');
    pR(g, 5, 7, 11, 7, '#ccfbf1');
    pR(g, 6, 9, 10, 9, '#5eead4');
    pR(g, 7, 11, 9, 11, '#2dd4bf');
    puntos(g, '#5eead4', [
      [11, 8],
      [5, 8],
      [10, 10],
      [8, 12],
    ]);
  },
};
