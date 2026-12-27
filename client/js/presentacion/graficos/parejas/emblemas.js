import { pP } from '../pixel.js';

// El signo de cada familia, en 5 × 5: dice de un vistazo con qué arma va la pieza.
// D: color de detalle · L: luz · K: oscuro
export const EMBLEMAS = {
  plasma: ['.LDL.', 'LDDDL', 'DDDDD', 'LDDDL', '.LDL.'], // núcleo encendido
  chispa: ['..DD.', '.DD..', 'DDDDD', '..DD.', '.DD..'], // rayo
  penumbra: ['.DDD.', 'DD...', 'DD...', 'DD...', '.DDD.'], // luna
  rompecorazas: ['D...D', '.D.D.', '..K..', '.D.D.', 'D...D'], // golpe cruzado
  serrada: ['D.D.D', 'DDDDD', '.....', 'DDDDD', 'D.D.D'], // dientes
  vacio: ['.DDD.', 'DKKKD', 'DKLKD', 'DKKKD', '.DDD.'], // hueco
  asedio: ['D.D.D', 'DDDDD', '.DDD.', '.DKD.', '.DKD.'], // torre
  archimago: ['..D..', '.DLD.', 'DLLLD', '.DLD.', '..D..'], // estrella
  verdugo: ['.DDD.', 'DKDKD', 'DDDDD', '.DDD.', '.D.D.'], // calavera
  eclipse: ['.DDD.', 'DDKKD', 'DKKKD', 'DKKDD', '.DDD.'], // sol tapado
};
export function pintarEmblema(g, familia, x, y, { luz, detalle }) {
  const color = { D: detalle, L: luz, K: '#120c1e' };
  EMBLEMAS[familia].forEach((fila, dy) => [...fila].forEach((c, dx) => color[c] && pP(g, x + dx, y + dy, color[c])));
}
