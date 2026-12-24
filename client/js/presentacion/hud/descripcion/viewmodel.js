import { ROLES } from '../../../dominio/heroes/heroes.js';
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
  const [titulo, recarga, texto] = ROLES[heroe].ab[k];
  return {
    titulo,
    nota: `${k.toUpperCase()} · recarga ${recarga} s · ${costTxt(heroe, k)}${k === 'r' ? ' · desde nivel 6' : ''}`,
    texto,
    dano,
  };
}
