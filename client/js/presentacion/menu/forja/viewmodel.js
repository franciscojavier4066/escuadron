import { DSET, HSET, ITEM, ROLN } from '../../../dominio/objetos/catalogo.js';
import { GEMS, GK } from '../../../dominio/objetos/piedras.js';
import { SETS } from '../../../dominio/objetos/sets.js';
import { COSTO_FORJA, forjarPieza } from '../../../dominio/perfil/arsenal.js';

export function crearForjaVM({ leer, guardar }) {
  const piezas = (p, ids, tengo) =>
    ids.map((id) => {
      const it = ITEM[id],
        yaLaTiene = !!p.items[id];
      return { it, rol: it.rol ? ROLN[it.rol] : '', yaLaTiene, sePuede: !yaLaTiene && tengo >= COSTO_FORJA };
    });
  return {
    estado() {
      const p = leer(),
        escamas = p.esc || 0,
        pieles = p.pie || 0,
        piedras = GK.map((k) => ({ k, ...GEMS[k], tengo: p.gm[k] || 0 }));
      return {
        dragon: { tengo: escamas, piezas: piezas(p, DSET, escamas) },
        hielo: { tengo: pieles, piezas: piezas(p, HSET, pieles) },
        piedras,
        totalPiedras: piedras.reduce((a, g) => a + g.tengo, 0),
      };
    },
    forjar(id) {
      const r = forjarPieza(leer(), id);
      if (r.faltan) return `Te faltan ${r.faltan}: necesitas ${COSTO_FORJA}.`;
      if (!r.ok) return '';
      guardar();
      return `Forjaste ${ITEM[id].n} con ${COSTO_FORJA} ${SETS[ITEM[id].set].matn}. Ya está en tu inventario.`;
    },
  };
}
