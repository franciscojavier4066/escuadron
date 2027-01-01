import { DIF } from '../../dominio/mundos/dificultad.js';
import { MON } from '../../dominio/mundos/monstruos.js';
import { JEFES_CON_PIEDRA, PROB_PIEDRA } from '../../dominio/objetos/piedras.js';

// «35 % en Difícil, 50 % en Experto, 75 % en Diabólico»
export const SUERTE_PIEDRA = DIF.map(({ n }, df) => ({ n, p: PROB_PIEDRA[df] }))
  .filter(({ p }) => p)
  .map(({ n, p }) => `${Math.round(p * 100)} % en ${n}`)
  .join(', ');
// «el Dragón de la Catacumba, el Rey Troll de Escarcha, el Señor del Abismo y los jefes mayores…»
export const jefesConPiedra = (resaltar = (n) => n) =>
  new Intl.ListFormat('es').format([
    ...JEFES_CON_PIEDRA.filter((t) => !MON[t].mayor).map((t) => 'el ' + resaltar(MON[t].n)),
    'los jefes mayores que esperan tras los portales',
  ]);
