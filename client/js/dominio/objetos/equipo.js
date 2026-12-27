import { clamp } from '../comun/util.js';
import { rollAff } from './calidad.js';
import { ITEM, ITEMS, rolOk } from './catalogo.js';
import { conEfectividad, limitarEfectividad } from './efectividad.js';
import { upS } from './mejora.js';
import { segunCalidad } from './segun-calidad.js';
import { GEMS } from './piedras.js';

// solo un objeto de cada tipo equipado (pedido de Francisco): botas, casco, armadura y escudo
export const KIND = {};
{
  const K = {
    casco: 'dcasco hcasco sombrero corona yelmot yelmop',
    armadura: 'coraza malla muralla darmadura harmadura corazav cotaesp',
    botas: 'botas botasg botasm botash botasv botasa dbotas hbotas botasesp',
    capa: 'capa capav dcapa hcapa mantoe',
    cinturon: 'cintog cintoa cintot dcinto hcinto fajal',
    guantes: 'guantes punos dguantes hguantes guantesv',
    anillo: 'anillo anillof anillos anillov danillo hanillo anilloh',
    amuleto: 'amuleto talisman ojo vamp corazon pluma reliquia lente damuleto hamuleto relicario',
    arma: 'filo daga hacha serrada lanza espadon eclipse varita cetro baston despada hespada dballesta hballesta dbaculo hbaculo dmaza hmaza filop',
    mano: 'nucleo egida descudo hescudo tomo grimorio orbe dorbe horbe broquel orbes rodelao',
  };
  for (const k in K) for (const id of K[k].split(' ')) KIND[id] = k;
  for (const it of ITEMS) if (it.tipo) KIND[it.id] = it.tipo; // las parejas de las armas ya dicen su tipo
}
export const KINDN = {
  casco: 'casco',
  armadura: 'armadura',
  botas: 'botas',
  capa: 'capa',
  cinturon: 'cinturón',
  guantes: 'guantes',
  anillo: 'anillo',
  amuleto: 'amuleto',
  arma: 'arma',
  mano: 'mano secundaria',
};
export const kindTxt = (id) => (KIND[id] ? KINDN[KIND[id]][0].toUpperCase() + KINDN[KIND[id]].slice(1) : '');
export function kindLo(lo) {
  const seen = new Set();
  return lo.filter((id) => {
    const k = KIND[id];
    if (!k) return true;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
export function equipLo(lo, id) {
  const k = KIND[id],
    old = k ? lo.find((x) => KIND[x] === k) : null;
  return { lo: old ? lo.map((x) => (x === old ? id : x)) : [...lo, id], old };
}
export const SLOTMAX = 10,
  SLOTP0 = 850;
// cada espacio cuesta más que el anterior: +30 %, +35 %, +40 %, +45 % y luego +50 % (pedido de Francisco)
export function slotPrice(n) {
  let p = SLOTP0;
  for (let k = 5; k <= n; k++) p *= 1 + Math.min(0.5, 0.3 + 0.05 * (k - 5));
  return Math.round(p / 5) * 5;
}
// `lq` de cada pieza: [calidad, semilla, mejora, efectividad guardada]. `dg`: puntos perdidos en esta misión.
// Una pieza en 0 % no cuenta para nada: ni estadísticas, ni pasiva, ni piedra, ni set.
export function mkIt(P) {
  P.it = P.lo
    .map((id, k) => {
      const B = ITEM[id],
        q = clamp((P.lq[k] || [])[0] | 0, 0, 3),
        sd = Math.max(0, (P.lq[k] || [])[1] | 0),
        A = rollAff(ITEMS.indexOf(B), q, sd),
        s = upS(segunCalidad(B, q).s, (P.lq[k] || [])[2]),
        ef = limitarEfectividad(((P.lq[k] || [])[3] ?? 100) - Math.floor(P.dg?.[id] || 0));
      for (const [key, v] of A.x) s[key] = (s[key] || 0) + v;
      return {
        id,
        lv: B.lv,
        s: conEfectividad(s, ef),
        ps: A.ps,
        set: B.set,
        g: GEMS[(P.lg || [])[k]] ? P.lg[k] : '',
        off: !ef || !rolOk(B.rol, P.rl),
      };
    })
    .filter((x) => !x.off);
}
