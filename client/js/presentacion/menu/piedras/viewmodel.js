import { ITEM } from '../../../dominio/objetos/catalogo.js';
import { GK, piedra } from '../../../dominio/objetos/piedras.js';
import { conHueco, guardadas, huecoDe } from '../../../dominio/perfil/piedras.js';
import { fichaObjeto } from '../inventario/ficha.js';

// Qué pregunta abre cada objeto según su hueco.
const AL_TOCAR = { libre: 'colocar', puesta: 'quitar', sucio: 'limpiar', cerrado: 'abrir' };

// «Piedras de dragón», en la Forja: eliges una piedra y luego el objeto donde va.
export function crearPiedrasVM({ leer }) {
  let elegida = '';
  return {
    estado() {
      const p = leer(),
        tengo = guardadas(p);
      if (!tengo.some((g) => g.codigo === elegida)) elegida = '';
      return {
        total: tengo.reduce((a, g) => a + g.tengo, 0),
        guardadas: tengo.map((g) => ({ ...g, elegida: g.codigo === elegida })),
        sinTener: GK.filter((k) => !tengo.some((g) => g.k === k)).map((k) => piedra(k)),
        elegida: piedra(elegida),
        objetos: conHueco(p)
          .map((id) => ({ ...fichaObjeto(p, ITEM[id]), hueco: huecoDe(p, id) }))
          .sort((a, b) => b.equipado - a.equipado || b.it.lv - a.it.lv),
      };
    },
    // Otro toque en la misma la suelta.
    elegir(codigo) {
      elegida = codigo === elegida ? '' : codigo;
    },
    // Devuelve { pregunta: [tipo, id, código] } para el aviso, o { mensaje } si falta elegir la piedra.
    tocarObjeto(id) {
      const tipo = AL_TOCAR[huecoDe(leer(), id)?.estado];
      if (!tipo) return {};
      if (tipo === 'colocar' && !elegida)
        return {
          mensaje: guardadas(leer()).length ? 'Primero toca la piedra que quieres colocar.' : 'No tienes piedras guardadas.',
        };
      return { pregunta: [tipo, id, elegida] };
    },
  };
}
