import { ITEM, ITEMS } from '../../../dominio/objetos/catalogo.js';
import { kindTxt } from '../../../dominio/objetos/equipo.js';
import { armaDePareja } from '../../../dominio/objetos/parejas/parejas.js';
import { crearFiltro } from '../segmentos/filtro.js';
import { comprarObjeto } from '../../../dominio/perfil/arsenal.js';

const EN_VENTA = ITEMS.filter((it) => !it.nobuy).sort((a, b) => a.lv - b.lv);

export function crearTiendaVM({ leer, guardar }) {
  const filtro = crearFiltro((o) => o.it.id);
  return {
    estado() {
      const p = leer(),
        objetos = EN_VENTA.map((it) => {
          const loTiene = !!p.items[it.id];
          return {
            it,
            tipo: kindTxt(it.id),
            pareja: ITEM[armaDePareja(it.id)]?.n ?? '', // el arma con la que va
            boton: loTiene ? 'Ya lo tienes' : it.p + ' oro',
            sePuede: !loTiene && p.gold >= it.p,
          };
        });
      return { oro: p.gold, objetos, ...filtro.aplicar(objetos) };
    },
    verSegmento: filtro.elegir,
    comprar(id) {
      const r = comprarObjeto(leer(), id);
      if (r.yaLoTiene) return `Ya tienes ${ITEM[id].n}: solo puedes tener uno.`;
      if (!r.ok) return '';
      guardar();
      return `Compraste ${ITEM[id].n}.`;
    },
  };
}
