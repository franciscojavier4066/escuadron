import { METEORITOS } from '../../dominio/mundos/meteoritos.js';
import { golem } from './carmesi-sprites.js';
import { MSPR } from './monstruos-sprites.js';
import { PXK, linea, pCanvas, pD, pOut, pP, pR, pxGrid } from './pixel.js';

// Figuras propias de los meteoritos y de su enemigo especial, en pixel art.
// Tonos de cada tipo: [piedra oscura, piedra, piedra clara, brillo apagado, brillo, brillo encendido]
const TONO = {
  brasa: ['#2b1a17', '#4a2d25', '#6f4536', '#c2410c', '#ff7a1a', '#ffe08a'],
  escarcha: ['#16304a', '#27557d', '#4787b3', '#38bdf8', '#a5e3ff', '#ffffff'],
  peste: ['#22301a', '#3a4f27', '#5b7438', '#4d7c0f', '#a3e635', '#ecfccb'],
  tormenta: ['#23253d', '#3a3e63', '#5c6291', '#ca8a04', '#facc15', '#fffbe0'],
  carmesi: ['#150a12', '#33141f', '#5a2133', '#9f1239', '#fb3b5f', '#ffe4e6'],
  vacio: ['#1a0f2e', '#33205a', '#523488', '#7e22ce', '#c084fc', '#fbe8ff'],
};
const cristal = (g, x, y, alto, c, luz) => {
  for (let k = 0; k < alto; k++) {
    const w = Math.min(2, Math.floor(k / 2));
    pR(g, x - w, y - alto + k, x + w, y - alto + k, c);
    pP(g, x - w, y - alto + k, luz);
  }
};

const GRIETAS = [
  [
    [17, 9],
    [15, 14],
    [18, 18],
    [16, 24],
  ],
  [
    [18, 18],
    [24, 16],
    [27, 19],
  ],
  [
    [15, 14],
    [9, 16],
    [7, 20],
  ],
];
const GRIETAS_ROTO = [
  [
    [16, 24],
    [22, 27],
  ],
  [
    [24, 16],
    [23, 10],
  ],
  [
    [9, 16],
    [10, 23],
    [13, 27],
  ],
  [
    [17, 9],
    [11, 8],
  ],
];
// La roca: `f` late el brillo, `roto` agrega grietas y le quita pedazos.
function roca(id, f, roto) {
  const g = pxGrid(36),
    [K, M, L, B0, B1, B2] = TONO[id],
    borde = [12, 13, 12, 11, 13, 12, 13, 11, 12, 13, 11, 12, 13, 12];
  if (id === 'escarcha') {
    cristal(g, 9, 15, 11, '#7dd3fc', B2);
    cristal(g, 26, 14, 12, '#7dd3fc', B2);
    cristal(g, 18, 9, 8, B1, B2);
  }
  for (let y = 0; y < 36; y++)
    for (let x = 0; x < 36; x++) {
      const dx = x - 17.5,
        dy = (y - 19) * 1.08,
        d = Math.hypot(dx, dy),
        a = (Math.atan2(dy, dx) + Math.PI) / 6.2832,
        r = borde[Math.floor(a * borde.length) % borde.length] + 1;
      if (d > r) continue;
      const luz = -dx * 0.6 - dy + ((x * 7 + y * 13) % 5) - 2;
      g[y][x] = luz > 7 ? L : luz > -5 ? M : K;
    }
  for (const [x, y, r] of [
    [11, 12, 2],
    [25, 23, 2],
    [21, 29, 1],
    [8, 24, 1],
  ]) {
    pD(g, x, y, r, K);
    pP(g, x + r, y + r, L);
  }
  const brillo = f ? B2 : B1;
  if (id === 'vacio') {
    pD(g, 18, 18, 6, B0);
    pD(g, 18, 18, 4, '#0a0414');
    pD(g, 18, 18, f ? 2 : 1, B1);
    pP(g, 17, 17, B2);
    for (const [x, y] of [
      [3, 8],
      [32, 11],
      [5, 30],
      [31, 29],
    ])
      pR(g, x, y + (f ? -1 : 0), x + 1, y + 1 + (f ? -1 : 0), B1);
  } else {
    for (const l of GRIETAS) linea(g, l, B0);
    for (const l of GRIETAS) linea(g, l.slice(0, 2), brillo);
  }
  if (id === 'peste')
    for (const [x, y, r] of [
      [10, 14, 3],
      [24, 12, 2],
      [21, 24, 3],
      [12, 25, 2],
    ]) {
      pD(g, x, y, r, B1, B0);
      pP(g, x - 1, y - 1, B2);
      pR(g, x, y + r + 1, x, y + r + (f ? 3 : 2), B0);
    }
  if (id === 'carmesi') {
    // Eclipse: disco negro con corona encendida y sangre que escurre.
    pD(g, 18, 18, 7, B0);
    pD(g, 18, 18, 6, brillo);
    pD(g, 18 - (f ? 1 : 0), 18, 5, '#0a0308');
    for (const [x, y] of [
      [12, 25],
      [18, 27],
      [24, 25],
    ])
      pR(g, x, y, x, y + (f ? 5 : 3), B1);
  }
  if (id === 'tormenta')
    for (const s of [0, 1]) {
      const x = s ? 30 : 5,
        y = (f ? 7 : 11) + s * 4;
      linea(
        g,
        [
          [x, y],
          [x + (s ? 2 : -2), y + 3],
          [x, y + 4],
          [x + (s ? 1 : -1), y + 8],
        ],
        brillo,
      );
    }
  if (id === 'brasa')
    for (let k = 0; k < 7; k++) {
      const x = 7 + k * 3.5,
        al = 2 + ((k * 3 + (f ? 2 : 0)) % 4);
      pR(g, Math.round(x), 7 - al + Math.abs(k - 3), Math.round(x) + 1, 7 + Math.abs(k - 3), k % 2 ? B1 : B0);
      pP(g, x, 6 - al + Math.abs(k - 3), B2);
    }
  if (roto) {
    for (const l of GRIETAS_ROTO) linea(g, l, brillo);
    for (const [x, y, r] of [
      [31, 15, 3],
      [6, 28, 3],
      [30, 24, 2],
    ])
      pD(g, x, y, r, null);
  }
  return pOut(g);
}

