import { IPAS, QC, QN, affTxt, calidadDe, rollAff } from '../../../dominio/objetos/calidad.js';
import { ITEMS, ROLN, rolOk } from '../../../dominio/objetos/catalogo.js';
import { kindTxt } from '../../../dominio/objetos/equipo.js';
import { segunCalidad } from '../../../dominio/objetos/segun-calidad.js';
import { SETS } from '../../../dominio/objetos/sets.js';

// Todo lo que las pantallas muestran de un objeto del perfil, ya resuelto.
export function fichaObjeto(p, it) {
  const o = calidadDe(p, it.id),
    A = rollAff(ITEMS.indexOf(it), o.q, o.sd),
    S = SETS[it.set];
  return {
    it: segunCalidad(it, o.q),
    id: it.id,
    tipo: kindTxt(it.id),
    equipado: p.lo.includes(it.id),
    mejora: (p.up || {})[it.id] | 0,
    calidad: o.q ? { n: QN[o.q], c: QC[o.q] } : null,
    set: S ? { n: S.n, q: S.q, c: S.c } : null,
    rol: it.rol ? ROLN[it.rol] : '',
    sirve: rolOk(it.rol, p.role),
    afijos: A.x,
    extras: A.x.length ? { texto: A.x.map(affTxt).join(' · '), c: A.dq ? SETS[A.dq].c : QC[o.q] } : null,
    pasiva: A.ps ? { n: IPAS[A.ps][0], d: IPAS[A.ps][1] } : null,
  };
}
