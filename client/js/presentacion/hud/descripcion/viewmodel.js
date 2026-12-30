import { KITS } from '../../../dominio/heroes/kits/index.js';
import { costTxt } from '../../textos.js';

// Lo que dice el recuadro al pasar el mouse por una habilidad. `k` es q, w, e, r o j (destello).
export function descripcionHabilidad({ heroe, k, teclado, dano = '' }) {
  if (k === 'j')
    return {
      titulo: 'Destello',
      nota: 'D',
      texto: `Te lanzas en línea recta ${teclado ? 'hacia donde caminas' : 'hacia el cursor'}. Mientras dura esquivas golpes y proyectiles.`,
      dano: '',
    };
  const { n, cd, d } = KITS[heroe][k];
  return {
    titulo: n,
    nota: `${k.toUpperCase()} · recarga ${cd} s · ${costTxt(heroe, k)}${k === 'r' ? ' · desde nivel 6' : ''}`,
    texto: d,
    dano,
  };
}
