import { JCD } from '../../../dominio/comun/constantes.js';
import { COSTO_ESPACIO } from '../../../dominio/perfil/hechizos.js';
import { HECHIZO } from '../../../dominio/hechizos/catalogo.js';
import { KITS } from '../../../dominio/heroes/kits/index.js';
import { costTxt } from '../../textos.js';

// Lo que dice el recuadro al pasar el mouse por una habilidad. `k` es q, w, e, r, d o f; `hechizo`, el que va en D o F.
export function descripcionHabilidad({ heroe, k, hechizo, teclado, dano = '' }) {
  if (hechizo === '')
    return {
      titulo: 'Espacio cerrado',
      nota: k.toUpperCase(),
      texto: `Ábrelo en la sección Héroe del menú, desde ${COSTO_ESPACIO} de oro, para llevar otro hechizo.`,
      dano: '',
    };
  if (hechizo) {
    const A = HECHIZO[hechizo];
    return {
      titulo: A.n,
      nota: `${k.toUpperCase()} · recarga ${A.cd || JCD} s`,
      texto: A.id === 'destello' ? `${A.d} Va ${teclado ? 'hacia donde caminas' : 'hacia el cursor'}.` : A.d,
      dano: '',
    };
  }
  const { n, cd, d } = KITS[heroe][k];
  return {
    titulo: n,
    nota: `${k.toUpperCase()} · recarga ${cd} s · ${costTxt(heroe, k)}${k === 'r' ? ' · desde nivel 6' : ''}`,
    texto: d,
    dano,
  };
}
