import { ITEM } from '../../../dominio/objetos/catalogo.js';
import { EXITO_AL_COLOCAR, GEMLV, piedra } from '../../../dominio/objetos/piedras.js';
import { PRECIO_LIMPIAR, PRECIO_QUITAR_PIEDRA } from '../../../dominio/objetos/precios.js';
import {
  abrirHueco,
  colocarPiedra,
  exitoAlColocar,
  huecoDe,
  limpiarHueco,
  piedrasJunto,
  precioHueco,
  quitarPiedra,
} from '../../../dominio/perfil/piedras.js';

// Lo que se pregunta antes de hacer algo con una piedra. `estado` es cómo debe estar el hueco y `precio()`, lo que cobra.
const PREGUNTAS = {
  colocar: {
    estado: 'libre',
    precio: () => 0,
    titulo: '¿Colocar la piedra?',
    texto: (it, g, junto) =>
      junto
        ? `Tu equipo ya tiene piedra en ${junto === 1 ? 'otro tipo' : `otros ${junto} tipos`} de pieza: cada uno baja ${EXITO_AL_COLOCAR.baja} % la suerte.`
        : '',
  },
  quitar: {
    estado: 'puesta',
    precio: () => PRECIO_QUITAR_PIEDRA,
    titulo: '¿Quitar la piedra?',
    texto: (it, g) =>
      `${g.n} sale entera de ${it.n} y vuelve a tus piedras guardadas. Para ponerla otra vez, en este objeto o en otro, tendrás que arriesgarte de nuevo.`,
    hacer: quitarPiedra,
    hecho: (it, g) => `Quitaste ${g.n} de ${it.n} por ${PRECIO_QUITAR_PIEDRA} de oro.`,
  },
  limpiar: {
    estado: 'sucio',
    precio: () => PRECIO_LIMPIAR,
    titulo: '¿Limpiar el hueco?',
    texto: (it) => `En ${it.n} se rompió una piedra. Limpio, podrá recibir otra.`,
    hacer: limpiarHueco,
    hecho: (it) => `Limpiaste ${it.n} por ${PRECIO_LIMPIAR} de oro: ya puede recibir otra piedra.`,
  },
  abrir: {
    estado: 'cerrado',
    precio: precioHueco,
    titulo: '¿Abrir un hueco?',
    texto: (it) =>
      `${it.n} podrá llevar una piedra de dragón. Abrirlo siempre sale bien y es para siempre; el siguiente hueco de este set costará más.`,
    hacer: abrirHueco,
    hecho: (it, _, precio) => `Abriste un hueco en ${it.n} por ${precio} de oro: ya puede llevar una piedra.`,
  },
};

// El aviso de Aceptar o Cancelar. Nada cambia en el perfil hasta que se acepta.
export function crearAvisoPiedraVM({ leer, guardar }) {
  let abierto = null, // { tipo, id, codigo }
    resultado = null;
  const cerrar = () => (abierto = resultado = null);
  function pregunta() {
    const { tipo, id, codigo } = abierto,
      Q = PREGUNTAS[tipo],
      it = ITEM[id],
      g = piedra(codigo),
      precio = Q.precio(leer(), id),
      exito = exitoAlColocar(leer(), id),
      falta = Math.max(0, precio - leer().gold);
    return {
      fase: 'pregunta',
      sale: tipo === 'quitar', // el dibujo muestra la piedra saliendo del objeto
      titulo: Q.titulo,
      it,
      piedra: g,
      texto: Q.texto(it, g, piedrasJunto(leer(), id)),
      riesgo:
        tipo === 'colocar'
          ? {
              exito,
              falla: 100 - exito,
              siSale: `${it.n} gana: ${g.d}, desde el nivel ${GEMLV} de la misión.`,
              siFalla: `Pierdes la piedra. ${it.n} conserva sus estadísticas, pero no acepta otra hasta que pagues ${PRECIO_LIMPIAR} de oro para limpiarlo.`,
            }
          : null,
      precio,
      falta,
    };
  }
  return {
    estado: () => (resultado ? { fase: 'resultado', ...resultado } : abierto ? pregunta() : null),
    // Dice si hay algo que preguntar.
    preguntar(tipo, id, codigo) {
      const p = leer(),
        hueco = huecoDe(p, id);
      cerrar();
      if (!p.items[id] || hueco?.estado !== PREGUNTAS[tipo]?.estado) return false;
      if (tipo === 'colocar' && !(p.gm[codigo] > 0)) return false;
      abierto = { tipo, id, codigo: tipo === 'colocar' ? codigo : hueco.piedra?.codigo };
      return true;
    },
    cancelar: cerrar,
    // Devuelve { exito } al colocar (el resultado queda a la vista) o { mensaje } en lo demás; null si no se pudo.
    aceptar() {
      if (!abierto || resultado) return null;
      const { tipo, id, codigo } = abierto,
        Q = PREGUNTAS[tipo],
        it = ITEM[id],
        g = piedra(codigo);
      if (tipo !== 'colocar') {
        const precio = Q.precio(leer(), id);
        if (!Q.hacer(leer(), id).ok) return null;
        cerrar();
        guardar();
        return { mensaje: Q.hecho(it, g, precio) };
      }
      const r = colocarPiedra(leer(), id, codigo);
      if (!r) return null;
      resultado = {
        exito: r.exito,
        it,
        piedra: g,
        texto: r.exito
          ? `${g.n} ya está en ${it.n}: ${g.d}, desde el nivel ${GEMLV}.`
          : `Perdiste ${g.n}. ${it.n} sigue dando sus estadísticas, pero hay que limpiarlo por ${PRECIO_LIMPIAR} de oro para ponerle otra.`,
      };
      guardar();
      return { exito: r.exito };
    },
  };
}
