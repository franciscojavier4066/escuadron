import { ITEM, ITEMS } from '../../../dominio/objetos/catalogo.js';
import { kindTxt } from '../../../dominio/objetos/equipo.js';
import { armaDePareja } from '../../../dominio/objetos/parejas/parejas.js';
import { detalleObjeto, lineaCosto } from '../aviso-objeto/detalle.js';
import { crearFiltro } from '../segmentos/filtro.js';
import { comprarObjeto } from '../../../dominio/perfil/arsenal.js';

const EN_VENTA = ITEMS.filter((it) => !it.nobuy).sort((a, b) => a.lv - b.lv);

export function crearTiendaVM({ leer, guardar }) {
  const filtro = crearFiltro((o) => o.it.id),
    pareja = (id) => ITEM[armaDePareja(id)]?.n ?? ''; // el arma con la que va
  let elegido = ''; // el objeto que se está mirando antes de decidir
  return {
    estado() {
      const p = leer(),
        objetos = EN_VENTA.map((it) => {
          const loTiene = !!p.items[it.id];
          return {
            it,
            tipo: kindTxt(it.id),
            pareja: pareja(it.id),
            boton: loTiene ? 'Ya lo tienes' : it.p + ' oro',
            sePuede: !loTiene && p.gold >= it.p,
          };
        });
      return { oro: p.gold, objetos, ...filtro.aplicar(objetos) };
    },
    verSegmento: filtro.elegir,
    // Mirar un objeto enseña lo que da y lo que cuesta, sin gastar nada.
    mirar(id) {
      elegido = EN_VENTA.includes(ITEM[id]) ? id : '';
    },
    soltar() {
      elegido = '';
    },
    elegido() {
      if (!elegido) return null;
      const p = leer(),
        costo = lineaCosto('de oro', ITEM[elegido].p, p.gold),
        yaLaTiene = !!p.items[elegido];
      return {
        ...detalleObjeto(p, elegido),
        pareja: pareja(elegido),
        boton: 'Comprar',
        costo: [costo],
        yaLaTiene,
        sePuede: !yaLaTiene && costo.alcanza,
      };
    },
    aceptarElegido() {
      const id = elegido;
      elegido = '';
      return id ? this.comprar(id) : '';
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
