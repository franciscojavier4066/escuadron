import { ITEM, ITEMS } from '../../../dominio/objetos/catalogo.js';
import { KIND, KINDN } from '../../../dominio/objetos/equipo.js';
import { GEMLV, GEMS, GK, SOCK } from '../../../dominio/objetos/piedras.js';
import { alternarPieza, colocarPiedra, sacarPiedra } from '../../../dominio/perfil/arsenal.js';
import { reparar } from '../../../dominio/perfil/efectividad.js';
import { SEGMENTOS, segmentoDe } from '../../../dominio/objetos/segmentos.js';
import { crearFiltro } from '../segmentos/filtro.js';
import { fichaObjeto } from './ficha.js';

// «Tus objetos»: la cuadrícula, el detalle del elegido y sus acciones. Las acciones devuelven el mensaje a mostrar.
export function crearInventarioVM({ leer, guardar }) {
  let elegido;
  const filtro = crearFiltro((f) => f.id);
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
        todos = ITEMS.filter((it) => !!p.items[it.id])
          .sort((a, b) => a.lv - b.lv)
          .map((it) => fichaObjeto(p, it)),
        lista = filtro.aplicar(todos),
        objetos = lista.grupos.flatMap((g) => g.objetos);
      if (!objetos.some((f) => f.id === elegido)) elegido = objetos[0]?.id;
      const f = objetos.find((x) => x.id === elegido);
      return { ...lista, vacio: !todos.length, objetos, elegido, detalle: f ? { ...f, hueco: hueco(p, f.id) } : null };
    },
    alternar,
    verSegmento: filtro.elegir,
    // Desde una casilla vacía del héroe: muestra lo que se puede poner ahí.
    verTipo(tipo) {
      const p = leer(),
        opciones = SEGMENTOS.filter((s) => s.tipo === tipo),
        conObjetos = opciones.find((s) => ITEMS.some((it) => p.items[it.id] && segmentoDe(it.id) === s.id));
      filtro.elegir((conObjetos ?? opciones[0])?.id);
    },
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
    reparar(id) {
      const r = reparar(leer(), id);
      if (r.falta) return `Te faltan ${r.falta} de oro para reparar ${ITEM[id].n}.`;
      if (!r.ok) return '';
      guardar();
      return `Reparaste ${ITEM[id].n} por ${r.costo} de oro: vuelve al 100 %.`;
    },
    sacarPiedra(id) {
      if (sacarPiedra(leer(), id)) guardar();
    },
  };
}
