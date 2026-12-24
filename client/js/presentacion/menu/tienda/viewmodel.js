import { ITEM, ITEMS } from '../../../dominio/objetos/catalogo.js';
import { kindTxt } from '../../../dominio/objetos/equipo.js';
import { comprarObjeto } from '../../../dominio/perfil/arsenal.js';

const EN_VENTA = ITEMS.filter((it) => !it.nobuy).sort((a, b) => a.lv - b.lv);

export function crearTiendaVM({ leer, guardar }) {
  return {
    estado() {
      const p = leer();
      return {
        oro: p.gold,
        objetos: EN_VENTA.map((it) => {
          const loTiene = !!p.items[it.id];
          return {
            it,
            tipo: kindTxt(it.id),
            boton: loTiene ? 'Ya lo tienes' : it.p + ' oro',
            sePuede: !loTiene && p.gold >= it.p,
          };
        }),
      };
    },
    comprar(id) {
      const r = comprarObjeto(leer(), id);
      if (r.yaLoTiene) return `Ya tienes ${ITEM[id].n}: solo puedes tener uno.`;
      if (!r.ok) return '';
      guardar();
      return `Compraste ${ITEM[id].n}.`;
    },
  };
}
