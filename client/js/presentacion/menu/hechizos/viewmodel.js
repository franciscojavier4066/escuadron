import { HECHIZO, HECHIZOS, LUGARES } from '../../../dominio/hechizos/catalogo.js';
import { JCD } from '../../../dominio/comun/constantes.js';
import { abrirEspacioHechizo, costoEspacioHechizo, ponerHechizo } from '../../../dominio/perfil/hechizos.js';

// Los hechizos de D y F en la sección Héroe: abrir los espacios con oro y elegir cuál va en cada tecla.
export function crearHechizosVM({ leer, guardar }) {
  const letra = (k) => k.toUpperCase();
  function espacio(p, k) {
    const abierto = p.hech.abiertos.includes(k),
      costo = costoEspacioHechizo(p),
      A = HECHIZO[p.hech[k]];
    return {
      k,
      tecla: letra(k),
      abierto,
      id: A?.id || '',
      n: A?.n || 'Cerrado',
      nota: abierto
        ? 'Elige abajo cuál va aquí'
        : A
          ? 'Fijo: compra el espacio para cambiarlo'
          : 'Compra el espacio para usar otro hechizo',
      costo: abierto ? null : costo,
      puede: !abierto && p.gold >= costo,
      falta: !abierto && p.gold < costo ? `Te faltan ${costo - p.gold} de oro` : '',
    };
  }
  return {
    estado() {
      const p = leer();
      return {
        espacios: LUGARES.map((k) => espacio(p, k)),
        hechizos: HECHIZOS.map((A) => ({
          id: A.id,
          n: A.n,
          c: A.c,
          d: A.d,
          recarga: `Recarga ${A.cd || JCD} s`,
          va: LUGARES.some((k) => p.hech[k] === A.id),
          botones: LUGARES.map((k) => ({
            k,
            puesto: p.hech[k] === A.id,
            texto: p.hech[k] === A.id ? `✓ En ${letra(k)}` : `Poner en ${letra(k)}`,
            puede: p.hech.abiertos.includes(k),
          })),
        })),
      };
    },
    // Las dos devuelven el mensaje para el jugador; vacío si no pasó nada.
    abrir(k) {
      const p = leer();
      if (!abrirEspacioHechizo(p, k)) return '';
      guardar();
      return k === 'd'
        ? 'Abriste D: ya puedes cambiar el Destello por otro hechizo.'
        : `Abriste F y lleva ${HECHIZO[p.hech.f].n}. Puedes cambiarlo cuando quieras.`;
    },
    poner(k, id) {
      const p = leer();
      if (p.hech[k] === id) return '';
      if (!ponerHechizo(p, k, id))
        return p.hech.abiertos.includes(k) ? `${HECHIZO[id].n} ya va en la otra tecla, que sigue fija: compra ese espacio.` : '';
      guardar();
      return `${HECHIZO[id].n} va en ${letra(k)}.`;
    },
  };
}
