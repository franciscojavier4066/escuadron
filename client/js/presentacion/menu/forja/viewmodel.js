import { MATERIALES } from '../../../dominio/mundos/materiales.js';
import { DSET, HSET, ITEM, ROLN } from '../../../dominio/objetos/catalogo.js';
import { GEMS, GK } from '../../../dominio/objetos/piedras.js';
import { SETS } from '../../../dominio/objetos/sets.js';
import { COSTO_FORJA, faltaParaForjar, forjarPieza, fundirEnPiel } from '../../../dominio/perfil/arsenal.js';

// «8 escamas y 300 de oro», o vacío si no falta nada.
const textoFalta = ({ material, oro }, set) =>
  [material && `${material} ${SETS[set].matn}`, oro && `${oro} de oro`].filter(Boolean).join(' y ');

export function crearForjaVM({ leer, guardar }) {
  const piezas = (p, ids) =>
    ids.map((id) => {
      const it = ITEM[id],
        yaLaTiene = !!p.items[id],
        falta = yaLaTiene ? '' : textoFalta(faltaParaForjar(p, it.set), it.set);
      return { it, rol: it.rol ? ROLN[it.rol] : '', yaLaTiene, falta, sePuede: !yaLaTiene && !falta };
    });
  return {
    estado() {
      const p = leer(),
        escamas = p.esc || 0,
        pieles = p.pie || 0,
        piedras = GK.map((k) => ({ k, ...GEMS[k], tengo: p.gm[k] || 0 }));
      return {
        oro: p.gold,
        costo: COSTO_FORJA,
        dragon: { tengo: escamas, piezas: piezas(p, DSET) },
        hielo: { tengo: pieles, piezas: piezas(p, HSET) },
        fundir: MATERIALES.map((M, i) => ({ i, n: M.varios, c: M.c, cuesta: M.cuesta, tengo: p[M.clave] || 0 })),
        piedras,
        totalPiedras: piedras.reduce((a, g) => a + g.tengo, 0),
      };
    },
    fundir(i) {
      const M = MATERIALES[i];
      if (!fundirEnPiel(leer(), i)) return `Necesitas ${M.cuesta} ${M.varios} para hacer 1 piel de hielo.`;
      guardar();
      return `Fundiste ${M.cuesta} ${M.varios} en 1 piel de hielo. Ya tienes ${leer().pie}.`;
    },
    forjar(id) {
      const r = forjarPieza(leer(), id),
        set = ITEM[id]?.set;
      if (r.falta) return `No te alcanza. Te falta: ${textoFalta(r.falta, set)}.`;
      if (!r.ok) return '';
      guardar();
      return `Forjaste ${ITEM[id].n} con ${COSTO_FORJA.material} ${SETS[set].matn} y ${COSTO_FORJA.oro} de oro. Ya está en tu inventario.`;
    },
  };
}
