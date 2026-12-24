import { FRAG, RAMAS, normRu } from '../../../dominio/objetos/runas.js';

export function crearRunasVM({ leer, guardar }) {
  function cambiar(f) {
    const p = leer();
    p.ru = normRu(p.ru);
    f(p.ru);
    guardar();
  }
  return {
    estado() {
      const u = normRu(leer().ru),
        B = RAMAS[u.b];
      return {
        color: B.col,
        ramas: RAMAS.map((b, i) => ({ i, n: b.n, d: b.d, c: b.col, elegida: i === u.b })),
        principal: B.k,
        filas: B.f.map((fila, r) => fila.map((o, j) => ({ ...o, valor: `${r}:${j}`, elegida: u.s[r] === j }))),
        basicos: [0, 1].map((i) =>
          Object.entries(FRAG).map(([k, [n, d]]) => ({ k, n, d, valor: `${i}:${k}`, elegido: u.f[i] === k })),
        ),
      };
    },
    elegirRama(i) {
      cambiar((u) => {
        if (i === u.b) return;
        u.b = i;
        u.s = [0, 0, 0, 0];
      });
    },
    elegirRuna: (fila, j) => cambiar((u) => (u.s[fila] = j)),
    elegirBasico: (i, k) =>
      cambiar((u) => {
        if (FRAG[k]) u.f[i] = k;
      }),
  };
}
