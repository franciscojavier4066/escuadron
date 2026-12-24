import { ITEM, ITEMS } from '../../../dominio/objetos/catalogo.js';
import { KIND, KINDN } from '../../../dominio/objetos/equipo.js';
import { GEMLV, GEMS, GK, SOCK } from '../../../dominio/objetos/piedras.js';
import { alternarPieza, colocarPiedra, sacarPiedra } from '../../../dominio/perfil/arsenal.js';
import { fichaObjeto } from './ficha.js';

// «Tus objetos»: la cuadrícula, el detalle del elegido y sus acciones. Las acciones devuelven el mensaje a mostrar.
export function crearInventarioVM({ leer, guardar }) {
  let elegido;
  function hueco(p, id) {
    if (!SOCK[id]) return null;
    const k = p.sk[id];
    return { puesta: k ? { k, ...GEMS[k] } : null, libres: GK.filter((g) => p.gm[g] > 0).map((g) => ({ k: g, ...GEMS[g] })) };
  }
  function alternar(id) {
    const p = leer(),
      r = alternarPieza(p, id);
    if (!r.ok) return `Tus ${p.slots} espacios están llenos: quita uno o compra otro espacio.`;
    guardar();
    return r.cambio
      ? `Solo puedes llevar un objeto de tipo ${KINDN[KIND[id]]}: cambiaste ${ITEM[r.cambio].n} por ${ITEM[id].n}.`
      : '';
  }
  return {
    estado() {
      const p = leer(),
        objetos = ITEMS.filter((it) => !!p.items[it.id])
          .sort((a, b) => p.lo.includes(b.id) - p.lo.includes(a.id) || a.lv - b.lv)
          .map((it) => fichaObjeto(p, it));
      if (!objetos.some((f) => f.id === elegido)) elegido = objetos[0]?.id;
      const f = objetos.find((x) => x.id === elegido);
      return { objetos, elegido, detalle: f ? { ...f, hueco: hueco(p, f.id) } : null };
    },
    alternar,
    // El primer toque muestra el detalle; el segundo equipa o quita.
    tocar(id) {
      if (id === elegido) return alternar(id);
      elegido = id;
      return '';
    },
    colocarPiedra(id, k) {
      if (!colocarPiedra(leer(), id, k)) return '';
      guardar();
      return `Colocaste ${GEMS[k].n}: funciona desde nivel ${GEMLV}.`;
    },
    sacarPiedra(id) {
      if (sacarPiedra(leer(), id)) guardar();
    },
  };
}