const ojos = (g, x0, x1, y, c) => {
  for (const x of [x0, x1]) {
    pR(g, x, y, x + 1, y + 1, c);
    pP(g, x + 1, y + 1, PXK);
  }
};
const GUARDIAN = {
  // Gólem de obsidiana con el eclipse en el pecho.
  carmesi(g, f, [K, M, L, B0, B1, B2]) {
    golem(g, f, [K, '#26262f', '#4b4b5c', B0, B1, B2], 18);
    pD(g, 18, 18, 4, B1);
    pD(g, 18, 18, 3, '#0a0308');
    pP(g, 16, 16, B2);
  },
  // Gólem de rocas sueltas con el corazón encendido.
  brasa(g, f, [K, M, L, B0, B1, B2]) {
    const s = f ? 1 : 0;
    for (const x of [11, 21]) {
      pR(g, x, 27, x + 4, 33, M);
      pR(g, x, 32, x + 5, 34, K);
    }
    pD(g, 18, 20, 9, M, K);
    pR(g, 10, 13, 26, 16, L);
    linea(
      g,
      [
        [12, 22],
        [16, 19],
        [15, 26],
      ],
      B1,
    );
    linea(
      g,
      [
        [24, 17],
        [21, 21],
        [25, 25],
      ],
      B1,
    );
    pD(g, 18, 20, 3, B0);
    pD(g, 18, 20, 2, f ? B2 : B1);
    for (const lado of [-1, 1]) {
      const x = 18 + lado * 12,
        y = 15 + (lado > 0 ? s : -s);
      pD(g, x, y, 4, L, M);
      pR(g, x - 2, y + 4, x + 2, y + 9, M);
      pD(g, x, y + 12, 4, M, K);
      linea(
        g,
        [
          [x - 2, y + 11],
          [x, y + 13],
          [x + 2, y + 12],
        ],
        B1,
      );
    }
    pR(g, 13, 5, 23, 12, M);
    pR(g, 13, 5, 23, 6, L);
    pR(g, 14, 10, 22, 11, K);
    ojos(g, 15, 20, 8, B2);
    for (const [x, h] of [
      [13, 3],
      [16, 4 + s],
      [19, 5 - s],
      [22, 3],
    ]) {
      pR(g, x, 5 - h, x + 1, 4, B1);
      pP(g, x, 5 - h, B2);
    }
  },
  // Armadura de hielo con una lanza y alas de cristal.
  escarcha(g, f, [K, M, L, B0, B1, B2]) {
    const s = f ? 1 : 0;
    for (const lado of [-1, 1])
      for (const [k, alto] of [
        [7, 9],
        [10, 13],
        [13, 8],
      ])
        cristal(g, 18 + lado * k, 19 - s + (k === 13 ? 3 : 0), alto, B0, B1);
    for (const x of [13, 20]) {
      pR(g, x, 26, x + 3, 33, L);
      pR(g, x + 2, 26, x + 3, 33, M);
      pR(g, x - 1, 33, x + 3, 34, K);
    }
    for (let y = 14; y <= 27; y++) {
      const w = y < 21 ? 7 - Math.floor((y - 14) / 3) : 5 + Math.floor((y - 21) / 3);
      pR(g, 18 - w, y, 18 + w, y, L);
      pR(g, 18 + w - 3, y, 18 + w, y, M);
    }
    pR(g, 17, 15, 18, 26, B1);
    pD(g, 18, 18, 2, B1);
    pP(g, 17, 17, B2);
    for (const lado of [-1, 1]) pD(g, 18 + lado * 8, 15, 3, B1, B0);
    pR(g, 14, 5, 22, 12, L);
    pR(g, 20, 5, 22, 12, M);
    pR(g, 15, 8, 21, 9, '#0b1f33');
    pR(g, 15 + s, 8, 16 + s, 8, B2);
    pR(g, 19 + s, 8, 20 + s, 8, B2);
    for (const [x, a] of [
      [14, 3],
      [18, 5],
      [22, 3],
    ])
      cristal(g, x, 6, a, B1, B2);
    pR(g, 30, 9 - s, 30, 33 - s, '#e0f2fe');
    pR(g, 28, 20 - s, 31, 22 - s, L);
    cristal(g, 30, 10 - s, 8, B1, B2);
    pR(g, 5, 18, 8, 23, L);
    pD(g, 6, 24, 2, M);
  },
  // Larva enorme con anillos, bolsas de veneno y boca redonda.
  peste(g, f, [K, M, L, B0, B1, B2]) {
    const s = f ? 1 : 0;
    for (const [x, y, r] of [
      [28, 27 - s, 5],
      [23, 25, 7],
      [17, 21 + s, 9],
    ]) {
      pD(g, x, y, r, L, M);
      for (let k = -r + 2; k <= r - 2; k++) pP(g, x + r - 2 - Math.round((k * k) / (r * 2)), y + k, K);
    }
    for (const [x, y] of [
      [8, 31],
      [13, 32],
      [19, 32],
      [25, 32],
    ]) {
      pR(g, x, y - 1, x + 1, y + 1 + (((x + s) % 2) | 0), K);
      pP(g, x, y + 2, B0);
    }
    for (const [x, y, r] of [
      [27, 21, 2],
      [22, 17, 3],
      [16, 11, 3],
      [30, 28, 1],
    ]) {
      pD(g, x, y - (r === 3 ? s : 0), r, B1, B0);
      pP(g, x - 1, y - 1 - (r === 3 ? s : 0), B2);
    }
    pD(g, 12, 21, 6, M, K);
    pD(g, 11, 23, 4, '#4a1230');
    pD(g, 11, 23, 2 + s, '#1a0512');
    for (const [x, y] of [
      [11, 19],
      [7, 23],
      [15, 23],
      [11, 27],
      [8, 20],
      [14, 20],
      [8, 26],
      [14, 26],
    ])
      pP(g, x, y, '#fef9c3');
    for (const [x, y] of [
      [7, 15],
      [10, 14],
      [14, 15],
    ]) {
      pD(g, x, y, 1, '#fef08a');
      pP(g, x, y, PXK);
    }
    pR(g, 11, 28, 11, 31 + s, B1);
    pP(g, 9, 29 + s, B1);
    linea(
      g,
      [
        [8, 14],
        [5, 9 - s],
      ],
      K,
    );
    linea(
      g,
      [
        [13, 13],
        [13, 7 + s],
      ],
      K,
    );
    pP(g, 5, 8 - s, B1);
    pP(g, 13, 6 + s, B1);
  },
  // Espíritu encapuchado que flota, con tambores de trueno a la espalda.
  tormenta(g, f, [K, M, L, B0, B1, B2]) {
    const s = f ? 1 : 0;
    for (let k = 0; k < 7; k++) {
      const a = Math.PI + (k / 6) * Math.PI,
        x = Math.round(18 + Math.cos(a) * 14),
        y = Math.round(17 + Math.sin(a) * 13);
      pD(g, x, y, 2, (k + s) % 2 ? B1 : B0);
      pP(g, x, y, B2);
    }
    for (let y = 9; y <= 31; y++) {
      const w = y < 16 ? 4 + Math.floor((y - 9) / 2) : Math.max(1, 8 - Math.floor((y - 16) * 0.45));
      pR(g, 18 - w, y, 18 + w, y, M);
      pR(g, 18 + Math.max(0, w - 3), y, 18 + w, y, K);
      pP(g, 18 - w, y, L);
    }
    linea(
      g,
      [
        [17, 31],
        [19 + s, 34],
        [16, 35],
      ],
      B1,
    );
    pD(g, 18, 10, 5, L, M);
    pR(g, 15, 9, 21, 13, '#0c0d1c');
    pR(g, 16, 10, 17, 11, B2);
    pR(g, 19, 10, 20, 11, B2);
    linea(
      g,
      [
        [17, 17],
        [20, 20],
        [16, 22],
        [19, 26],
      ],
      B1,
    );
    for (const lado of [-1, 1]) {
      const x = 18 + lado * 10;
      linea(
        g,
        [
          [18 + lado * 6, 17],
          [x, 21],
        ],
        L,
      );
      linea(
        g,
        [
          [18 + lado * 6, 18],
          [x, 22],
        ],
        M,
      );
      pD(g, x, 22, 2, L);
      linea(
        g,
        [
          [x, 24],
          [x + lado * 2, 27],
          [x, 28 + s],
          [x + lado * 2, 32],
        ],
        f ? B2 : B1,
      );
    }
  },
  // Boca flotante sin cuerpo, con tentáculos y pedazos de roca que la orbitan.
  vacio(g, f, [K, M, L, B0, B1, B2]) {
    const s = f ? 1 : 0;
    for (const [x, d] of [
      [8, -2],
      [13, -1],
      [18, 0],
      [23, 1],
      [28, 2],
    ]) {
      const onda = (x + (s ? 5 : 0)) % 2 ? 1 : -1;
      linea(
        g,
        [
          [x, 22],
          [x + d + onda, 28],
          [x + d * 2 - onda, 34 - Math.abs(d)],
        ],
        M,
      );
      linea(
        g,
        [
          [x + 1, 22],
          [x + 1 + d + onda, 28],
        ],
        K,
      );
      pP(g, x + d * 2 - onda, 34 - Math.abs(d), B1);
    }
    pD(g, 18, 16, 12, M, K);
    for (const [x, y] of [
      [11, 7],
      [15, 5],
      [20, 5],
    ])
      pR(g, x, y, x + 2, y, L);
    for (let y = 14; y <= 25; y++) {
      const w = Math.round(9 * Math.sqrt(Math.max(0, 1 - ((y - 19.5) / 6) ** 2)));
      pR(g, 18 - w, y, 18 + w, y, '#0a0414');
    }
    pD(g, 18, 20, 3, B0);
    pD(g, 18, 20, 1 + s, B1);
    for (let k = -3; k <= 3; k++) {
      const y0 = 14 + Math.round(Math.abs(k) * 0.6);
      pR(g, 18 + k * 2, y0, 18 + k * 2, y0 + 2, B2);
      pR(g, 18 + k * 2, 26 - Math.round(Math.abs(k) * 0.6) - 2, 18 + k * 2, 25 - Math.round(Math.abs(k) * 0.6), B2);
    }
    for (const [x, y] of [
      [10, 11],
      [18, 8],
      [26, 11],
    ]) {
      pD(g, x, y, 2, B2);
      pD(g, x, y, 1, B0);
      pP(g, x, y, PXK);
    }
    for (const [x, y] of [
      [2, 9 + s],
      [32, 6 - s],
      [1, 22 - s],
      [33, 21 + s],
    ]) {
      pR(g, x, y, x + 1, y + 2, L);
      pP(g, x, y, B1);
    }
  },
};
function guardian(id, f) {
  const g = pxGrid(36);
  GUARDIAN[id](g, f, TONO[id]);
  return pOut(g);
}
// Cráter que queda en el suelo.
const CRATER = {};
function crater(id) {
  const g = pxGrid(48),
    [K, M, L, B0] = TONO[id];
  for (let y = 0; y < 48; y++)
    for (let x = 0; x < 48; x++) {
      const a = Math.atan2(y - 24, x - 24),
        d = Math.hypot(x - 24, (y - 24) * 1.5) + Math.sin(a * 7) * 1.2 + Math.sin(a * 3 + 1) * 1.2;
      if (d < 14) g[y][x] = (x * 7 + y * 13 + ((x * y) % 7) * 3) % 17 ? '#0d0a12' : B0;
      else if (d < 17) g[y][x] = K;
      else if (d < 20) g[y][x] = y < 24 ? M : L;
      else if (d < 22 && (x + y) % 2) g[y][x] = K;
    }
  return g;
}
export const craterImg = (tipo) => CRATER[tipo];

export function buildMeteoSprites() {
  METEORITOS.forEach((T, i) => {
    MSPR[T.roca] = [0, 1].map((f) => pCanvas(roca(T.id, f, 0)));
    MSPR[T.roca + '2'] = [0, 1].map((f) => pCanvas(roca(T.id, f, 1)));
    MSPR[T.guardian] = [0, 1].map((f) => pCanvas(guardian(T.id, f)));
    CRATER[i] = pCanvas(crater(T.id));
  });
}
