import { ROLES } from '../../../dominio/heroes/heroes.js';
import { mismasRunas, runasRecomendadas } from '../../../dominio/objetos/runas-recomendadas.js';
import { FRAG, RAMAS, normRu } from '../../../dominio/objetos/runas.js';

export function crearRunasVM({ leer, guardar }) {
  let detalle = false, // se ven todas las opciones para cambiarlas una por una
    anteriores = null; // las que tenía antes de usar las recomendadas

  function cambiar(f) {
    const p = leer();
    p.ru = normRu(p.ru);
    f(p.ru);
    anteriores = null;
    guardar();
  }
  return {
    estado() {
      const { ru, role } = leer(),
        u = normRu(ru),
        B = RAMAS[u.b],
        recomendadas = runasRecomendadas(role);
      return {
        color: B.col,
        heroe: { id: role, n: ROLES[role].hn },
        usaRecomendadas: mismasRunas(u, recomendadas),
        sePuedeDeshacer: !!anteriores,
        detalle,
        ramas: RAMAS.map((b, i) => ({
          i,
          n: b.n,
          d: b.d,
          c: b.col,
          principal: b.k,
          elegida: i === u.b,
          recomendada: i === recomendadas.b,
        })),
        activas: [
          ...B.f.map((fila, r) => ({ ...fila[u.s[r]], basica: false })),
          ...u.f.map((k) => ({ id: k, n: FRAG[k][0], d: FRAG[k][1], basica: true })),
        ],
        filas: B.f.map((fila, r) => fila.map((o, j) => ({ ...o, valor: `${r}:${j}`, elegida: u.s[r] === j }))),
        basicos: [0, 1].map((i) =>
          Object.entries(FRAG).map(([k, [n, d]]) => ({ k, n, d, valor: `${i}:${k}`, elegido: u.f[i] === k })),
        ),
      };
    },
    alternarDetalle: () => (detalle = !detalle),
    usarRecomendadas() {
      const p = leer(),
        antes = normRu(p.ru);
      p.ru = runasRecomendadas(p.role);
      anteriores = antes;
      guardar();
    },
    deshacer() {
      if (!anteriores) return;
      leer().ru = anteriores;
      anteriores = null;
      guardar();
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
