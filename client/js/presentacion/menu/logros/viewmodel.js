import { ACH, ACHD, achVal } from '../../../dominio/perfil/logros.js';

const GRUPOS = [
  { n: 'Enemigos derrotados', clases: ['k'] },
  { n: 'Enemigos gigantes', clases: ['s', 'F', 'J', 'D', 'Y', 'A', 'PL', 'TH', 'VD', 'XS', 'PH', 'GL', 'TA', 'VO', 'XP', 'g'] },
  { n: 'Victorias', clases: ['w'] },
];
const num = (n) => n.toLocaleString('es-MX');

export function crearLogrosVM({ leer }) {
  function logro(p, a) {
    const fecha = p.ach[a.id],
      v = Math.min(a.n, achVal(a, p));
    return {
      icono: a.i,
      n: a.t,
      d: ACHD[a.c](a.n),
      conseguido: !!fecha,
      porcentaje: Math.round((v / a.n) * 100),
      nota: `${fecha ? '✓ Conseguido el ' + new Date(fecha).toLocaleDateString('es-MX') : `${num(v)} de ${num(a.n)}`} · ${a.g} oro`,
    };
  }
  return {
    estado() {
      const p = leer();
      return {
        conseguidos: ACH.filter((a) => p.ach[a.id]).length,
        total: ACH.length,
        grupos: GRUPOS.map((g) => ({ n: g.n, logros: ACH.filter((a) => g.clases.includes(a.c)).map((a) => logro(p, a)) })),
      };
    },
  };
}
