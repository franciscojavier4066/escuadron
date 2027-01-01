import { MATERIALES } from '../../../dominio/mundos/materiales.js';
import { DSET, HSET, ITEM, ROLN } from '../../../dominio/objetos/catalogo.js';
import { SETS } from '../../../dominio/objetos/sets.js';
import { COSTO_FORJA, faltaParaForjar, forjarPieza, fundirEnPiel, oroForja } from '../../../dominio/perfil/arsenal.js';
import { detalleObjeto, lineaCosto } from '../aviso-objeto/detalle.js';

// «8 escamas y 300 de oro», o vacío si no falta nada.
const textoFalta = ({ material, oro }, set) =>
  [material && `${material} ${SETS[set].matn}`, oro && `${oro} de oro`].filter(Boolean).join(' y ');

export function crearForjaVM({ leer, guardar }) {
  let elegida = ''; // la pieza que se está mirando antes de decidir
  const costo = (p, set) => ({ material: COSTO_FORJA.material, oro: oroForja(p, set) });
  const pieza = (p, id) => {
    const it = ITEM[id],
      yaLaTiene = !!p.items[id],
      falta = yaLaTiene ? '' : textoFalta(faltaParaForjar(p, it.set), it.set);
    return { it, rol: it.rol ? ROLN[it.rol] : '', yaLaTiene, falta, sePuede: !yaLaTiene && !falta };
  };
  const piezas = (p, ids) => ids.map((id) => pieza(p, id));
  return {
    estado() {
      const p = leer(),
        escamas = p.esc || 0,
        pieles = p.pie || 0;
      return {
        oro: p.gold,
        dragon: { tengo: escamas, costo: costo(p, 'dragon'), piezas: piezas(p, DSET) },
        hielo: { tengo: pieles, costo: costo(p, 'hielo'), piezas: piezas(p, HSET) },
        fundir: MATERIALES.map((M, i) => ({ i, n: M.varios, c: M.c, cuesta: M.cuesta, tengo: p[M.clave] || 0 })),
      };
    },
    fundir(i) {
      const M = MATERIALES[i];
      if (!fundirEnPiel(leer(), i)) return `Necesitas ${M.cuesta} ${M.varios} para hacer 1 piel de hielo.`;
      guardar();
      return `Fundiste ${M.cuesta} ${M.varios} en 1 piel de hielo. Ya tienes ${leer().pie}.`;
    },
    // Mirar una pieza enseña lo que da y lo que cuesta, sin gastar nada.
    mirar(id) {
      elegida = ITEM[id]?.set ? id : '';
    },
    soltar() {
      elegida = '';
    },
    elegido() {
      if (!elegida) return null;
      const p = leer(),
        k = ITEM[elegida].set,
        { material, oro } = costo(p, k);
      return {
        ...pieza(p, elegida),
        ...detalleObjeto(p, elegida),
        boton: 'Forjar',
        costo: [lineaCosto(SETS[k].matn, material, p[SETS[k].mat] || 0), lineaCosto('de oro', oro, p.gold)],
      };
    },
    aceptarElegido() {
      const id = elegida;
      elegida = '';
      return this.forjar(id);
    },
    forjar(id) {
      const p = leer(),
        set = ITEM[id]?.set,
        oro = set && oroForja(p, set),
        r = forjarPieza(p, id);
      if (r.falta) return `No te alcanza. Te falta: ${textoFalta(r.falta, set)}.`;
      if (!r.ok) return '';
      guardar();
      return `Forjaste ${ITEM[id].n} con ${COSTO_FORJA.material} ${SETS[set].matn} y ${oro} de oro. La siguiente del set costará ${oroForja(p, set)} de oro.`;
    },
  };
}
